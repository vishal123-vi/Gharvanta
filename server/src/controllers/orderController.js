import { randomBytes } from 'node:crypto';
import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { Cart } from '../models/Cart.js';
import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function generateOrderNumber() {
  const now = new Date();
  const yymmdd = `${String(now.getFullYear()).slice(-2)}${String(now.getMonth() + 1).padStart(
    2,
    '0'
  )}${String(now.getDate()).padStart(2, '0')}`;
  const rand = randomBytes(8).toString('hex').toUpperCase();
  return `GHV-${yymmdd}-${rand}`;
}

async function restoreStock(orderItems) {
  for (const item of orderItems) {
    await Product.updateOne(
      { _id: item.product, 'variants._id': item.variantId },
      { $inc: { 'variants.$.stock': item.quantity } }
    );
  }
}

export const createOrder = asyncHandler(async (req, res) => {
  const { items, shippingAddress, paymentMethod = 'COD', customerNote = '' } = req.body;

  if (!Array.isArray(items) || items.length === 0) {
    throw new ApiError(400, 'Cart khali hai, order karne ke liye kam se kam ek item chunein');
  }

  if (paymentMethod !== 'COD') {
    throw new ApiError(
      400,
      'Abhi sirf Cash on Delivery (COD) chalu hai; UPI payment agle update me aayega'
    );
  }

  if (!shippingAddress) {
    throw new ApiError(400, 'Delivery address bharna zaroori hai');
  }

  const orderItems = [];
  const decremented = [];
  let itemsTotal = 0;

  try {
    for (const rawItem of items) {
      const qty = Number(rawItem.quantity);
      if (!rawItem.productId || !rawItem.variantId || !Number.isInteger(qty) || qty < 1) {
        throw new ApiError(400, 'Order item ya quantity sahi nahi hai');
      }

      const product = await Product.findById(rawItem.productId);
      if (!product || !product.isAvailable) {
        throw new ApiError(404, 'Ek ya zyada product abhi uplabdh nahi hain');
      }

      if (req.user && product.seller && String(product.seller) === String(req.user._id)) {
        throw new ApiError(400, 'Seller apna khud ka product order nahi kar sakta');
      }

      const variant = product.variants.id(rawItem.variantId);
      if (!variant) {
        throw new ApiError(404, `${product.name} ka chuna gaya pack nahi mila`);
      }

      // Atomic conditional stock decrement so concurrent orders cannot oversell
      const stockUpdate = await Product.updateOne(
        {
          _id: product._id,
          variants: { $elemMatch: { _id: variant._id, stock: { $gte: qty } } },
        },
        { $inc: { 'variants.$.stock': -qty } }
      );

      if (stockUpdate.modifiedCount === 0) {
        throw new ApiError(
          400,
          `${product.name} (${variant.label}) me sirf ${variant.stock} packet stock bacha hai`
        );
      }

      const lineItem = {
        product: product._id,
        seller: product.seller || null,
        variantId: variant._id,
        name: product.name,
        variantLabel: variant.label,
        image: product.images?.[0] || '',
        unitPrice: variant.price,
        quantity: qty,
      };
      decremented.push(lineItem);
      orderItems.push(lineItem);
      itemsTotal += variant.price * qty;
    }

    const deliveryCharge = itemsTotal >= env.freeDeliveryThreshold ? 0 : env.deliveryCharge;
    const grandTotal = itemsTotal + deliveryCharge;

    const order = await Order.create({
      orderNumber: generateOrderNumber(),
      user: req.user ? req.user._id : null,
      items: orderItems,
      shippingAddress,
      pricing: { itemsTotal, deliveryCharge, grandTotal },
      paymentMethod: 'COD',
      paymentStatus: 'PENDING',
      orderStatus: 'PLACED',
      statusHistory: [
        {
          status: 'PLACED',
          note: 'Cash on Delivery order received',
        },
      ],
      customerNote,
    });

    if (req.user) {
      await Cart.findOneAndUpdate({ user: req.user._id }, { $set: { items: [] } });
    }

    res.status(201).json({
      success: true,
      message: 'Aapka Cash on Delivery order safaltapoorvak book ho gaya!',
      order,
    });
  } catch (error) {
    if (decremented.length > 0) {
      await restoreStock(decremented);
    }
    throw error;
  }
});

export const getMyOrders = asyncHandler(async (req, res) => {
  const filter = { user: req.user._id };
  const { status } = req.query;
  if (status === 'ACTIVE') {
    filter.orderStatus = { $in: ['PLACED', 'CONFIRMED', 'PACKED', 'OUT_FOR_DELIVERY'] };
  } else if (status && status !== 'ALL') {
    filter.orderStatus = status;
  }
  const orders = await Order.find(filter).sort({ createdAt: -1 });
  res.json({ success: true, orders });
});

export const getOrderById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const query = mongoose.Types.ObjectId.isValid(id)
    ? { _id: id }
    : { orderNumber: String(id).trim().toUpperCase() };

  const order = await Order.findOne(query);
  if (!order) {
    throw new ApiError(404, 'Order nahi mila');
  }

  const isOwner = order.user && String(order.user) === String(req.user._id);
  const isAdmin = req.user.role === 'admin';
  if (!isOwner && !isAdmin) {
    throw new ApiError(403, 'Aapko is order ko dekhne ki permission nahi hai');
  }

  res.json({ success: true, order });
});

export const trackOrder = asyncHandler(async (req, res) => {
  const { orderNumber } = req.params;
  const { phone } = req.query;

  const order = await Order.findOne({ orderNumber: String(orderNumber).trim().toUpperCase() });
  if (!order) {
    throw new ApiError(404, 'Is Order Number ka koi order nahi mila');
  }

  const isOwner = req.user && order.user && String(order.user) === String(req.user._id);
  const isAdmin = req.user && req.user.role === 'admin';
  const phoneMatches = phone && String(phone).trim() === order.shippingAddress.phone;

  if (!isOwner && !isAdmin && !phoneMatches) {
    throw new ApiError(403, 'Order dekhne ke liye sahi mobile number daalein');
  }

  res.json({ success: true, order });
});

export const cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    throw new ApiError(404, 'Order nahi mila');
  }

  const isOwner = order.user && String(order.user) === String(req.user._id);
  const isAdmin = req.user.role === 'admin';
  if (!isOwner && !isAdmin) {
    throw new ApiError(403, 'Aap is order ko cancel nahi kar sakte');
  }

  if (!['PLACED', 'CONFIRMED'].includes(order.orderStatus)) {
    throw new ApiError(
      400,
      `Order ab ${order.orderStatus} stage par hai, isliye cancel nahi ho sakta`
    );
  }

  order.orderStatus = 'CANCELLED';
  order.statusHistory.push({
    status: 'CANCELLED',
    note: req.body?.reason || 'Cancelled by customer',
  });
  await order.save();
  await restoreStock(order.items);

  res.json({ success: true, message: 'Order cancel ho gaya', order });
});

export const initiateUpiPayment = asyncHandler(async (_req, _res) => {
  throw new ApiError(501, 'UPI integration Phase 2 me enable hogi. Abhi Cash on Delivery use karein.');
});

export const verifyUpiPayment = asyncHandler(async (_req, _res) => {
  throw new ApiError(501, 'UPI verification Phase 2 me enable hogi.');
});

export const requestOrderReturn = asyncHandler(async (req, res) => {
  const { reason } = req.body;
  if (!reason || !String(reason).trim()) {
    throw new ApiError(400, 'Return / Refund ka reason likhna zaroori hai');
  }

  const order = await Order.findById(req.params.id);
  if (!order) {
    throw new ApiError(404, 'Order nahi mila');
  }
  if (!order.user || String(order.user) !== String(req.user._id)) {
    throw new ApiError(403, 'Aap sirf apne order par return request daal sakte hain');
  }
  if (order.orderStatus !== 'DELIVERED') {
    throw new ApiError(400, 'Return request sirf Delivered orders par lagayi ja sakti hai');
  }

  order.returnRequest = {
    status: 'REQUESTED',
    reason: String(reason).trim(),
    requestedAt: new Date(),
  };
  order.statusHistory.push({
    status: 'RETURN_REQUESTED',
    note: String(reason).trim(),
  });
  await order.save();

  res.json({ success: true, message: 'Return / Refund request submit ho gayi', order });
});

export const reviewOrder = asyncHandler(async (req, res) => {
  const stars = Number(req.body?.stars);
  const review = String(req.body?.review || '').trim();
  if (!Number.isInteger(stars) || stars < 1 || stars > 5) {
    throw new ApiError(400, 'Rating 1 se 5 stars ke beech chunein');
  }

  const order = await Order.findById(req.params.id);
  if (!order) {
    throw new ApiError(404, 'Order nahi mila');
  }
  if (!order.user || String(order.user) !== String(req.user._id)) {
    throw new ApiError(403, 'Aap sirf apne order ko rate kar sakte hain');
  }
  if (order.orderStatus !== 'DELIVERED') {
    throw new ApiError(400, 'Delivery complete hone ke baad review de sakte hain');
  }

  order.rating = {
    stars,
    review,
    reviewedAt: new Date(),
  };
  await order.save();

  res.json({ success: true, message: 'Dhanyawad! Aapka review save ho gaya', order });
});

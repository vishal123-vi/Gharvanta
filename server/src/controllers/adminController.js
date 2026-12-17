import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const ALLOWED_STATUSES = [
  'PLACED',
  'CONFIRMED',
  'PACKED',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'CANCELLED',
];

export const getDashboardStats = asyncHandler(async (_req, res) => {
  const [totalOrders, pendingCodOrders, revenueAgg, totalProducts, lowStockProducts] =
    await Promise.all([
      Order.countDocuments(),
      Order.countDocuments({
        paymentMethod: 'COD',
        paymentStatus: 'PENDING',
        orderStatus: { $ne: 'CANCELLED' },
      }),
      Order.aggregate([
        { $match: { orderStatus: { $ne: 'CANCELLED' } } },
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: '$pricing.grandTotal' },
            deliveredRevenue: {
              $sum: {
                $cond: [{ $eq: ['$orderStatus', 'DELIVERED'] }, '$pricing.grandTotal', 0],
              },
            },
          },
        },
      ]),
      Product.countDocuments({ isAvailable: true }),
      Product.find({ isAvailable: true, 'variants.stock': { $lte: 5 } }).select('name variants'),
    ]);

  const revenue = revenueAgg[0] || { totalRevenue: 0, deliveredRevenue: 0 };

  res.json({
    success: true,
    stats: {
      totalOrders,
      pendingCodOrders,
      totalRevenue: revenue.totalRevenue,
      deliveredRevenue: revenue.deliveredRevenue,
      totalProducts,
      lowStockCount: lowStockProducts.length,
      lowStockProducts,
    },
  });
});

export const listAllOrders = asyncHandler(async (req, res) => {
  const { status, paymentMethod, search } = req.query;
  const filter = {};

  if (status && status !== 'ALL') {
    filter.orderStatus = status;
  }
  if (paymentMethod && paymentMethod !== 'ALL') {
    filter.paymentMethod = paymentMethod;
  }
  if (search && String(search).trim()) {
    const q = String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(q, 'i');
    filter.$or = [
      { orderNumber: regex },
      { 'shippingAddress.phone': regex },
      { 'shippingAddress.fullName': regex },
      { 'shippingAddress.villageOrStreet': regex },
    ];
  }

  const orders = await Order.find(filter).sort({ createdAt: -1 }).limit(100);
  res.json({ success: true, orders });
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { orderStatus, paymentStatus, note } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) {
    throw new ApiError(404, 'Order nahi mila');
  }

  if (orderStatus) {
    if (!ALLOWED_STATUSES.includes(orderStatus)) {
      throw new ApiError(400, 'Invalid orderStatus');
    }

    const wasCancelled = order.orderStatus === 'CANCELLED';
    order.orderStatus = orderStatus;
    order.statusHistory.push({
      status: orderStatus,
      note: note || `Status updated to ${orderStatus}`,
    });

    if (orderStatus === 'DELIVERED' && order.paymentMethod === 'COD' && !paymentStatus) {
      order.paymentStatus = 'PAID';
    }

    // Restore stock once if an active order is cancelled by admin
    if (orderStatus === 'CANCELLED' && !wasCancelled) {
      for (const item of order.items) {
        await Product.updateOne(
          { _id: item.product, 'variants._id': item.variantId },
          { $inc: { 'variants.$.stock': item.quantity } }
        );
      }
    }
  }

  if (paymentStatus && ['PENDING', 'PAID', 'FAILED'].includes(paymentStatus)) {
    order.paymentStatus = paymentStatus;
  }

  await order.save();
  res.json({ success: true, order });
});

import { Product } from '../models/Product.js';
import { Order } from '../models/Order.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function assertProductOwner(product, user) {
  if (user.role === 'admin') return;
  if (!product.seller || String(product.seller) !== String(user._id)) {
    throw new ApiError(403, 'Aap sirf apne products ko edit kar sakte hain');
  }
}

export const getSellerDashboard = asyncHandler(async (req, res) => {
  const sellerFilter = req.user.role === 'admin' ? {} : { seller: req.user._id };
  const orderFilter = req.user.role === 'admin' ? {} : { 'items.seller': req.user._id };

  const [products, orders] = await Promise.all([
    Product.find(sellerFilter).populate('category', 'name slug'),
    Order.find(orderFilter).sort({ createdAt: -1 }),
  ]);

  let lowStockCount = 0;
  for (const prod of products) {
    if (prod.variants?.some((v) => v.stock <= 5)) {
      lowStockCount += 1;
    }
  }

  let pendingOrders = 0;
  let totalEarnings = 0;
  for (const order of orders) {
    if (['PLACED', 'CONFIRMED'].includes(order.orderStatus)) {
      pendingOrders += 1;
    }
    if (order.orderStatus !== 'CANCELLED') {
      for (const item of order.items) {
        if (req.user.role === 'admin' || String(item.seller) === String(req.user._id)) {
          totalEarnings += item.unitPrice * item.quantity;
        }
      }
    }
  }

  res.json({
    success: true,
    stats: {
      totalProducts: products.length,
      activeProducts: products.filter((p) => p.isAvailable).length,
      lowStockCount,
      totalOrders: orders.length,
      pendingOrders,
      totalEarnings,
    },
  });
});

export const listSellerProducts = asyncHandler(async (req, res) => {
  const filter = req.user.role === 'admin' ? {} : { seller: req.user._id };
  const products = await Product.find(filter)
    .populate('category', 'name nameHi slug')
    .sort({ createdAt: -1 });
  res.json({ success: true, products });
});

export const createSellerProduct = asyncHandler(async (req, res) => {
  const { name, nameHi, category, description, ingredients, shelfLife, images, variants } =
    req.body;

  if (!name || !category || !description || !Array.isArray(variants) || variants.length === 0) {
    throw new ApiError(400, 'Product name, category, description, aur kam se kam ek pack weight zaroori hai');
  }

  const slug = `${String(name)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')}-${Date.now().toString(36)}`;

  const product = await Product.create({
    name: String(name).trim(),
    nameHi: nameHi ? String(nameHi).trim() : '',
    slug,
    category,
    seller: req.user._id,
    sellerName: req.user.shopName || req.user.name,
    description: String(description).trim(),
    ingredients: Array.isArray(ingredients) ? ingredients : [],
    shelfLife: shelfLife || '6 Months',
    images: Array.isArray(images) ? images.filter(Boolean) : [],
    variants,
    isHomemadeBadge: true,
    isAvailable: true,
  });

  await product.populate('category', 'name nameHi slug');
  res.status(201).json({ success: true, product });
});

export const updateSellerProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    throw new ApiError(404, 'Product nahi mila');
  }
  assertProductOwner(product, req.user);

  const allowedFields = [
    'name',
    'nameHi',
    'category',
    'description',
    'ingredients',
    'shelfLife',
    'images',
    'variants',
    'isAvailable',
  ];

  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      product[field] = req.body[field];
    }
  }
  if (req.user.shopName || req.user.name) {
    product.sellerName = req.user.shopName || req.user.name;
  }

  await product.save();
  await product.populate('category', 'name nameHi slug');
  res.json({ success: true, product });
});

export const listSellerOrders = asyncHandler(async (req, res) => {
  const filter = req.user.role === 'admin' ? {} : { 'items.seller': req.user._id };
  const orders = await Order.find(filter).sort({ createdAt: -1 }).limit(100);
  res.json({ success: true, orders });
});

export const updateSellerOrderStatus = asyncHandler(async (req, res) => {
  const { orderStatus, note } = req.body;
  if (!['CONFIRMED', 'PACKED'].includes(orderStatus)) {
    throw new ApiError(400, 'Seller sirf order ko CONFIRMED ya PACKED mark kar sakta hai');
  }

  const order = await Order.findById(req.params.id);
  if (!order) {
    throw new ApiError(404, 'Order nahi mila');
  }

  const ownsAnItem =
    req.user.role === 'admin' ||
    order.items.some((it) => it.seller && String(it.seller) === String(req.user._id));
  if (!ownsAnItem) {
    throw new ApiError(403, 'Ye order aapke products se linked nahi hai');
  }

  if (['OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED'].includes(order.orderStatus)) {
    throw new ApiError(400, `Order ab ${order.orderStatus} stage par hai`);
  }

  order.orderStatus = orderStatus;
  order.statusHistory.push({
    status: orderStatus,
    note: note || `Marked ${orderStatus} by ${req.user.shopName || req.user.name}`,
  });
  await order.save();

  res.json({ success: true, order });
});

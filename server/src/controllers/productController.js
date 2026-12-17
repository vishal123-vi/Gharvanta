import mongoose from 'mongoose';
import { Category } from '../models/Category.js';
import { Product } from '../models/Product.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export const listProducts = asyncHandler(async (req, res) => {
  const {
    category,
    search,
    featured,
    includeUnavailable,
    page = 1,
    limit = 20,
  } = req.query;

  const filter = {};
  if (includeUnavailable !== 'true') {
    filter.isAvailable = true;
  }

  if (featured === 'true') {
    filter.isFeatured = true;
  }

  if (category && category !== 'all') {
    if (mongoose.Types.ObjectId.isValid(category)) {
      filter.category = category;
    } else {
      const catDoc = await Category.findOne({ slug: String(category).toLowerCase() });
      if (catDoc) {
        filter.category = catDoc._id;
      } else {
        return res.json({ success: true, products: [], total: 0, page: 1, pages: 1 });
      }
    }
  }

  if (search && String(search).trim()) {
    const regex = new RegExp(escapeRegex(String(search).trim()), 'i');
    filter.$or = [{ name: regex }, { nameHi: regex }, { description: regex }];
  }

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Math.max(1, Number(limit) || 20));
  const skip = (pageNum - 1) * limitNum;

  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate('category', 'name nameHi slug')
      .sort({ isFeatured: -1, createdAt: -1 })
      .skip(skip)
      .limit(limitNum),
    Product.countDocuments(filter),
  ]);

  res.json({
    success: true,
    products,
    total,
    page: pageNum,
    pages: Math.max(1, Math.ceil(total / limitNum)),
  });
});

export const getProductBySlug = asyncHandler(async (req, res) => {
  const { slug } = req.params;
  const query = mongoose.Types.ObjectId.isValid(slug) ? { _id: slug } : { slug };
  const product = await Product.findOne(query).populate('category', 'name nameHi slug');
  if (!product) {
    throw new ApiError(404, 'Product nahi mila');
  }
  res.json({ success: true, product });
});

export const createProduct = asyncHandler(async (req, res) => {
  const payload = { ...req.body };
  if (!payload.slug && payload.name) {
    payload.slug = `${String(payload.name)
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')}-${Date.now().toString(36)}`;
  }
  const product = await Product.create(payload);
  await product.populate('category', 'name nameHi slug');
  res.status(201).json({ success: true, product });
});

export const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  }).populate('category', 'name nameHi slug');

  if (!product) {
    throw new ApiError(404, 'Product nahi mila');
  }
  res.json({ success: true, product });
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndUpdate(
    req.params.id,
    { isAvailable: false },
    { new: true }
  );
  if (!product) {
    throw new ApiError(404, 'Product nahi mila');
  }
  res.json({ success: true, message: 'Product unavailable mark ho gaya', product });
});

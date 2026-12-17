import { Category } from '../models/Category.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listCategories = asyncHandler(async (req, res) => {
  const filter = req.query.all === 'true' ? {} : { isActive: true };
  const categories = await Category.find(filter).sort({ displayOrder: 1, name: 1 });
  res.json({ success: true, categories });
});

export const createCategory = asyncHandler(async (req, res) => {
  const { name, nameHi, slug, description, imageUrl, displayOrder, isActive } = req.body;
  if (!name) {
    throw new ApiError(400, 'Category name zaroori hai');
  }
  const computedSlug =
    slug ||
    String(name)
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

  const category = await Category.create({
    name,
    nameHi,
    slug: computedSlug,
    description,
    imageUrl,
    displayOrder,
    isActive,
  });

  res.status(201).json({ success: true, category });
});

export const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!category) {
    throw new ApiError(404, 'Category nahi mili');
  }
  res.json({ success: true, category });
});

export const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findByIdAndUpdate(
    req.params.id,
    { isActive: false },
    { new: true }
  );
  if (!category) {
    throw new ApiError(404, 'Category nahi mili');
  }
  res.json({ success: true, message: 'Category deactivate ho gayi', category });
});

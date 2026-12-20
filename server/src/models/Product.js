import mongoose from 'mongoose';

const variantSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true }, // e.g., "250g", "500g", "1kg"
    weightGrams: { type: Number, required: true, min: 1 },
    price: { type: Number, required: true, min: 1 },
    mrp: { type: Number, min: 1 },
    stock: { type: Number, required: true, min: 0, default: 0 },
  },
  { _id: true }
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    nameHi: { type: String, trim: true, default: '' },
    slug: { type: String, required: true, trim: true, unique: true, lowercase: true },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: true,
      index: true,
    },
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    sellerName: { type: String, trim: true, default: 'Gharwanta Rasoi' },
    description: { type: String, required: true, trim: true },
    ingredients: { type: [String], default: [] },
    shelfLife: { type: String, trim: true, default: '6 Months' },
    images: { type: [String], default: [] },
    variants: {
      type: [variantSchema],
      validate: {
        validator: (val) => Array.isArray(val) && val.length > 0,
        message: 'At least one weight variant is required',
      },
    },
    isHomemadeBadge: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
    isAvailable: { type: Boolean, default: true },
  },
  { timestamps: true }
);

productSchema.index({ name: 'text', nameHi: 'text', description: 'text' });

export const Product = mongoose.model('Product', productSchema);

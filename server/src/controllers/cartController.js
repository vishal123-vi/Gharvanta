import { Cart } from '../models/Cart.js';
import { Product } from '../models/Product.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

async function formatCart(userId) {
  const cart = await Cart.findOne({ user: userId }).populate({
    path: 'items.product',
    select: 'name nameHi slug images variants isAvailable',
  });

  if (!cart) {
    return [];
  }

  const hydrated = [];
  for (const item of cart.items) {
    const product = item.product;
    if (!product || !product.isAvailable) continue;
    const variant = product.variants.id(item.variantId);
    if (!variant) continue;

    hydrated.push({
      _id: item._id,
      productId: product._id,
      slug: product.slug,
      name: product.name,
      nameHi: product.nameHi,
      image: product.images?.[0] || '',
      variantId: variant._id,
      variantLabel: variant.label,
      price: variant.price,
      mrp: variant.mrp || variant.price,
      stock: variant.stock,
      quantity: Math.min(item.quantity, variant.stock || item.quantity),
    });
  }
  return hydrated;
}

export const getCart = asyncHandler(async (req, res) => {
  const items = await formatCart(req.user._id);
  res.json({ success: true, items });
});

export const upsertCartItem = asyncHandler(async (req, res) => {
  const { productId, variantId, quantity } = req.body;
  if (!productId || !variantId) {
    throw new ApiError(400, 'productId aur variantId zaroori hain');
  }

  const qty = Number(quantity);
  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    cart = new Cart({ user: req.user._id, items: [] });
  }

  const existingIndex = cart.items.findIndex(
    (it) => String(it.product) === String(productId) && String(it.variantId) === String(variantId)
  );

  if (qty <= 0) {
    if (existingIndex !== -1) {
      cart.items.splice(existingIndex, 1);
      await cart.save();
    }
    const items = await formatCart(req.user._id);
    return res.json({ success: true, items });
  }

  const product = await Product.findById(productId);
  if (!product || !product.isAvailable) {
    throw new ApiError(404, 'Product uplabdh nahi hai');
  }
  if (product.seller && String(product.seller) === String(req.user._id)) {
    throw new ApiError(400, 'Seller apna khud ka product cart me add nahi kar sakta');
  }
  const variant = product.variants.id(variantId);
  if (!variant) {
    throw new ApiError(404, 'Chuna gaya pack weight nahi mila');
  }
  if (variant.stock < qty) {
    throw new ApiError(400, `Sirf ${variant.stock} packet stock me bache hain`);
  }

  if (existingIndex !== -1) {
    cart.items[existingIndex].quantity = qty;
  } else {
    cart.items.push({ product: productId, variantId, quantity: qty });
  }

  await cart.save();
  const items = await formatCart(req.user._id);
  res.json({ success: true, items });
});

export const removeCartItem = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  if (cart) {
    cart.items = cart.items.filter((it) => String(it._id) !== req.params.itemId);
    await cart.save();
  }
  const items = await formatCart(req.user._id);
  res.json({ success: true, items });
});

export const mergeCart = asyncHandler(async (req, res) => {
  const incomingItems = Array.isArray(req.body.items) ? req.body.items : [];
  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    cart = new Cart({ user: req.user._id, items: [] });
  }

  for (const incoming of incomingItems) {
    if (!incoming.productId || !incoming.variantId || !incoming.quantity) continue;
    const product = await Product.findById(incoming.productId);
    if (!product || !product.isAvailable) continue;
    const variant = product.variants.id(incoming.variantId);
    if (!variant || variant.stock <= 0) continue;

    const existing = cart.items.find(
      (it) =>
        String(it.product) === String(incoming.productId) &&
        String(it.variantId) === String(incoming.variantId)
    );

    const desiredQty = Math.min(
      variant.stock,
      (existing ? existing.quantity : 0) + Number(incoming.quantity)
    );

    if (existing) {
      existing.quantity = desiredQty;
    } else if (desiredQty > 0) {
      cart.items.push({
        product: incoming.productId,
        variantId: incoming.variantId,
        quantity: desiredQty,
      });
    }
  }

  await cart.save();
  const items = await formatCart(req.user._id);
  res.json({ success: true, items });
});

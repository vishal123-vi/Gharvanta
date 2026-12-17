import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { productApi } from '../api/productApi';
import { DELIVERY_CHARGE, FREE_DELIVERY_THRESHOLD } from '../utils/formatters';
import { useAuth } from './AuthContext';

const GUEST_CART_KEY = 'gharvanta_guest_cart';
const CartContext = createContext(null);

function readGuestCart() {
  try {
    const raw = localStorage.getItem(GUEST_CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeGuestCart(items) {
  localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
}

export function CartProvider({ children }) {
  const { user, loading: authLoading } = useAuth();
  const [items, setItems] = useState([]);
  const [cartLoading, setCartLoading] = useState(false);

  const syncCartWithServer = useCallback(async () => {
    setCartLoading(true);
    try {
      const guestItems = readGuestCart();
      if (guestItems.length > 0) {
        const merged = await productApi.mergeCart(
          guestItems.map((it) => ({
            productId: it.productId,
            variantId: it.variantId,
            quantity: it.quantity,
          }))
        );
        localStorage.removeItem(GUEST_CART_KEY);
        setItems(merged.items || []);
      } else {
        const data = await productApi.getCart();
        setItems(data.items || []);
      }
    } catch {
      setItems(readGuestCart());
    } finally {
      setCartLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading) return;
    if (user) {
      syncCartWithServer();
    } else {
      setItems(readGuestCart());
    }
  }, [user, authLoading, syncCartWithServer]);

  const addToCart = async (product, variant, quantity = 1) => {
    if (user) {
      const existing = items.find(
        (it) => it.productId === product._id && it.variantId === variant._id
      );
      const nextQty = Math.min(variant.stock, (existing ? existing.quantity : 0) + quantity);
      const data = await productApi.upsertCartItem({
        productId: product._id,
        variantId: variant._id,
        quantity: nextQty,
      });
      setItems(data.items || []);
      return;
    }

    const next = [...items];
    const idx = next.findIndex(
      (it) => it.productId === product._id && it.variantId === variant._id
    );
    if (idx !== -1) {
      next[idx] = {
        ...next[idx],
        quantity: Math.min(variant.stock, next[idx].quantity + quantity),
      };
    } else {
      next.push({
        _id: `${product._id}-${variant._id}`,
        productId: product._id,
        slug: product.slug,
        name: product.name,
        nameHi: product.nameHi,
        image: product.images?.[0] || '',
        categorySlug: product.category?.slug || '',
        variantId: variant._id,
        variantLabel: variant.label,
        price: variant.price,
        mrp: variant.mrp || variant.price,
        stock: variant.stock,
        quantity: Math.min(variant.stock, quantity),
      });
    }
    setItems(next);
    writeGuestCart(next);
  };

  const updateQuantity = async (item, nextQuantity) => {
    if (user) {
      const data = await productApi.upsertCartItem({
        productId: item.productId,
        variantId: item.variantId,
        quantity: nextQuantity,
      });
      setItems(data.items || []);
      return;
    }

    let next;
    if (nextQuantity <= 0) {
      next = items.filter(
        (it) => !(it.productId === item.productId && it.variantId === item.variantId)
      );
    } else {
      next = items.map((it) =>
        it.productId === item.productId && it.variantId === item.variantId
          ? { ...it, quantity: Math.min(it.stock || 50, nextQuantity) }
          : it
      );
    }
    setItems(next);
    writeGuestCart(next);
  };

  const removeItem = async (item) => {
    if (user && item._id) {
      const data = await productApi.removeCartItem(item._id);
      setItems(data.items || []);
      return;
    }
    const next = items.filter(
      (it) => !(it.productId === item.productId && it.variantId === item.variantId)
    );
    setItems(next);
    writeGuestCart(next);
  };

  const clearCart = () => {
    setItems([]);
    localStorage.removeItem(GUEST_CART_KEY);
  };

  const summary = useMemo(() => {
    const totalCount = items.reduce((sum, it) => sum + it.quantity, 0);
    const itemsTotal = items.reduce((sum, it) => sum + it.price * it.quantity, 0);
    const deliveryCharge =
      itemsTotal === 0 || itemsTotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_CHARGE;
    const grandTotal = itemsTotal + deliveryCharge;
    const amountForFreeDelivery = Math.max(0, FREE_DELIVERY_THRESHOLD - itemsTotal);

    return {
      totalCount,
      itemsTotal,
      deliveryCharge,
      grandTotal,
      amountForFreeDelivery,
    };
  }, [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        cartLoading,
        summary,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}

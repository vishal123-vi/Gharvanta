export const FREE_DELIVERY_THRESHOLD = 499;
export const DELIVERY_CHARGE = 40;

export function formatINR(amount) {
  return `₹${Number(amount || 0).toLocaleString('en-IN')}`;
}

export const CATEGORY_THEME = {
  achar: {
    emoji: '🥭',
    bg: 'from-amber-100 to-orange-100',
    badge: 'bg-amber-100 text-amber-900',
  },
  papad: {
    emoji: '🫓',
    bg: 'from-yellow-100 to-amber-100',
    badge: 'bg-yellow-100 text-yellow-900',
  },
  masale: {
    emoji: '🌶️',
    bg: 'from-red-100 to-orange-100',
    badge: 'bg-red-100 text-red-900',
  },
  mithai: {
    emoji: '🍬',
    bg: 'from-orange-100 to-rose-100',
    badge: 'bg-rose-100 text-rose-900',
  },
};

export function getCategoryVisual(slug) {
  return (
    CATEGORY_THEME[String(slug || '').toLowerCase()] || {
      emoji: '🏺',
      bg: 'from-amber-100 to-stone-100',
      badge: 'bg-stone-100 text-stone-800',
    }
  );
}

export const ORDER_STATUS_META = {
  PLACED: { label: 'Order Booked', color: 'bg-amber-100 text-amber-900' },
  CONFIRMED: { label: 'Confirmed', color: 'bg-blue-100 text-blue-900' },
  PACKED: { label: 'Packed', color: 'bg-indigo-100 text-indigo-900' },
  OUT_FOR_DELIVERY: { label: 'Raaste Me Hai', color: 'bg-purple-100 text-purple-900' },
  DELIVERED: { label: 'Delivered', color: 'bg-emerald-100 text-emerald-900' },
  CANCELLED: { label: 'Cancelled', color: 'bg-red-100 text-red-900' },
};

import { Check, Plus } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { formatINR, getCategoryVisual } from '../../utils/formatters';

export function ProductCard({ product }) {
  const { addToCart } = useCart();
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [added, setAdded] = useState(false);
  const [imgError, setImgError] = useState(false);

  const variants = product.variants || [];
  const activeVariant = variants[selectedIdx] || variants[0];
  const visual = getCategoryVisual(product.category?.slug);
  const hasImage = product.images?.[0] && !imgError;

  const handleAdd = async () => {
    if (!activeVariant || activeVariant.stock <= 0) return;
    await addToCart(product, activeVariant, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };

  const discount =
    activeVariant?.mrp && activeVariant.mrp > activeVariant.price
      ? Math.round(((activeVariant.mrp - activeVariant.price) / activeVariant.mrp) * 100)
      : 0;

  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-amber-200/80 bg-white shadow-sm transition hover:shadow-md">
      <Link to={`/products/${product.slug}`} className="relative block aspect-[4/3] overflow-hidden">
        {hasImage ? (
          <img
            src={product.images[0]}
            alt={product.name}
            loading="lazy"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <div
            className={`flex h-full w-full flex-col items-center justify-center bg-gradient-to-br ${visual.bg}`}
          >
            <span className="text-5xl">{visual.emoji}</span>
            <span className="mt-1.5 text-xs font-semibold text-amber-900/75">
              {product.category?.name || 'Homemade'}
            </span>
          </div>
        )}

        {product.isHomemadeBadge && (
          <span className="absolute left-2.5 top-2.5 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-bold text-amber-900 shadow-sm">
            Ghar Ka Bana
          </span>
        )}
        {discount > 0 && (
          <span className="absolute right-2.5 top-2.5 rounded-full bg-emerald-600 px-2 py-0.5 text-[11px] font-bold text-white">
            {discount}% OFF
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-3.5">
        <Link to={`/products/${product.slug}`} className="block">
          <h3 className="line-clamp-1 text-base font-bold text-stone-900">{product.name}</h3>
          {product.nameHi && (
            <p className="line-clamp-1 text-xs font-medium text-amber-800">{product.nameHi}</p>
          )}
        </Link>

        {/* Pack weight pills */}
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {variants.map((variant, idx) => (
            <button
              key={variant._id || variant.label}
              type="button"
              onClick={() => setSelectedIdx(idx)}
              className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                idx === selectedIdx
                  ? 'bg-amber-900 text-white'
                  : 'border border-amber-200 bg-amber-50/70 text-stone-700 hover:bg-amber-100'
              }`}
            >
              {variant.label}
            </button>
          ))}
        </div>

        <div className="mt-auto pt-3 flex items-center justify-between gap-2">
          <div>
            <div className="text-lg font-extrabold text-stone-900">
              {formatINR(activeVariant?.price)}
            </div>
            {activeVariant?.mrp > activeVariant?.price && (
              <div className="text-xs text-stone-400 line-through">
                {formatINR(activeVariant.mrp)}
              </div>
            )}
          </div>

          <button
            type="button"
            disabled={!activeVariant || activeVariant.stock <= 0}
            onClick={handleAdd}
            className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl px-4 text-sm font-bold transition active:scale-95 ${
              added
                ? 'bg-emerald-600 text-white'
                : activeVariant?.stock <= 0
                  ? 'bg-stone-200 text-stone-500 cursor-not-allowed'
                  : 'bg-amber-600 text-white hover:bg-amber-700'
            }`}
          >
            {added ? (
              <>
                <Check className="h-4 w-4" /> Added
              </>
            ) : activeVariant?.stock <= 0 ? (
              'Out of Stock'
            ) : (
              <>
                <Plus className="h-4 w-4" /> Add
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

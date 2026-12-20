import { Check, Star } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { formatINR } from '../../utils/formatters';
import { resolveProductImage, resolveProductRating } from '../../utils/productImages';

export function ProductCard({ product }) {
  const { user } = useAuth();
  const { addToCart } = useCart();
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [added, setAdded] = useState(false);

  const isOwnProduct = Boolean(
    user && product.seller && String(product.seller) === String(user.id)
  );

  const variants = product.variants || [];
  const activeVariant = variants[selectedIdx] || variants[0];
  const imgSrc = resolveProductImage(product);
  const rating = resolveProductRating(product.slug);

  const handleAdd = async () => {
    if (!activeVariant || activeVariant.stock <= 0) return;
    await addToCart(product, activeVariant, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };

  return (
    <div className="flex flex-col rounded-2xl border border-[#EAE4D6] bg-white p-3.5 shadow-xs transition hover:shadow-md">
      {/* Top Rating Row */}
      <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-[#6B7280]">
        <span className="rounded-full bg-[#F3F8F2] px-2 py-0.5 text-[10px] font-bold text-[#166534]">
          {product.category?.name || 'Homemade'}
        </span>
        <span className="inline-flex items-center gap-1">
          <Star className="h-3.5 w-3.5 fill-[#F59E0B] text-[#F59E0B]" />
          <span className="font-bold text-[#1F2937]">{rating.score}</span>
          <span>({rating.count})</span>
        </span>
      </div>

      {/* Studio Product Image */}
      <Link
        to={`/products/${product.slug}`}
        className="mt-2 block aspect-square overflow-hidden rounded-xl bg-[#FDFBF7]"
      >
        <img
          src={imgSrc}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-contain p-2 transition duration-300 hover:scale-105"
        />
      </Link>

      {/* Title & Weight Pills */}
      <div className="mt-3 text-center">
        <Link to={`/products/${product.slug}`}>
          <h3 className="line-clamp-2 min-h-[2.5rem] text-[15px] font-extrabold leading-snug text-[#1C1F1A] hover:text-[#166534]">
            {product.name}
          </h3>
        </Link>
        <p className="mt-0.5 truncate text-[11px] font-medium text-[#78716C]">
          By {product.sellerName || 'Gharwanta Rasoi'}
        </p>

        <div className="mt-2 flex flex-wrap justify-center gap-1">
          {variants.map((variant, idx) => (
            <button
              key={variant._id || variant.label}
              type="button"
              onClick={() => setSelectedIdx(idx)}
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold transition ${
                idx === selectedIdx
                  ? 'bg-[#166534] text-white'
                  : 'border border-[#E5E3DB] bg-[#F7F6F1] text-[#4B5563] hover:border-[#166534]'
              }`}
            >
              {variant.label}
            </button>
          ))}
        </div>
      </div>

      {/* Price + Add to Cart */}
      <div className="mt-auto flex items-center justify-between gap-2 pt-4">
        <div>
          <div className="text-lg font-black text-[#1C1F1A]">
            {formatINR(activeVariant?.price)}
          </div>
          {activeVariant?.mrp > activeVariant?.price ? (
            <div className="text-[11px] text-[#9CA3AF] line-through">
              {formatINR(activeVariant.mrp)}
            </div>
          ) : null}
        </div>

        {isOwnProduct ? (
          <Link
            to="/seller"
            className="inline-flex min-h-[38px] items-center justify-center rounded-full border border-[#166534] bg-[#F1F8F3] px-3.5 text-xs font-extrabold text-[#166534] hover:bg-[#DCFCE7]"
          >
            Your Product
          </Link>
        ) : (
          <button
            type="button"
            disabled={!activeVariant || activeVariant.stock <= 0}
            onClick={handleAdd}
            className={`inline-flex min-h-[38px] items-center justify-center gap-1 rounded-full px-4 text-xs font-extrabold transition active:scale-95 ${
              added
                ? 'bg-[#15803D] text-white'
                : activeVariant?.stock <= 0
                  ? 'cursor-not-allowed bg-stone-200 text-stone-500'
                  : 'bg-[#166534] text-white shadow-xs hover:bg-[#14532D]'
            }`}
          >
            {added ? (
              <>
                <Check className="h-3.5 w-3.5" /> Added
              </>
            ) : activeVariant?.stock <= 0 ? (
              'Out of Stock'
            ) : (
              'Add to Cart'
            )}
          </button>
        )}
      </div>
    </div>
  );
}

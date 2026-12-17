import { ArrowLeft, Check, Clock, ShoppingBag } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { productApi } from '../../api/productApi';
import { QuantityStepper } from '../../components/common/QuantityStepper';
import { useCart } from '../../context/CartContext';
import { formatINR, getCategoryVisual } from '../../utils/formatters';

export function ProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [added, setAdded] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    productApi
      .getProductBySlug(slug)
      .then((res) => {
        if (active) setProduct(res.product);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 text-center text-sm text-stone-600">
        Product details load ho rahi hain...
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 text-center">
        <p className="text-sm text-red-700">{error || 'Product nahi mila'}</p>
        <Link to="/products" className="mt-3 inline-block text-sm font-bold text-amber-700">
          ← Samaan par wapas jayein
        </Link>
      </div>
    );
  }

  const variants = product.variants || [];
  const activeVariant = variants[selectedIdx] || variants[0];
  const visual = getCategoryVisual(product.category?.slug);

  const handleAdd = async (goToCheckout = false) => {
    if (!activeVariant || activeVariant.stock <= 0) return;
    await addToCart(product, activeVariant, quantity);
    if (goToCheckout) {
      navigate('/checkout');
      return;
    }
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  };

  return (
    <div className="mx-auto max-w-4xl px-3 py-4 sm:px-6 sm:py-6">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-bold text-amber-800 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" /> Wapas
      </button>

      <div className="grid grid-cols-1 gap-6 rounded-3xl border border-amber-200 bg-white p-4 shadow-sm sm:grid-cols-2 sm:p-6">
        <div
          className={`flex aspect-square items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br ${visual.bg}`}
        >
          {product.images?.[0] ? (
            <img
              src={product.images[0]}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="text-center">
              <div className="text-7xl">{visual.emoji}</div>
              <div className="mt-2 text-sm font-bold text-amber-900/75">
                {product.category?.name}
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`rounded-full px-3 py-1 text-xs font-bold ${visual.badge}`}>
              {product.category?.name}
            </span>
            {product.shelfLife && (
              <span className="inline-flex items-center gap-1 rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold text-stone-700">
                <Clock className="h-3.5 w-3.5" /> Shelf Life: {product.shelfLife}
              </span>
            )}
          </div>

          <h1 className="mt-3 text-2xl font-extrabold text-stone-900">{product.name}</h1>
          {product.nameHi && (
            <p className="text-sm font-semibold text-amber-800">{product.nameHi}</p>
          )}
          <p className="mt-3 text-sm leading-relaxed text-stone-600">{product.description}</p>

          {product.ingredients?.length > 0 && (
            <div className="mt-4">
              <h2 className="text-xs font-extrabold uppercase tracking-wide text-stone-500">
                Shuddh Samagri (Ingredients)
              </h2>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {product.ingredients.map((ing) => (
                  <span
                    key={ing}
                    className="rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-900"
                  >
                    {ing}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Weight variants */}
          <div className="mt-5">
            <p className="text-xs font-extrabold uppercase tracking-wide text-stone-500">
              Pack Weight Chunein
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {variants.map((variant, idx) => (
                <button
                  key={variant._id || variant.label}
                  type="button"
                  onClick={() => {
                    setSelectedIdx(idx);
                    setQuantity(1);
                  }}
                  className={`min-h-[42px] rounded-xl px-4 text-sm font-bold transition ${
                    idx === selectedIdx
                      ? 'bg-amber-900 text-white shadow-sm'
                      : 'border border-amber-200 bg-amber-50/60 text-stone-800'
                  }`}
                >
                  {variant.label} — {formatINR(variant.price)}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-amber-100 pt-4">
            <div>
              <span className="text-2xl font-extrabold text-stone-900">
                {formatINR(activeVariant?.price)}
              </span>
              {activeVariant?.mrp > activeVariant?.price && (
                <span className="ml-2 text-sm text-stone-400 line-through">
                  {formatINR(activeVariant.mrp)}
                </span>
              )}
              <div className="text-xs font-medium text-emerald-700">
                {activeVariant?.stock > 0
                  ? `In Stock (${activeVariant.stock} packs)`
                  : 'Out of Stock'}
              </div>
            </div>

            <QuantityStepper
              quantity={quantity}
              max={activeVariant?.stock || 1}
              onChange={(val) => setQuantity(Math.max(1, val))}
            />
          </div>

          <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              disabled={!activeVariant || activeVariant.stock <= 0}
              onClick={() => handleAdd(false)}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border-2 border-amber-600 bg-white px-4 text-sm font-extrabold text-amber-800 hover:bg-amber-50 disabled:opacity-50"
            >
              {added ? <Check className="h-4 w-4" /> : <ShoppingBag className="h-4 w-4" />}
              {added ? 'Cart Me Joda Gaya' : 'Cart Me Jodein'}
            </button>
            <button
              type="button"
              disabled={!activeVariant || activeVariant.stock <= 0}
              onClick={() => handleAdd(true)}
              className="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-amber-600 px-4 text-sm font-extrabold text-white shadow hover:bg-amber-700 disabled:opacity-50"
            >
              Seedha COD Order Karein
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

import { ArrowLeft, Check, Clock, ShoppingBag } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { productApi } from '../api/productApi';
import { QuantityStepper } from '../components/common/QuantityStepper';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { formatINR } from '../utils/formatters';
import { resolveProductImage } from '../utils/productImages';

export function ProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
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
      <div className="mx-auto max-w-4xl px-4 py-14 text-center text-sm text-[#6B7280]">
        Loading product details...
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-14 text-center">
        <p className="text-sm text-red-700">{error || 'Product not found'}</p>
        <Link to="/products" className="mt-3 inline-block text-sm font-bold text-[#166534]">
          ← Back to Products
        </Link>
      </div>
    );
  }

  const variants = product.variants || [];
  const activeVariant = variants[selectedIdx] || variants[0];
  const imgSrc = resolveProductImage(product);
  const isOwnProduct = Boolean(
    user && product.seller && String(product.seller) === String(user.id)
  );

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
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-bold text-[#166534] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" /> Back
      </button>

      <div className="grid grid-cols-1 gap-6 rounded-3xl border border-[#EAE4D6] bg-white p-5 shadow-xs sm:grid-cols-2 sm:p-8">
        <div className="flex aspect-square items-center justify-center overflow-hidden rounded-2xl bg-[#FDFBF7] p-4">
          <img src={imgSrc} alt={product.name} className="h-full w-full object-contain" />
        </div>

        <div className="flex flex-col">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[#E8F5E9] px-3 py-1 text-xs font-bold text-[#166534]">
              {product.category?.name || 'Homemade'}
            </span>
            {product.shelfLife ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#F5F4EF] px-3 py-1 text-xs font-semibold text-[#4B5563]">
                <Clock className="h-3.5 w-3.5" /> Shelf Life: {product.shelfLife}
              </span>
            ) : null}
          </div>

          <h1 className="font-brand mt-3 text-2xl font-black text-[#1C1F1A] sm:text-3xl">
            {product.name}
          </h1>
          {product.nameHi ? (
            <p className="text-sm font-semibold text-[#B45309]">{product.nameHi}</p>
          ) : null}
          <p className="mt-3 text-sm leading-relaxed text-[#4B5563]">{product.description}</p>

          {product.ingredients?.length > 0 ? (
            <div className="mt-4">
              <h2 className="text-xs font-extrabold uppercase tracking-wide text-[#6B7280]">
                Pure Ingredients
              </h2>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {product.ingredients.map((ing) => (
                  <span
                    key={ing}
                    className="rounded-lg bg-[#FAF8F2] border border-[#EAE4D6] px-2.5 py-1 text-xs font-medium text-[#374151]"
                  >
                    {ing}
                  </span>
                ))}
              </div>
            </div>
          ) : null}

          <div className="mt-5">
            <p className="text-xs font-extrabold uppercase tracking-wide text-[#6B7280]">
              Select Pack Size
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
                  className={`min-h-[40px] rounded-full px-4 text-xs font-extrabold transition ${
                    idx === selectedIdx
                      ? 'bg-[#166534] text-white'
                      : 'border border-[#DFDAD0] bg-[#FAF8F2] text-[#374151]'
                  }`}
                >
                  {variant.label} — {formatINR(variant.price)}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-[#F1EDE3] pt-4">
            <div>
              <span className="text-2xl font-black text-[#1C1F1A]">
                {formatINR(activeVariant?.price)}
              </span>
              {activeVariant?.mrp > activeVariant?.price ? (
                <span className="ml-2 text-sm text-[#9CA3AF] line-through">
                  {formatINR(activeVariant.mrp)}
                </span>
              ) : null}
              <div className="text-xs font-semibold text-[#166534]">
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

          {isOwnProduct ? (
            <div className="mt-5">
              <Link
                to="/seller"
                className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full border-2 border-[#166534] bg-[#F1F8F3] px-4 text-sm font-extrabold text-[#166534] hover:bg-[#DCFCE7]"
              >
                Ye aapka apna product hai — Seller Hub me Manage karein
              </Link>
            </div>
          ) : (
            <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                disabled={!activeVariant || activeVariant.stock <= 0}
                onClick={() => handleAdd(false)}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border-2 border-[#166534] bg-white px-4 text-sm font-extrabold text-[#166534] hover:bg-[#E8F5E9] disabled:opacity-50"
              >
                {added ? <Check className="h-4 w-4" /> : <ShoppingBag className="h-4 w-4" />}
                {added ? 'Added to Cart' : 'Add to Cart'}
              </button>
              <button
                type="button"
                disabled={!activeVariant || activeVariant.stock <= 0}
                onClick={() => handleAdd(true)}
                className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-[#166534] px-4 text-sm font-extrabold text-white shadow hover:bg-[#14532D] disabled:opacity-50"
              >
                Buy Now (COD)
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

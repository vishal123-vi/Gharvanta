import { ArrowRight, ShoppingBag, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { QuantityStepper } from '../../components/common/QuantityStepper';
import { useCart } from '../../context/CartContext';
import { formatINR, getCategoryVisual } from '../../utils/formatters';

export function CartPage() {
  const { items, summary, updateQuantity, removeItem } = useCart();

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-14 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
          <ShoppingBag className="h-8 w-8" />
        </div>
        <h1 className="mt-4 text-xl font-extrabold text-stone-900">Aapka Cart Khali Hai</h1>
        <p className="mt-1 text-sm text-stone-600">
          Ghar ke bane taza achar, papad, masale ya mithai jodein.
        </p>
        <Link
          to="/products"
          className="mt-5 inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-amber-600 px-6 text-sm font-extrabold text-white shadow hover:bg-amber-700"
        >
          Samaan Dekhein <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-3 py-4 sm:px-6 sm:py-6">
      <h1 className="text-xl font-extrabold text-stone-900 sm:text-2xl">
        Aapka Cart ({summary.totalCount} items)
      </h1>

      {summary.amountForFreeDelivery > 0 ? (
        <div className="mt-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-900">
          {formatINR(summary.amountForFreeDelivery)} aur jodein aur{' '}
          <strong>Free Delivery</strong> paayein!
        </div>
      ) : (
        <div className="mt-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-800">
          Badhai ho! Is order par aapko Free Delivery milegi.
        </div>
      )}

      <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="space-y-3 lg:col-span-2">
          {items.map((item) => {
            const visual = getCategoryVisual(item.categorySlug);
            return (
              <div
                key={`${item.productId}-${item.variantId}`}
                className="flex items-center gap-3 rounded-2xl border border-amber-200 bg-white p-3.5 shadow-sm"
              >
                <div
                  className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${visual.bg} text-2xl`}
                >
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full rounded-xl object-cover"
                    />
                  ) : (
                    visual.emoji
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <Link
                    to={`/products/${item.slug}`}
                    className="block truncate font-bold text-stone-900"
                  >
                    {item.name}
                  </Link>
                  <p className="text-xs font-semibold text-amber-800">
                    Pack: {item.variantLabel} • {formatINR(item.price)}
                  </p>
                  <div className="mt-2 flex items-center gap-3">
                    <QuantityStepper
                      size="sm"
                      quantity={item.quantity}
                      max={item.stock || 50}
                      onChange={(q) => updateQuantity(item, q)}
                    />
                    <button
                      type="button"
                      onClick={() => removeItem(item)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Hatayein
                    </button>
                  </div>
                </div>

                <div className="text-right font-extrabold text-stone-900">
                  {formatINR(item.price * item.quantity)}
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary card */}
        <div className="h-fit rounded-2xl border border-amber-200 bg-white p-4 shadow-sm">
          <h2 className="text-base font-extrabold text-stone-900">Bill Summary</h2>
          <div className="mt-3 space-y-2 text-sm text-stone-700">
            <div className="flex justify-between">
              <span>Samaan Total</span>
              <span className="font-semibold">{formatINR(summary.itemsTotal)}</span>
            </div>
            <div className="flex justify-between">
              <span>Delivery Charge</span>
              <span className="font-semibold">
                {summary.deliveryCharge === 0 ? (
                  <span className="text-emerald-700">FREE</span>
                ) : (
                  formatINR(summary.deliveryCharge)
                )}
              </span>
            </div>
            <div className="flex justify-between border-t border-amber-100 pt-2.5 text-base font-extrabold text-stone-900">
              <span>Kul Payable (COD)</span>
              <span>{formatINR(summary.grandTotal)}</span>
            </div>
          </div>

          <Link
            to="/checkout"
            className="mt-4 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-amber-600 px-4 text-sm font-extrabold text-white shadow hover:bg-amber-700"
          >
            Order Book Karein (COD)
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}

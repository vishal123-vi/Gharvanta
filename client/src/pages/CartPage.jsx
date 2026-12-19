import { ArrowRight, ShoppingBag, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { QuantityStepper } from '../components/common/QuantityStepper';
import { useCart } from '../context/CartContext';
import { formatINR } from '../utils/formatters';
import { resolveProductImage } from '../utils/productImages';

export function CartPage() {
  const { items, summary, updateQuantity, removeItem } = useCart();

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#E8F5E9] text-[#166534]">
          <ShoppingBag className="h-8 w-8" />
        </div>
        <h1 className="font-brand mt-4 text-2xl font-black text-[#1C1F1A]">
          Your Cart is Empty
        </h1>
        <p className="mt-1 text-sm text-[#6B7280]">
          Add homemade Achar, Papad, Masale or Mithai to get started.
        </p>
        <Link
          to="/products"
          className="mt-5 inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#166534] px-6 text-sm font-extrabold text-white shadow hover:bg-[#14532D]"
        >
          Browse Products <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <h1 className="font-brand text-2xl font-black text-[#1C1F1A]">
        Shopping Cart ({summary.totalCount} items)
      </h1>

      {summary.amountForFreeDelivery > 0 ? (
        <div className="mt-3 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-4 py-3 text-xs font-semibold text-[#92400E]">
          Add {formatINR(summary.amountForFreeDelivery)} more to unlock{' '}
          <strong>Free Delivery</strong>!
        </div>
      ) : (
        <div className="mt-3 rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] px-4 py-3 text-xs font-bold text-[#166534]">
          Congratulations! You unlocked Free Delivery on this order.
        </div>
      )}

      <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-3 lg:col-span-2">
          {items.map((item) => {
            const imgSrc = resolveProductImage(item);
            return (
              <div
                key={`${item.productId}-${item.variantId}`}
                className="flex items-center gap-3 rounded-2xl border border-[#EAE4D6] bg-white p-3.5 shadow-xs"
              >
                <img
                  src={imgSrc}
                  alt={item.name}
                  className="h-18 w-18 shrink-0 rounded-xl bg-[#FDFBF7] object-contain p-1"
                />

                <div className="min-w-0 flex-1">
                  <Link
                    to={`/products/${item.slug}`}
                    className="block truncate font-bold text-[#1C1F1A] hover:text-[#166534]"
                  >
                    {item.name}
                  </Link>
                  <p className="text-xs font-semibold text-[#6B7280]">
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
                      <Trash2 className="h-3.5 w-3.5" /> Remove
                    </button>
                  </div>
                </div>

                <div className="text-right font-black text-[#1C1F1A]">
                  {formatINR(item.price * item.quantity)}
                </div>
              </div>
            );
          })}
        </div>

        <div className="h-fit rounded-2xl border border-[#EAE4D6] bg-white p-5 shadow-xs">
          <h2 className="font-brand text-lg font-black text-[#1C1F1A]">Bill Summary</h2>
          <div className="mt-3 space-y-2 text-sm text-[#4B5563]">
            <div className="flex justify-between">
              <span>Items Total</span>
              <span className="font-semibold text-[#1C1F1A]">
                {formatINR(summary.itemsTotal)}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Delivery</span>
              <span className="font-semibold">
                {summary.deliveryCharge === 0 ? (
                  <span className="text-[#166534]">FREE</span>
                ) : (
                  formatINR(summary.deliveryCharge)
                )}
              </span>
            </div>
            <div className="flex justify-between border-t border-[#F1EDE3] pt-2.5 text-base font-black text-[#1C1F1A]">
              <span>Payable (COD)</span>
              <span>{formatINR(summary.grandTotal)}</span>
            </div>
          </div>

          <Link
            to="/checkout"
            className="mt-4 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#166534] px-4 text-sm font-extrabold text-white shadow hover:bg-[#14532D]"
          >
            Proceed to Checkout (COD)
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}

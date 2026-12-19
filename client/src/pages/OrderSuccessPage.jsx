import { CheckCircle2, Package } from 'lucide-react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { formatINR } from '../utils/formatters';

export function OrderSuccessPage() {
  const { orderNumber } = useParams();
  const location = useLocation();
  const order = location.state?.order;

  return (
    <div className="mx-auto max-w-xl px-4 py-12">
      <div className="rounded-3xl border border-[#BBF7D0] bg-white p-7 text-center shadow-xs">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#DCFCE7] text-[#166534]">
          <CheckCircle2 className="h-9 w-9" />
        </div>
        <h1 className="font-brand mt-4 text-2xl font-black text-[#1C1F1A]">
          Order Confirmed!
        </h1>
        <p className="mt-1 text-sm text-[#6B7280]">
          Thank you for ordering fresh homemade products from Gharwanta.
        </p>

        <div className="mt-5 rounded-2xl bg-[#FAF8F2] p-4 text-left text-sm">
          <div className="flex justify-between">
            <span className="text-[#6B7280]">Order Number:</span>
            <span className="font-extrabold text-[#166534]">{orderNumber}</span>
          </div>
          {order ? (
            <>
              <div className="mt-1.5 flex justify-between">
                <span className="text-[#6B7280]">Payment:</span>
                <span className="font-bold text-[#1C1F1A]">Cash on Delivery</span>
              </div>
              <div className="mt-1.5 flex justify-between">
                <span className="text-[#6B7280]">Payable on Delivery:</span>
                <span className="font-extrabold text-[#166534]">
                  {formatINR(order.pricing?.grandTotal)}
                </span>
              </div>
            </>
          ) : null}
        </div>

        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Link
            to="/orders"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-[#166534] bg-white px-4 text-sm font-bold text-[#166534]"
          >
            <Package className="h-4 w-4" /> Track Order
          </Link>
          <Link
            to="/products"
            className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#166534] px-4 text-sm font-extrabold text-white"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}

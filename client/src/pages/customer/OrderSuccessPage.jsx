import { CheckCircle2, Package } from 'lucide-react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { formatINR } from '../../utils/formatters';

export function OrderSuccessPage() {
  const { orderNumber } = useParams();
  const location = useLocation();
  const order = location.state?.order;

  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <div className="rounded-3xl border border-emerald-200 bg-white p-6 text-center shadow-sm sm:p-8">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
          <CheckCircle2 className="h-9 w-9" />
        </div>

        <h1 className="mt-4 text-2xl font-extrabold text-stone-900">
          Order Safaltapoorvak Book Ho Gaya!
        </h1>
        <p className="mt-1.5 text-sm text-stone-600">
          Dhanyawad! Humara Gharvanta parivar aapka taaza saman pack kar raha hai.
        </p>

        <div className="mt-5 rounded-2xl bg-amber-50 p-4 text-left text-sm">
          <div className="flex justify-between">
            <span className="text-stone-600">Order Number:</span>
            <span className="font-extrabold text-amber-900">{orderNumber}</span>
          </div>
          {order && (
            <>
              <div className="mt-1.5 flex justify-between">
                <span className="text-stone-600">Payment Mode:</span>
                <span className="font-bold text-stone-900">Cash on Delivery (COD)</span>
              </div>
              <div className="mt-1.5 flex justify-between">
                <span className="text-stone-600">Delivery par dena hai:</span>
                <span className="font-extrabold text-emerald-800">
                  {formatINR(order.pricing?.grandTotal)}
                </span>
              </div>
              <div className="mt-2 border-t border-amber-200 pt-2 text-xs text-stone-600">
                <strong>Pata:</strong> {order.shippingAddress?.fullName},{' '}
                {order.shippingAddress?.villageOrStreet}, {order.shippingAddress?.district} -{' '}
                {order.shippingAddress?.pincode} ({order.shippingAddress?.phone})
              </div>
            </>
          )}
        </div>

        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Link
            to="/orders"
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-amber-300 bg-white px-4 text-sm font-bold text-amber-900 hover:bg-amber-50"
          >
            <Package className="h-4 w-4" /> Order Track Karein
          </Link>
          <Link
            to="/products"
            className="inline-flex min-h-[46px] items-center justify-center rounded-xl bg-amber-600 px-4 text-sm font-extrabold text-white hover:bg-amber-700"
          >
            Aur Samaan Dekhein
          </Link>
        </div>
      </div>
    </div>
  );
}

import { PackageSearch } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { orderApi } from '../../api/orderApi';
import { useAuth } from '../../context/AuthContext';
import { formatINR, ORDER_STATUS_META } from '../../utils/formatters';

export function MyOrdersPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);

  const [trackNum, setTrackNum] = useState('');
  const [trackPhone, setTrackPhone] = useState('');
  const [trackedOrder, setTrackedOrder] = useState(null);
  const [trackError, setTrackError] = useState('');

  const loadMyOrders = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await orderApi.getMyOrders();
      setOrders(res.orders || []);
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMyOrders();
  }, [user]);

  const handleTrack = async (e) => {
    e.preventDefault();
    setTrackError('');
    setTrackedOrder(null);
    try {
      const res = await orderApi.trackOrder(trackNum.trim(), trackPhone.trim());
      setTrackedOrder(res.order);
    } catch (err) {
      setTrackError(err.message);
    }
  };

  const handleCancel = async (orderId) => {
    if (!window.confirm('Kya aap sach me ye order cancel karna chahte hain?')) return;
    try {
      await orderApi.cancelOrder(orderId, 'Customer requested cancellation');
      loadMyOrders();
    } catch (err) {
      alert(err.message);
    }
  };

  const renderOrderCard = (order, allowCancel = false) => {
    const statusMeta = ORDER_STATUS_META[order.orderStatus] || {
      label: order.orderStatus,
      color: 'bg-stone-100 text-stone-800',
    };

    return (
      <div
        key={order._id}
        className="rounded-2xl border border-amber-200 bg-white p-4 shadow-sm"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-100 pb-3">
          <div>
            <div className="text-sm font-extrabold text-stone-900">{order.orderNumber}</div>
            <div className="text-xs text-stone-500">
              {new Date(order.createdAt).toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              })}
            </div>
          </div>
          <span className={`rounded-full px-3 py-1 text-xs font-bold ${statusMeta.color}`}>
            {statusMeta.label}
          </span>
        </div>

        <div className="mt-3 space-y-1.5 text-sm">
          {order.items.map((it, idx) => (
            <div key={idx} className="flex justify-between text-stone-700">
              <span>
                {it.name} ({it.variantLabel}) × {it.quantity}
              </span>
              <span className="font-semibold">{formatINR(it.unitPrice * it.quantity)}</span>
            </div>
          ))}
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-amber-100 pt-3 text-sm">
          <div>
            <span className="text-xs font-semibold text-stone-500">
              {order.paymentMethod} ({order.paymentStatus}) •{' '}
            </span>
            <span className="font-extrabold text-stone-900">
              {formatINR(order.pricing?.grandTotal)}
            </span>
          </div>

          {allowCancel && ['PLACED', 'CONFIRMED'].includes(order.orderStatus) && (
            <button
              type="button"
              onClick={() => handleCancel(order._id)}
              className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-50"
            >
              Order Cancel Karein
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="mx-auto max-w-4xl px-3 py-4 sm:px-6 sm:py-6 space-y-6">
      {/* Guest / Public Order Tracking */}
      <section className="rounded-2xl border border-amber-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex items-center gap-2">
          <PackageSearch className="h-5 w-5 text-amber-700" />
          <h1 className="text-lg font-extrabold text-stone-900">Order Track Karein</h1>
        </div>
        <p className="mt-1 text-xs text-stone-600">
          Apna Order Number (jaise GHV-261218-1234) aur Mobile Number daalkar live status dekhein.
        </p>

        <form onSubmit={handleTrack} className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <input
            required
            type="text"
            value={trackNum}
            onChange={(e) => setTrackNum(e.target.value)}
            placeholder="Order Number"
            className="rounded-xl border border-amber-200 px-3.5 py-2.5 text-sm outline-none focus:border-amber-600"
          />
          <input
            required
            type="tel"
            maxLength={10}
            value={trackPhone}
            onChange={(e) => setTrackPhone(e.target.value.replace(/\D/g, ''))}
            placeholder="10-digit Mobile Number"
            className="rounded-xl border border-amber-200 px-3.5 py-2.5 text-sm outline-none focus:border-amber-600"
          />
          <button
            type="submit"
            className="min-h-[44px] rounded-xl bg-amber-600 px-4 text-sm font-extrabold text-white hover:bg-amber-700"
          >
            Status Dekhein
          </button>
        </form>

        {trackError && (
          <div className="mt-3 rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-700">
            {trackError}
          </div>
        )}
        {trackedOrder && <div className="mt-4">{renderOrderCard(trackedOrder, false)}</div>}
      </section>

      {/* Logged-in Orders */}
      <section>
        <h2 className="text-lg font-extrabold text-stone-900 mb-3">Mere Orders</h2>
        {!user ? (
          <div className="rounded-2xl border border-amber-200 bg-white p-6 text-center">
            <p className="text-sm text-stone-600">
              Saare purane orders ek saath dekhne ke liye login karein.
            </p>
            <Link
              to="/login"
              className="mt-3 inline-flex min-h-[42px] items-center rounded-xl bg-amber-600 px-5 text-sm font-bold text-white"
            >
              Mobile Se Login Karein
            </Link>
          </div>
        ) : loading ? (
          <p className="text-sm text-stone-600">Orders load ho rahe hain...</p>
        ) : orders.length === 0 ? (
          <div className="rounded-2xl border border-amber-200 bg-white p-6 text-center text-sm text-stone-600">
            Abhi tak aapne koi order nahi kiya hai.
          </div>
        ) : (
          <div className="space-y-3">{orders.map((order) => renderOrderCard(order, true))}</div>
        )}
      </section>
    </div>
  );
}

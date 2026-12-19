import { PackageSearch } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { orderApi } from '../api/orderApi';
import { useAuth } from '../context/AuthContext';
import { formatINR, ORDER_STATUS_META } from '../utils/formatters';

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
    if (!window.confirm('Cancel this order?')) return;
    try {
      await orderApi.cancelOrder(orderId, 'Customer cancelled');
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
        className="rounded-2xl border border-[#EAE4D6] bg-white p-4 shadow-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F1EDE3] pb-3">
          <div>
            <div className="font-extrabold text-[#1C1F1A]">{order.orderNumber}</div>
            <div className="text-xs text-[#6B7280]">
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

        <div className="mt-3 space-y-1 text-sm text-[#374151]">
          {order.items.map((it, idx) => (
            <div key={idx} className="flex justify-between">
              <span>
                {it.name} ({it.variantLabel}) × {it.quantity}
              </span>
              <span className="font-semibold">{formatINR(it.unitPrice * it.quantity)}</span>
            </div>
          ))}
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#F1EDE3] pt-3 text-sm">
          <div className="text-xs font-semibold text-[#6B7280]">
            {order.paymentMethod} ({order.paymentStatus}) •{' '}
            <strong className="text-sm text-[#1C1F1A]">
              {formatINR(order.pricing?.grandTotal)}
            </strong>
          </div>

          {allowCancel && ['PLACED', 'CONFIRMED'].includes(order.orderStatus) ? (
            <button
              type="button"
              onClick={() => handleCancel(order._id)}
              className="rounded-full border border-red-200 px-3 py-1 text-xs font-bold text-red-700 hover:bg-red-50"
            >
              Cancel Order
            </button>
          ) : null}
        </div>
      </div>
    );
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 space-y-6">
      <section className="rounded-2xl border border-[#EAE4D6] bg-white p-5 shadow-xs">
        <div className="flex items-center gap-2">
          <PackageSearch className="h-5 w-5 text-[#166534]" />
          <h1 className="font-brand text-xl font-black text-[#1C1F1A]">Track Your Order</h1>
        </div>
        <p className="mt-1 text-xs text-[#6B7280]">
          Enter your Order Number and registered Mobile Number to see live status.
        </p>

        <form onSubmit={handleTrack} className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <input
            required
            value={trackNum}
            onChange={(e) => setTrackNum(e.target.value)}
            placeholder="Order Number (GHV-...)"
            className="rounded-xl border border-[#E5E3DB] bg-[#FAF9F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#166534]"
          />
          <input
            required
            type="tel"
            maxLength={10}
            value={trackPhone}
            onChange={(e) => setTrackPhone(e.target.value.replace(/\D/g, ''))}
            placeholder="10-digit Mobile Number"
            className="rounded-xl border border-[#E5E3DB] bg-[#FAF9F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#166534]"
          />
          <button
            type="submit"
            className="min-h-[44px] rounded-full bg-[#166534] px-4 text-sm font-extrabold text-white hover:bg-[#14532D]"
          >
            Check Status
          </button>
        </form>

        {trackError ? (
          <div className="mt-3 rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-700">
            {trackError}
          </div>
        ) : null}
        {trackedOrder ? <div className="mt-4">{renderOrderCard(trackedOrder)}</div> : null}
      </section>

      <section>
        <h2 className="font-brand mb-3 text-lg font-black text-[#1C1F1A]">My Orders</h2>
        {!user ? (
          <div className="rounded-2xl border border-[#EAE4D6] bg-white p-6 text-center">
            <p className="text-sm text-[#6B7280]">Sign in to view all your past orders.</p>
            <Link
              to="/login"
              className="mt-3 inline-flex min-h-[42px] items-center rounded-full bg-[#166534] px-6 text-xs font-extrabold text-white"
            >
              Login
            </Link>
          </div>
        ) : loading ? (
          <p className="text-sm text-[#6B7280]">Loading orders...</p>
        ) : orders.length === 0 ? (
          <div className="rounded-2xl border border-[#EAE4D6] bg-white p-6 text-center text-sm text-[#6B7280]">
            You haven&apos;t placed any orders yet.
          </div>
        ) : (
          <div className="space-y-3">{orders.map((o) => renderOrderCard(o, true))}</div>
        )}
      </section>
    </div>
  );
}

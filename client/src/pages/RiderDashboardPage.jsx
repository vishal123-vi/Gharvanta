import { Banknote, Bike, CheckCircle2, MapPin, PackageCheck, Phone, Truck } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { riderApi } from '../api/riderApi';
import { useAuth } from '../context/AuthContext';
import { formatINR, ORDER_STATUS_META } from '../utils/formatters';

export function RiderDashboardPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState('available'); // 'available' | 'deliveries'
  const [stats, setStats] = useState(null);
  const [availableOrders, setAvailableOrders] = useState([]);
  const [myDeliveries, setMyDeliveries] = useState([]);
  const [proofNotes, setProofNotes] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [dashRes, availRes, delivRes] = await Promise.all([
        riderApi.getDashboard(),
        riderApi.getAvailablePickups(),
        riderApi.getMyDeliveries(),
      ]);
      setStats(dashRes.stats);
      setAvailableOrders(availRes.orders || []);
      setMyDeliveries(delivRes.orders || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleAccept = async (orderId) => {
    setError('');
    try {
      await riderApi.acceptOrder(orderId);
      setTab('deliveries');
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleMarkDelivered = async (orderId) => {
    setError('');
    try {
      await riderApi.updateDeliveryStatus(orderId, {
        orderStatus: 'DELIVERED',
        deliveryProofNote: proofNotes[orderId] || '',
      });
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 space-y-6">
      {/* Rider Header */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-[#EAE4D6] bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:p-6">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E8F5E9] text-[#166534]">
            <Bike className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#166534]">
              Delivery Rider Hub • {user?.vehicleType || 'Bike'}
            </span>
            <h1 className="font-brand text-2xl font-black text-[#1C1F1A]">
              Namaste, {user?.name}
            </h1>
            <p className="text-xs text-[#6B7280]">
              Pick up packed homemade orders, deliver to villages/homes &amp; collect COD cash
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={loadAll}
          className="inline-flex min-h-[42px] items-center justify-center rounded-full border border-[#166534] bg-white px-5 text-xs font-extrabold text-[#166534] hover:bg-[#E8F5E9]"
        >
          Refresh Pickups
        </button>
      </div>

      {error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-3.5 text-xs font-semibold text-red-700">
          {error}
        </div>
      ) : null}

      {/* Stats */}
      {stats ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-[#EAE4D6] bg-white p-4">
            <Truck className="h-5 w-5 text-[#166534]" />
            <div className="mt-2 text-2xl font-black text-[#1C1F1A]">
              {stats.availablePickups}
            </div>
            <div className="text-xs font-semibold text-[#6B7280]">Ready for Pickup</div>
          </div>
          <div className="rounded-2xl border border-[#EAE4D6] bg-white p-4">
            <Bike className="h-5 w-5 text-[#D97706]" />
            <div className="mt-2 text-2xl font-black text-[#D97706]">
              {stats.activeDeliveries}
            </div>
            <div className="text-xs font-semibold text-[#6B7280]">Active Deliveries</div>
          </div>
          <div className="rounded-2xl border border-[#EAE4D6] bg-white p-4">
            <PackageCheck className="h-5 w-5 text-[#166534]" />
            <div className="mt-2 text-2xl font-black text-[#1C1F1A]">
              {stats.completedDeliveries}
            </div>
            <div className="text-xs font-semibold text-[#6B7280]">Delivered Orders</div>
          </div>
          <div className="rounded-2xl border border-[#EAE4D6] bg-white p-4">
            <Banknote className="h-5 w-5 text-[#166534]" />
            <div className="mt-2 text-2xl font-black text-[#166534]">
              {formatINR(stats.codCashCollected)}
            </div>
            <div className="text-xs font-semibold text-[#6B7280]">COD Cash Collected</div>
          </div>
        </div>
      ) : null}

      {/* Tabs */}
      <div className="flex gap-2 border-b border-[#E5E3DB] pb-3">
        <button
          type="button"
          onClick={() => setTab('available')}
          className={`rounded-full px-5 py-2 text-xs font-extrabold transition ${
            tab === 'available'
              ? 'bg-[#166534] text-white'
              : 'border border-[#DFDAD0] bg-white text-[#374151]'
          }`}
        >
          Available Pickups ({availableOrders.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('deliveries')}
          className={`rounded-full px-5 py-2 text-xs font-extrabold transition ${
            tab === 'deliveries'
              ? 'bg-[#166534] text-white'
              : 'border border-[#DFDAD0] bg-white text-[#374151]'
          }`}
        >
          My Deliveries ({myDeliveries.length})
        </button>
      </div>

      {loading ? (
        <div className="py-10 text-center text-sm text-[#6B7280]">Loading Rider Hub...</div>
      ) : tab === 'available' ? (
        availableOrders.length === 0 ? (
          <div className="rounded-2xl border border-[#EAE4D6] bg-white p-8 text-center text-sm text-[#6B7280]">
            Abhi pickup ke liye koi packed order nahi hai. Seller order pack karte hi yahan
            dikhega.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {availableOrders.map((order) => (
              <div
                key={order._id}
                className="flex flex-col justify-between rounded-2xl border border-[#EAE4D6] bg-white p-4 shadow-xs"
              >
                <div>
                  <div className="flex items-center justify-between border-b border-[#F1EDE3] pb-2.5">
                    <span className="font-extrabold text-[#1C1F1A]">{order.orderNumber}</span>
                    <span className="rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-[11px] font-bold text-[#166534]">
                      {order.orderStatus}
                    </span>
                  </div>

                  <div className="mt-3 space-y-1 text-xs text-[#374151]">
                    <div className="font-bold text-[#1C1F1A]">
                      Deliver to: {order.shippingAddress?.fullName}
                    </div>
                    <div className="flex items-start gap-1.5 text-[#4B5563]">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#166534]" />
                      <span>
                        {order.shippingAddress?.villageOrStreet}
                        {order.shippingAddress?.landmark
                          ? ` (${order.shippingAddress.landmark})`
                          : ''}
                        , {order.shippingAddress?.district} - {order.shippingAddress?.pincode}
                      </span>
                    </div>
                    <div className="pt-1 text-[#6B7280]">
                      Items: {order.items.map((i) => `${i.name} × ${i.quantity}`).join(', ')}
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[#F1EDE3] pt-3">
                  <div>
                    <div className="text-[11px] font-semibold text-[#6B7280]">Collect COD</div>
                    <div className="text-lg font-black text-[#166534]">
                      {formatINR(order.pricing?.grandTotal)}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleAccept(order._id)}
                    className="min-h-[42px] rounded-full bg-[#166534] px-5 text-xs font-extrabold text-white shadow-xs hover:bg-[#14532D]"
                  >
                    Accept Delivery →
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      ) : myDeliveries.length === 0 ? (
        <div className="rounded-2xl border border-[#EAE4D6] bg-white p-8 text-center text-sm text-[#6B7280]">
          Aapne abhi tak koi delivery accept nahi ki hai.
        </div>
      ) : (
        <div className="space-y-3">
          {myDeliveries.map((order) => {
            const meta = ORDER_STATUS_META[order.orderStatus] || {
              label: order.orderStatus,
              color: 'bg-stone-100 text-stone-800',
            };
            const isDelivered = order.orderStatus === 'DELIVERED';

            return (
              <div
                key={order._id}
                className="rounded-2xl border border-[#EAE4D6] bg-white p-4 shadow-xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#F1EDE3] pb-3">
                  <div>
                    <div className="font-extrabold text-[#1C1F1A]">{order.orderNumber}</div>
                    <div className="text-xs font-bold text-[#374151]">
                      {order.shippingAddress?.fullName}
                    </div>
                    <div className="mt-0.5 text-xs text-[#6B7280]">
                      {order.shippingAddress?.villageOrStreet}
                      {order.shippingAddress?.landmark
                        ? `, Near ${order.shippingAddress.landmark}`
                        : ''}
                      , {order.shippingAddress?.tehsil ? `${order.shippingAddress.tehsil}, ` : ''}
                      {order.shippingAddress?.district} - {order.shippingAddress?.pincode}
                    </div>
                  </div>

                  <div className="text-right">
                    <span className={`inline-block rounded-full px-3 py-1 text-xs font-bold ${meta.color}`}>
                      {meta.label}
                    </span>
                    <div className="mt-1 text-sm font-black text-[#166534]">
                      {formatINR(order.pricing?.grandTotal)} ({order.paymentStatus})
                    </div>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <a
                    href={`tel:${order.shippingAddress?.phone}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#166534] px-3.5 py-1.5 text-xs font-bold text-[#166534] hover:bg-[#E8F5E9]"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    Call {order.shippingAddress?.phone}
                  </a>

                  {!isDelivered ? (
                    <div className="flex flex-1 flex-wrap items-center justify-end gap-2">
                      <input
                        value={proofNotes[order._id] || ''}
                        onChange={(e) =>
                          setProofNotes((p) => ({ ...p, [order._id]: e.target.value }))
                        }
                        placeholder="Optional note (e.g. Handed to family)"
                        className="min-w-[200px] rounded-full border border-[#E5E3DB] bg-[#FAF9F5] px-3.5 py-1.5 text-xs outline-none focus:border-[#166534]"
                      />
                      <button
                        type="button"
                        onClick={() => handleMarkDelivered(order._id)}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#166534] px-5 text-xs font-extrabold text-white hover:bg-[#14532D]"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        Delivered &amp; Cash Collected ({formatINR(order.pricing?.grandTotal)})
                      </button>
                    </div>
                  ) : (
                    <span className="text-xs font-bold text-[#166534]">
                      ✓ Completed {order.deliveryProofNote ? `(${order.deliveryProofNote})` : ''}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

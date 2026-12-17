import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '../../api/adminApi';
import { formatINR, ORDER_STATUS_META } from '../../utils/formatters';

const STATUS_OPTIONS = [
  'PLACED',
  'CONFIRMED',
  'PACKED',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'CANCELLED',
];

export function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadOrders = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminApi.getOrders({
        status: statusFilter,
        search: search.trim() || undefined,
      });
      setOrders(res.orders || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, [statusFilter]);

  const handleStatusChange = async (orderId, orderStatus) => {
    try {
      await adminApi.updateOrderStatus(orderId, { orderStatus });
      loadOrders();
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-3 py-5 sm:px-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-extrabold text-stone-900">All Orders (COD Management)</h1>
        <Link to="/admin" className="text-xs font-bold text-amber-800 hover:underline">
          ← Dashboard
        </Link>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Order #, phone ya gaon search karein..."
          className="flex-1 rounded-xl border border-amber-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-amber-600"
        />
        <button
          type="button"
          onClick={loadOrders}
          className="rounded-xl bg-amber-600 px-4 py-2 text-sm font-bold text-white"
        >
          Search
        </button>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-amber-200 bg-white px-3 py-2 text-sm font-semibold"
        >
          <option value="ALL">Sabhi Status</option>
          {STATUS_OPTIONS.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      {error && <div className="rounded-xl bg-red-50 p-3 text-xs text-red-700">{error}</div>}

      {loading ? (
        <p className="text-sm text-stone-600">Orders load ho rahe hain...</p>
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border border-amber-200 bg-white p-6 text-center text-sm text-stone-600">
          Koi order nahi mila.
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => {
            const meta = ORDER_STATUS_META[order.orderStatus] || {
              label: order.orderStatus,
              color: 'bg-stone-100 text-stone-800',
            };
            return (
              <div
                key={order._id}
                className="rounded-2xl border border-amber-200 bg-white p-4 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-2 border-b border-amber-100 pb-2.5">
                  <div>
                    <div className="font-extrabold text-stone-900">{order.orderNumber}</div>
                    <div className="text-xs text-stone-600">
                      {order.shippingAddress?.fullName} • {order.shippingAddress?.phone}
                    </div>
                    <div className="text-xs text-stone-500">
                      {order.shippingAddress?.villageOrStreet}, {order.shippingAddress?.district} -{' '}
                      {order.shippingAddress?.pincode}
                    </div>
                  </div>
                  <div className="text-right">
                    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${meta.color}`}>
                      {meta.label}
                    </span>
                    <div className="mt-1 text-sm font-extrabold text-stone-900">
                      {formatINR(order.pricing?.grandTotal)} ({order.paymentMethod} -{' '}
                      {order.paymentStatus})
                    </div>
                  </div>
                </div>

                <div className="mt-2.5 text-xs text-stone-700 space-y-1">
                  {order.items.map((it, idx) => (
                    <div key={idx}>
                      • {it.name} ({it.variantLabel}) × {it.quantity} ={' '}
                      {formatINR(it.unitPrice * it.quantity)}
                    </div>
                  ))}
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-amber-100 pt-2.5">
                  <span className="text-xs text-stone-500">
                    {order.customerNote ? `Note: ${order.customerNote}` : 'No customer note'}
                  </span>
                  <select
                    value={order.orderStatus}
                    onChange={(e) => handleStatusChange(order._id, e.target.value)}
                    className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-bold text-stone-900"
                  >
                    {STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        Update: {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

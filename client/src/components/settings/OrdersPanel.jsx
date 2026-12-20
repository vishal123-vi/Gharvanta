import {
  CheckCircle2,
  Download,
  Package,
  RefreshCw,
  RotateCcw,
  Star,
  XCircle,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { orderApi } from '../../api/orderApi';
import { productApi } from '../../api/productApi';
import { useCart } from '../../context/CartContext';
import { formatINR, ORDER_STATUS_META } from '../../utils/formatters';

const FILTERS = [
  { id: 'ALL', label: 'All' },
  { id: 'ACTIVE', label: 'Active' },
  { id: 'DELIVERED', label: 'Delivered' },
  { id: 'CANCELLED', label: 'Cancelled' },
];

const TIMELINE_STEPS = ['PLACED', 'CONFIRMED', 'PACKED', 'OUT_FOR_DELIVERY', 'DELIVERED'];

function downloadInvoice(order) {
  const lines = [
    '========================================',
    '           GHARWANTA INVOICE            ',
    '     Apne Ghar Ka, Apno Ke Liye         ',
    '========================================',
    `Order Number : ${order.orderNumber}`,
    `Order Date   : ${new Date(order.createdAt).toLocaleString('en-IN')}`,
    `Status       : ${order.orderStatus}`,
    `Payment      : ${order.paymentMethod} (${order.paymentStatus})`,
    '',
    'Delivery Address:',
    `  ${order.shippingAddress?.fullName} (+91 ${order.shippingAddress?.phone})`,
    `  ${order.shippingAddress?.villageOrStreet}`,
    `  ${order.shippingAddress?.district}, ${order.shippingAddress?.state} - ${order.shippingAddress?.pincode}`,
    '',
    'Items:',
    ...order.items.map(
      (i) =>
        `  - ${i.name} (${i.variantLabel}) x ${i.quantity} = Rs.${i.unitPrice * i.quantity}`
    ),
    '',
    `Items Total     : Rs.${order.pricing?.itemsTotal}`,
    `Delivery Charge : Rs.${order.pricing?.deliveryCharge}`,
    `Grand Total     : Rs.${order.pricing?.grandTotal}`,
    '========================================',
  ];

  const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${order.orderNumber}-invoice.txt`;
  a.click();
  URL.revokeObjectURL(url);
}

export function OrdersPanel({ onNotify }) {
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [filter, setFilter] = useState('ALL');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const [returnReason, setReturnReason] = useState('');
  const [reviewStars, setReviewStars] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await orderApi.getMyOrders(filter !== 'ALL' ? { status: filter } : {});
      setOrders(res.orders || []);
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const openDetail = async (order) => {
    setSelectedOrder(order);
    setReturnReason('');
    setReviewStars(order.rating?.stars || 5);
    setReviewText(order.rating?.review || '');
    try {
      const res = await orderApi.getOrderById(order._id);
      setSelectedOrder(res.order);
    } catch {
      // keep existing order preview
    }
  };

  const handleCancel = async (orderId) => {
    if (!window.confirm('Kya aap sach me ye order cancel karna chahte hain?')) return;
    setActionLoading(true);
    try {
      const res = await orderApi.cancelOrder(orderId, 'Cancelled from settings');
      setSelectedOrder(res.order);
      onNotify?.('success', 'Order cancelled');
      await loadOrders();
    } catch (err) {
      onNotify?.('error', err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleReorder = async (order) => {
    setActionLoading(true);
    try {
      for (const item of order.items) {
        const res = await productApi.getProductBySlug(item.product);
        const prod = res.product;
        const variant = prod?.variants?.find((v) => String(v._id) === String(item.variantId));
        if (prod && variant && variant.stock > 0) {
          await addToCart(prod, variant, Math.min(item.quantity, variant.stock));
        }
      }
      onNotify?.('success', 'Items added to cart!');
      navigate('/cart');
    } catch (err) {
      onNotify?.('error', err.message || 'Unable to reorder some items');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReturnSubmit = async (e) => {
    e.preventDefault();
    if (!selectedOrder) return;
    setActionLoading(true);
    try {
      const res = await orderApi.requestReturn(selectedOrder._id, returnReason);
      setSelectedOrder(res.order);
      setReturnReason('');
      onNotify?.('success', res.message || 'Return request submitted');
      await loadOrders();
    } catch (err) {
      onNotify?.('error', err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!selectedOrder) return;
    setActionLoading(true);
    try {
      const res = await orderApi.reviewOrder(selectedOrder._id, {
        stars: reviewStars,
        review: reviewText,
      });
      setSelectedOrder(res.order);
      onNotify?.('success', res.message || 'Review saved!');
      await loadOrders();
    } catch (err) {
      onNotify?.('error', err.message);
    } finally {
      setActionLoading(false);
    }
  };

  if (selectedOrder) {
    const meta = ORDER_STATUS_META[selectedOrder.orderStatus] || {
      label: selectedOrder.orderStatus,
      color: 'bg-stone-100 text-stone-800',
    };
    const activeStepIdx = TIMELINE_STEPS.indexOf(selectedOrder.orderStatus);

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EAE4D6] pb-3 dark:border-[#2A352B]">
          <div>
            <button
              type="button"
              onClick={() => setSelectedOrder(null)}
              className="text-xs font-extrabold text-[#166534] hover:underline"
            >
              ← Back to Orders List
            </button>
            <h2 className="font-brand mt-1 text-xl font-black text-[#1C1F1A] dark:text-white">
              {selectedOrder.orderNumber}
            </h2>
          </div>
          <span className={`rounded-full px-3 py-1 text-xs font-bold ${meta.color}`}>
            {meta.label}
          </span>
        </div>

        {/* Status Timeline */}
        {selectedOrder.orderStatus !== 'CANCELLED' ? (
          <div className="rounded-2xl border border-[#EAE4D6] bg-[#FAF8F2] p-4 dark:border-[#2C372D] dark:bg-[#161D17]">
            <div className="mb-3 text-xs font-extrabold text-[#1C1F1A] dark:text-white">
              Order Timeline
            </div>
            <div className="grid grid-cols-5 gap-1 text-center text-[10px] font-bold">
              {TIMELINE_STEPS.map((st, idx) => {
                const done = activeStepIdx >= idx;
                return (
                  <div key={st} className="flex flex-col items-center gap-1">
                    <span
                      className={`flex h-6 w-6 items-center justify-center rounded-full ${
                        done ? 'bg-[#166534] text-white' : 'bg-stone-200 text-stone-500'
                      }`}
                    >
                      {done ? <CheckCircle2 className="h-3.5 w-3.5" /> : idx + 1}
                    </span>
                    <span className={done ? 'text-[#166534]' : 'text-[#9CA3AF]'}>
                      {st.replaceAll('_', ' ')}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        ) : null}

        {/* Items & Address */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-[#EAE4D6] bg-[#FAF8F2] p-4 text-xs dark:border-[#2C372D] dark:bg-[#161D17]">
            <div className="font-extrabold text-[#1C1F1A] dark:text-white">Delivery Address</div>
            <div className="mt-1.5 text-[#4B5563] dark:text-[#9CA3AF]">
              <div className="font-bold text-[#1C1F1A] dark:text-white">
                {selectedOrder.shippingAddress?.fullName} (+91{' '}
                {selectedOrder.shippingAddress?.phone})
              </div>
              <div>
                {selectedOrder.shippingAddress?.villageOrStreet},{' '}
                {selectedOrder.shippingAddress?.district}, {selectedOrder.shippingAddress?.state} -{' '}
                {selectedOrder.shippingAddress?.pincode}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#EAE4D6] bg-[#FAF8F2] p-4 text-xs dark:border-[#2C372D] dark:bg-[#161D17]">
            <div className="font-extrabold text-[#1C1F1A] dark:text-white">Bill &amp; Payment</div>
            <div className="mt-1.5 space-y-1 text-[#4B5563] dark:text-[#9CA3AF]">
              <div className="flex justify-between">
                <span>Items Total</span>
                <span>{formatINR(selectedOrder.pricing?.itemsTotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery</span>
                <span>{formatINR(selectedOrder.pricing?.deliveryCharge)}</span>
              </div>
              <div className="flex justify-between font-extrabold text-[#166534]">
                <span>Total ({selectedOrder.paymentMethod})</span>
                <span>{formatINR(selectedOrder.pricing?.grandTotal)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Items list */}
        <div className="rounded-2xl border border-[#EAE4D6] bg-white p-4 text-xs space-y-1.5 dark:border-[#2C372D] dark:bg-[#161D17]">
          {selectedOrder.items.map((it, idx) => (
            <div key={idx} className="flex justify-between text-[#374151] dark:text-[#E5E7EB]">
              <span>
                {it.name} ({it.variantLabel}) × {it.quantity}
              </span>
              <span className="font-bold">{formatINR(it.unitPrice * it.quantity)}</span>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => downloadInvoice(selectedOrder)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#DFDAD0] bg-white px-4 py-2 text-xs font-bold text-[#374151] hover:border-[#166534]"
          >
            <Download className="h-3.5 w-3.5" /> Download Invoice
          </button>

          <button
            type="button"
            disabled={actionLoading}
            onClick={() => handleReorder(selectedOrder)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#166534] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#14532D]"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Reorder
          </button>

          {['PLACED', 'CONFIRMED'].includes(selectedOrder.orderStatus) ? (
            <button
              type="button"
              disabled={actionLoading}
              onClick={() => handleCancel(selectedOrder._id)}
              className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-4 py-2 text-xs font-bold text-red-700 hover:bg-red-100"
            >
              <XCircle className="h-3.5 w-3.5" /> Cancel Order
            </button>
          ) : null}
        </div>

        {/* Delivered Actions: Return/Refund + Rate & Review */}
        {selectedOrder.orderStatus === 'DELIVERED' ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Rate & Review */}
            <form
              onSubmit={handleReviewSubmit}
              className="rounded-2xl border border-[#EAE4D6] bg-[#FAF8F2] p-4 space-y-2.5 dark:border-[#2C372D] dark:bg-[#161D17]"
            >
              <div className="text-xs font-extrabold text-[#1C1F1A] dark:text-white">
                Rate &amp; Review Order
              </div>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setReviewStars(s)}
                    className="p-0.5"
                  >
                    <Star
                      className={`h-5 w-5 ${
                        s <= reviewStars ? 'fill-[#F59E0B] text-[#F59E0B]' : 'text-stone-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
              <textarea
                rows={2}
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                placeholder="Swaad aur packing kaisi lagi?"
                className="w-full rounded-xl border border-[#E5E3DB] bg-white p-2.5 text-xs text-[#1C1F1A]"
              />
              <button
                type="submit"
                disabled={actionLoading}
                className="rounded-full bg-[#166534] px-4 py-1.5 text-xs font-extrabold text-white"
              >
                {selectedOrder.rating?.stars ? 'Update Review' : 'Submit Review'}
              </button>
            </form>

            {/* Return / Refund */}
            <form
              onSubmit={handleReturnSubmit}
              className="rounded-2xl border border-[#EAE4D6] bg-[#FAF8F2] p-4 space-y-2.5 dark:border-[#2C372D] dark:bg-[#161D17]"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#1C1F1A] dark:text-white">
                  <RotateCcw className="h-3.5 w-3.5 text-[#166534]" /> Return / Refund
                </span>
                {selectedOrder.returnRequest?.status &&
                selectedOrder.returnRequest.status !== 'NONE' ? (
                  <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                    {selectedOrder.returnRequest.status}
                  </span>
                ) : null}
              </div>
              <textarea
                required
                rows={2}
                value={returnReason}
                onChange={(e) => setReturnReason(e.target.value)}
                placeholder="Reason (e.g. Jar damaged or wrong item)"
                className="w-full rounded-xl border border-[#E5E3DB] bg-white p-2.5 text-xs text-[#1C1F1A]"
              />
              <button
                type="submit"
                disabled={actionLoading}
                className="rounded-full border border-[#166534] bg-white px-4 py-1.5 text-xs font-extrabold text-[#166534]"
              >
                Request Return / Refund
              </button>
            </form>
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-brand text-xl font-black text-[#1C1F1A] dark:text-white">
            My Orders
          </h2>
          <p className="mt-0.5 text-xs text-[#6B7280] dark:text-[#9CA3AF]">
            Filter, track timeline, download invoice, reorder or review delivered items.
          </p>
        </div>
        <Link
          to="/orders"
          className="rounded-full border border-[#166534] px-4 py-1.5 text-xs font-bold text-[#166534] hover:bg-[#E8F5E9]"
        >
          Track by Order #
        </Link>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilter(f.id)}
            className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
              filter === f.id
                ? 'bg-[#166534] text-white'
                : 'border border-[#DFDAD0] bg-[#FAF8F2] text-[#374151]'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="py-6 text-sm text-[#6B7280]">Loading orders...</p>
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border border-[#EAE4D6] bg-[#FAF8F2] p-6 text-center dark:border-[#2C372D] dark:bg-[#161D17]">
          <Package className="mx-auto h-8 w-8 text-[#166534]" />
          <p className="mt-2 text-sm font-bold text-[#1C1F1A] dark:text-white">
            No {filter === 'ALL' ? '' : filter.toLowerCase()} orders found
          </p>
          <Link
            to="/products"
            className="mt-4 inline-flex rounded-full bg-[#166534] px-5 py-2 text-xs font-extrabold text-white"
          >
            Browse Products
          </Link>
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
                className="rounded-2xl border border-[#EAE4D6] bg-[#FAF8F2] p-4 transition hover:border-[#166534]/50 dark:border-[#2C372D] dark:bg-[#161D17]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E7E1D3] pb-2.5 dark:border-[#2A352B]">
                  <div>
                    <div className="text-sm font-extrabold text-[#1C1F1A] dark:text-white">
                      {order.orderNumber}
                    </div>
                    <div className="text-xs text-[#6B7280]">
                      {new Date(order.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </div>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-xs font-bold ${meta.color}`}>
                    {meta.label}
                  </span>
                </div>

                <div className="mt-2.5 space-y-1 text-xs text-[#374151] dark:text-[#D1D5DB]">
                  {order.items.map((it, idx) => (
                    <div key={idx} className="flex justify-between">
                      <span>
                        {it.name} ({it.variantLabel}) × {it.quantity}
                      </span>
                      <span className="font-bold">{formatINR(it.unitPrice * it.quantity)}</span>
                    </div>
                  ))}
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#E7E1D3] pt-2.5 dark:border-[#2A352B]">
                  <span className="text-sm font-black text-[#166534]">
                    {formatINR(order.pricing?.grandTotal)} ({order.paymentMethod})
                  </span>
                  <button
                    type="button"
                    onClick={() => openDetail(order)}
                    className="rounded-full bg-[#166534] px-4 py-1.5 text-xs font-extrabold text-white hover:bg-[#14532D]"
                  >
                    View Details &amp; Track →
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

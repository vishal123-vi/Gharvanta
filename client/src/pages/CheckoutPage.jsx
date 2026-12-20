import { Banknote, CheckCircle2, Lock, Smartphone } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { orderApi } from '../api/orderApi';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { formatINR } from '../utils/formatters';

const EMPTY_ADDRESS = {
  fullName: '',
  phone: '',
  alternatePhone: '',
  villageOrStreet: '',
  landmark: '',
  tehsil: '',
  district: '',
  state: 'Uttar Pradesh',
  pincode: '',
};

export function CheckoutPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { items, summary, clearCart } = useCart();

  const [address, setAddress] = useState(EMPTY_ADDRESS);
  const [customerNote, setCustomerNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      const saved = user.savedAddresses?.[0];
      setAddress((prev) => ({
        ...prev,
        fullName: saved?.fullName || prev.fullName || user.name || '',
        phone: saved?.phone || prev.phone || user.phone || '',
        villageOrStreet: saved?.villageOrStreet || prev.villageOrStreet || '',
        landmark: saved?.landmark || prev.landmark || '',
        tehsil: saved?.tehsil || prev.tehsil || '',
        district: saved?.district || prev.district || '',
        state: saved?.state || prev.state || 'Uttar Pradesh',
        pincode: saved?.pincode || prev.pincode || '',
      }));
    }
  }, [user]);

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-14 text-center">
        <p className="font-bold text-[#1C1F1A]">Your cart is empty.</p>
        <Link
          to="/products"
          className="mt-4 inline-flex min-h-[44px] items-center rounded-full bg-[#166534] px-6 text-sm font-bold text-white"
        >
          Shop Homemade Products
        </Link>
      </div>
    );
  }

  const updateField = (key, value) => {
    setAddress((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!/^[6-9]\d{9}$/.test(address.phone.trim())) {
      setError('Please enter a valid 10-digit mobile number');
      return;
    }
    if (!/^\d{6}$/.test(address.pincode.trim())) {
      setError('Please enter a valid 6-digit pincode');
      return;
    }

    setSubmitting(true);
    try {
      const res = await orderApi.createOrder({
        items: items.map((it) => ({
          productId: it.productId,
          variantId: it.variantId,
          quantity: it.quantity,
        })),
        shippingAddress: {
          ...address,
          phone: address.phone.trim(),
          pincode: address.pincode.trim(),
        },
        paymentMethod: 'COD',
        customerNote,
      });

      clearCart();
      navigate(`/order-success/${res.order.orderNumber}`, { state: { order: res.order } });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <h1 className="font-brand text-2xl font-black text-[#1C1F1A]">
        Delivery Address &amp; Cash on Delivery
      </h1>

      {user?.savedAddresses?.length > 0 ? (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {user.savedAddresses.map((saved) => (
            <button
              key={saved._id}
              type="button"
              onClick={() =>
                setAddress({
                  fullName: saved.fullName || '',
                  phone: saved.phone || '',
                  alternatePhone: saved.alternatePhone || '',
                  villageOrStreet: saved.villageOrStreet || '',
                  landmark: saved.landmark || '',
                  tehsil: saved.tehsil || '',
                  district: saved.district || '',
                  state: saved.state || '',
                  pincode: saved.pincode || '',
                })
              }
              className="shrink-0 rounded-xl border border-[#166534]/30 bg-white px-3.5 py-2 text-left text-xs shadow-2xs hover:bg-[#F1F8F3]"
            >
              <div className="font-extrabold text-[#166534]">
                {saved.label}: {saved.fullName}
              </div>
              <div className="text-[#4B5563]">
                {saved.villageOrStreet}, {saved.district} - {saved.pincode}
              </div>
            </button>
          ))}
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <div className="rounded-2xl border border-[#EAE4D6] bg-white p-5 shadow-xs">
            <h2 className="font-bold text-[#1C1F1A]">1. Delivery Details (Gaon / City)</h2>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                required
                value={address.fullName}
                onChange={(e) => updateField('fullName', e.target.value)}
                placeholder="Full Name *"
                className="rounded-xl border border-[#E5E3DB] bg-[#FAF9F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#166534] focus:bg-white"
              />
              <input
                required
                type="tel"
                maxLength={10}
                value={address.phone}
                onChange={(e) => updateField('phone', e.target.value.replace(/\D/g, ''))}
                placeholder="10-digit Mobile Number *"
                className="rounded-xl border border-[#E5E3DB] bg-[#FAF9F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#166534] focus:bg-white"
              />
              <input
                required
                value={address.villageOrStreet}
                onChange={(e) => updateField('villageOrStreet', e.target.value)}
                placeholder="Gaon / Mohalla / Street / House No. *"
                className="sm:col-span-2 rounded-xl border border-[#E5E3DB] bg-[#FAF9F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#166534] focus:bg-white"
              />
              <input
                value={address.landmark}
                onChange={(e) => updateField('landmark', e.target.value)}
                placeholder="Landmark (Mandir, School, Chauraha)"
                className="rounded-xl border border-[#E5E3DB] bg-[#FAF9F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#166534] focus:bg-white"
              />
              <input
                value={address.tehsil}
                onChange={(e) => updateField('tehsil', e.target.value)}
                placeholder="Post / Tehsil / Block"
                className="rounded-xl border border-[#E5E3DB] bg-[#FAF9F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#166534] focus:bg-white"
              />
              <input
                required
                value={address.district}
                onChange={(e) => updateField('district', e.target.value)}
                placeholder="District *"
                className="rounded-xl border border-[#E5E3DB] bg-[#FAF9F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#166534] focus:bg-white"
              />
              <input
                required
                type="tel"
                maxLength={6}
                value={address.pincode}
                onChange={(e) => updateField('pincode', e.target.value.replace(/\D/g, ''))}
                placeholder="6-digit Pincode *"
                className="rounded-xl border border-[#E5E3DB] bg-[#FAF9F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#166534] focus:bg-white"
              />
              <input
                required
                value={address.state}
                onChange={(e) => updateField('state', e.target.value)}
                placeholder="State *"
                className="rounded-xl border border-[#E5E3DB] bg-[#FAF9F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#166534] focus:bg-white"
              />
              <input
                type="tel"
                maxLength={10}
                value={address.alternatePhone}
                onChange={(e) => updateField('alternatePhone', e.target.value.replace(/\D/g, ''))}
                placeholder="Alternate Phone (Optional)"
                className="rounded-xl border border-[#E5E3DB] bg-[#FAF9F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#166534] focus:bg-white"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-[#EAE4D6] bg-white p-5 shadow-xs space-y-2.5">
            <h2 className="font-bold text-[#1C1F1A]">2. Payment Method</h2>
            <div className="flex items-center justify-between rounded-xl border-2 border-[#166534] bg-[#F0FDF4] p-3.5">
              <div className="flex items-center gap-3">
                <Banknote className="h-5 w-5 text-[#166534]" />
                <div>
                  <div className="text-sm font-extrabold text-[#1C1F1A]">
                    Cash on Delivery (COD)
                  </div>
                  <div className="text-xs text-[#4B5563]">Pay cash when order arrives</div>
                </div>
              </div>
              <CheckCircle2 className="h-5 w-5 text-[#166534]" />
            </div>

            <div className="flex items-center justify-between rounded-xl border border-[#E5E3DB] bg-[#F9FAFB] p-3.5 opacity-65">
              <div className="flex items-center gap-3">
                <Smartphone className="h-5 w-5 text-[#6B7280]" />
                <div>
                  <div className="text-sm font-bold text-[#374151]">UPI Payment</div>
                  <div className="text-xs text-[#6B7280]">Coming in Phase 2</div>
                </div>
              </div>
              <Lock className="h-4 w-4 text-[#9CA3AF]" />
            </div>

            <input
              value={customerNote}
              onChange={(e) => setCustomerNote(e.target.value)}
              placeholder="Delivery note (Optional)"
              className="w-full rounded-xl border border-[#E5E3DB] bg-[#FAF9F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#166534]"
            />
          </div>
        </div>

        <div className="h-fit rounded-2xl border border-[#EAE4D6] bg-white p-5 shadow-xs">
          <h2 className="font-brand text-lg font-black text-[#1C1F1A]">Order Summary</h2>
          <div className="mt-3 space-y-2 border-b border-[#F1EDE3] pb-3 text-xs">
            {items.map((it) => (
              <div key={`${it.productId}-${it.variantId}`} className="flex justify-between gap-2">
                <span className="text-[#4B5563]">
                  {it.name} ({it.variantLabel}) × {it.quantity}
                </span>
                <span className="font-bold text-[#1C1F1A]">
                  {formatINR(it.price * it.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-3 space-y-1.5 text-sm">
            <div className="flex justify-between text-[#4B5563]">
              <span>Items Total</span>
              <span>{formatINR(summary.itemsTotal)}</span>
            </div>
            <div className="flex justify-between text-[#4B5563]">
              <span>Delivery</span>
              <span>{summary.deliveryCharge === 0 ? 'FREE' : formatINR(summary.deliveryCharge)}</span>
            </div>
            <div className="flex justify-between pt-2 text-base font-black text-[#1C1F1A]">
              <span>COD Payable</span>
              <span>{formatINR(summary.grandTotal)}</span>
            </div>
          </div>

          {error ? (
            <div className="mt-3 rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-700">
              {error}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={submitting}
            className="mt-4 min-h-[48px] w-full rounded-full bg-[#166534] px-4 text-sm font-extrabold text-white shadow hover:bg-[#14532D] disabled:opacity-60"
          >
            {submitting
              ? 'Booking Order...'
              : `Confirm Order (${formatINR(summary.grandTotal)})`}
          </button>
        </div>
      </form>
    </div>
  );
}

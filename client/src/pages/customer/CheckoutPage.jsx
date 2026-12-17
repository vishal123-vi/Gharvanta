import { Banknote, CheckCircle2, Lock, MapPin, Smartphone } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authApi } from '../../api/authApi';
import { orderApi } from '../../api/orderApi';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { formatINR } from '../../utils/formatters';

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
  const { user, refreshUser } = useAuth();
  const { items, summary, clearCart } = useCart();

  const [address, setAddress] = useState(EMPTY_ADDRESS);
  const [saveAddress, setSaveAddress] = useState(true);
  const [customerNote, setCustomerNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      const firstSaved = user.savedAddresses?.[0];
      if (firstSaved) {
        setAddress({
          fullName: firstSaved.fullName || user.name || '',
          phone: firstSaved.phone || user.phone || '',
          alternatePhone: firstSaved.alternatePhone || '',
          villageOrStreet: firstSaved.villageOrStreet || '',
          landmark: firstSaved.landmark || '',
          tehsil: firstSaved.tehsil || '',
          district: firstSaved.district || '',
          state: firstSaved.state || 'Uttar Pradesh',
          pincode: firstSaved.pincode || '',
        });
      } else {
        setAddress((prev) => ({
          ...prev,
          fullName: prev.fullName || user.name || '',
          phone: prev.phone || user.phone || '',
        }));
      }
    }
  }, [user]);

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12 text-center">
        <p className="font-bold text-stone-800">Checkout ke liye Cart me item hona zaroori hai.</p>
        <Link
          to="/products"
          className="mt-4 inline-flex min-h-[44px] items-center rounded-xl bg-amber-600 px-5 text-sm font-bold text-white"
        >
          Samaan Chunein
        </Link>
      </div>
    );
  }

  const updateField = (key, value) => {
    setAddress((prev) => ({ ...prev, [key]: value }));
  };

  const applySavedAddress = (saved) => {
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
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!/^[6-9]\d{9}$/.test(address.phone.trim())) {
      setError('Kripya sahi 10-ank ka mobile number daalein');
      return;
    }
    if (!/^\d{6}$/.test(address.pincode.trim())) {
      setError('Kripya sahi 6-ank ka Pincode daalein');
      return;
    }

    setSubmitting(true);
    try {
      if (user && saveAddress && (!user.savedAddresses || user.savedAddresses.length === 0)) {
        authApi.addAddress({ ...address, label: 'Home' }).then(refreshUser).catch(() => {});
      }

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
    <div className="mx-auto max-w-4xl px-3 py-4 sm:px-6 sm:py-6">
      <h1 className="text-xl font-extrabold text-stone-900 sm:text-2xl">
        Delivery Pata & Cash on Delivery
      </h1>

      {user?.savedAddresses?.length > 0 && (
        <div className="mt-3">
          <p className="text-xs font-bold text-stone-600 mb-2">Saved Address Chunein:</p>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {user.savedAddresses.map((saved) => (
              <button
                key={saved._id}
                type="button"
                onClick={() => applySavedAddress(saved)}
                className="shrink-0 rounded-xl border border-amber-300 bg-white px-3 py-2 text-left text-xs shadow-sm hover:bg-amber-50"
              >
                <div className="font-bold text-amber-900">
                  <MapPin className="inline h-3.5 w-3.5 mr-1" />
                  {saved.fullName}
                </div>
                <div className="text-stone-600">
                  {saved.villageOrStreet}, {saved.district} ({saved.pincode})
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {/* Rural Address Card */}
          <div className="rounded-2xl border border-amber-200 bg-white p-4 shadow-sm sm:p-5">
            <h2 className="text-base font-extrabold text-stone-900">
              1. Delivery Pata (Gaon / Mohalla)
            </h2>

            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Poora Naam *
                </label>
                <input
                  required
                  type="text"
                  value={address.fullName}
                  onChange={(e) => updateField('fullName', e.target.value)}
                  placeholder="Jaise: Ramesh Kumar"
                  className="w-full rounded-xl border border-amber-200 px-3.5 py-2.5 text-sm outline-none focus:border-amber-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Mobile Number *
                </label>
                <input
                  required
                  type="tel"
                  maxLength={10}
                  value={address.phone}
                  onChange={(e) => updateField('phone', e.target.value.replace(/\D/g, ''))}
                  placeholder="10-digit mobile"
                  className="w-full rounded-xl border border-amber-200 px-3.5 py-2.5 text-sm outline-none focus:border-amber-600"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Gaon / Mohalla / Ghar Number *
                </label>
                <input
                  required
                  type="text"
                  value={address.villageOrStreet}
                  onChange={(e) => updateField('villageOrStreet', e.target.value)}
                  placeholder="Jaise: Gram Rampur, Ward No. 4"
                  className="w-full rounded-xl border border-amber-200 px-3.5 py-2.5 text-sm outline-none focus:border-amber-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Landmark (Paas ki jagah)
                </label>
                <input
                  type="text"
                  value={address.landmark}
                  onChange={(e) => updateField('landmark', e.target.value)}
                  placeholder="Mandir, School ya Chauraha ke paas"
                  className="w-full rounded-xl border border-amber-200 px-3.5 py-2.5 text-sm outline-none focus:border-amber-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Post / Tehsil / Block
                </label>
                <input
                  type="text"
                  value={address.tehsil}
                  onChange={(e) => updateField('tehsil', e.target.value)}
                  placeholder="Post office ya Tehsil"
                  className="w-full rounded-xl border border-amber-200 px-3.5 py-2.5 text-sm outline-none focus:border-amber-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  District (Jila) *
                </label>
                <input
                  required
                  type="text"
                  value={address.district}
                  onChange={(e) => updateField('district', e.target.value)}
                  placeholder="Jaise: Varanasi"
                  className="w-full rounded-xl border border-amber-200 px-3.5 py-2.5 text-sm outline-none focus:border-amber-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Pincode *
                </label>
                <input
                  required
                  type="tel"
                  maxLength={6}
                  value={address.pincode}
                  onChange={(e) => updateField('pincode', e.target.value.replace(/\D/g, ''))}
                  placeholder="6-digit Pincode"
                  className="w-full rounded-xl border border-amber-200 px-3.5 py-2.5 text-sm outline-none focus:border-amber-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  State (Rajya) *
                </label>
                <input
                  required
                  type="text"
                  value={address.state}
                  onChange={(e) => updateField('state', e.target.value)}
                  className="w-full rounded-xl border border-amber-200 px-3.5 py-2.5 text-sm outline-none focus:border-amber-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Doosra Phone (Optional)
                </label>
                <input
                  type="tel"
                  maxLength={10}
                  value={address.alternatePhone}
                  onChange={(e) =>
                    updateField('alternatePhone', e.target.value.replace(/\D/g, ''))
                  }
                  placeholder="Ghar ke kisi aur member ka no."
                  className="w-full rounded-xl border border-amber-200 px-3.5 py-2.5 text-sm outline-none focus:border-amber-600"
                />
              </div>
            </div>

            {user && (
              <label className="mt-3 flex items-center gap-2 text-xs font-medium text-stone-700">
                <input
                  type="checkbox"
                  checked={saveAddress}
                  onChange={(e) => setSaveAddress(e.target.checked)}
                  className="h-4 w-4 accent-amber-600"
                />
                Agli baar ke liye ye pata save rakhein
              </label>
            )}
          </div>

          {/* Payment Method Card */}
          <div className="rounded-2xl border border-amber-200 bg-white p-4 shadow-sm sm:p-5">
            <h2 className="text-base font-extrabold text-stone-900">2. Payment Ka Tarika</h2>

            <div className="mt-3 space-y-2.5">
              <div className="flex items-center justify-between rounded-xl border-2 border-amber-600 bg-amber-50/70 p-3.5">
                <div className="flex items-center gap-3">
                  <Banknote className="h-6 w-6 text-amber-700" />
                  <div>
                    <div className="text-sm font-extrabold text-stone-900">
                      Cash on Delivery (COD)
                    </div>
                    <div className="text-xs text-stone-600">
                      Samaan ghar par milne ke baad cash dein
                    </div>
                  </div>
                </div>
                <CheckCircle2 className="h-5 w-5 text-amber-700" />
              </div>

              <div className="flex items-center justify-between rounded-xl border border-stone-200 bg-stone-50 p-3.5 opacity-65">
                <div className="flex items-center gap-3">
                  <Smartphone className="h-6 w-6 text-stone-500" />
                  <div>
                    <div className="text-sm font-bold text-stone-700">
                      UPI (PhonePe / GPay / Paytm)
                    </div>
                    <div className="text-xs text-stone-500">Jald shuru hoga (Phase 2)</div>
                  </div>
                </div>
                <Lock className="h-4 w-4 text-stone-400" />
              </div>
            </div>

            <div className="mt-3">
              <label className="block text-xs font-bold text-stone-700 mb-1">
                Koi Khaas Sandesh (Optional)
              </label>
              <input
                type="text"
                value={customerNote}
                onChange={(e) => setCustomerNote(e.target.value)}
                placeholder="Jaise: Shaam 4 baje ke baad delivery karein"
                className="w-full rounded-xl border border-amber-200 px-3.5 py-2 text-sm outline-none focus:border-amber-600"
              />
            </div>
          </div>
        </div>

        {/* Summary & Confirm */}
        <div className="h-fit rounded-2xl border border-amber-200 bg-white p-4 shadow-sm">
          <h2 className="text-base font-extrabold text-stone-900">Order Summary</h2>
          <div className="mt-3 max-h-48 space-y-2 overflow-y-auto border-b border-amber-100 pb-3 text-xs">
            {items.map((it) => (
              <div key={`${it.productId}-${it.variantId}`} className="flex justify-between gap-2">
                <span className="text-stone-700">
                  {it.name} ({it.variantLabel}) × {it.quantity}
                </span>
                <span className="font-bold text-stone-900">
                  {formatINR(it.price * it.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-3 space-y-1.5 text-sm">
            <div className="flex justify-between text-stone-600">
              <span>Samaan Total</span>
              <span>{formatINR(summary.itemsTotal)}</span>
            </div>
            <div className="flex justify-between text-stone-600">
              <span>Delivery</span>
              <span>{summary.deliveryCharge === 0 ? 'FREE' : formatINR(summary.deliveryCharge)}</span>
            </div>
            <div className="flex justify-between pt-2 text-base font-extrabold text-stone-900">
              <span>COD Payable</span>
              <span>{formatINR(summary.grandTotal)}</span>
            </div>
          </div>

          {error && (
            <div className="mt-3 rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="mt-4 min-h-[50px] w-full rounded-xl bg-amber-600 px-4 text-sm font-extrabold text-white shadow hover:bg-amber-700 disabled:opacity-60"
          >
            {submitting ? 'Order Book Ho Raha Hai...' : `Order Confirm Karein (${formatINR(summary.grandTotal)})`}
          </button>
        </div>
      </form>
    </div>
  );
}

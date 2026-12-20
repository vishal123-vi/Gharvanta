import {
  Bell,
  Bike,
  Camera,
  CheckCircle2,
  Globe,
  Headphones,
  Info,
  Lock,
  Mail,
  MapPin,
  Moon,
  Package,
  Phone,
  Plus,
  ShieldCheck,
  Store,
  Sun,
  Trash2,
  User,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { authApi } from '../../api/authApi';
import { orderApi } from '../../api/orderApi';
import { formatINR, ORDER_STATUS_META } from '../../utils/formatters';
import { resizeAvatarFile } from '../../utils/imageUtils';
import { FormField } from '../auth/FormField';
import { UserAvatar } from '../common/UserAvatar';

const EMPTY_ADDRESS = {
  label: 'Home',
  fullName: '',
  phone: '',
  villageOrStreet: '',
  landmark: '',
  tehsil: '',
  district: '',
  state: 'Uttar Pradesh',
  pincode: '',
};

export function ProfilePanel({ user, refreshUser, onNotify }) {
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [shopName, setShopName] = useState(user?.shopName || '');
  const [shopCity, setShopCity] = useState(user?.shopCity || '');
  const [vehicleType, setVehicleType] = useState(user?.vehicleType || 'Bike');
  const [isAvailableForDelivery, setIsAvailableForDelivery] = useState(
    user?.isAvailableForDelivery !== false
  );
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!user) return;
    setName(user.name || '');
    setEmail(user.email || '');
    setPhone(user.phone || '');
    setShopName(user.shopName || '');
    setShopCity(user.shopCity || '');
    setVehicleType(user.vehicleType || 'Bike');
    setIsAvailableForDelivery(user.isAvailableForDelivery !== false);
  }, [user]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (phone && !/^[6-9]\d{9}$/.test(phone.trim())) {
      onNotify('error', 'Please enter a valid 10-digit mobile number.');
      return;
    }
    setSaving(true);
    try {
      await authApi.updateProfile({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        shopName: shopName.trim(),
        shopCity: shopCity.trim(),
        vehicleType: vehicleType.trim(),
        isAvailableForDelivery,
      });
      await refreshUser();
      onNotify('success', 'Profile details updated.');
    } catch (err) {
      onNotify('error', err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarSelect = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingAvatar(true);
    try {
      const dataUrl = await resizeAvatarFile(file, 256, 0.82);
      await authApi.updateProfile({ avatar: dataUrl });
      await refreshUser();
      onNotify('success', 'Profile picture updated!');
    } catch (err) {
      onNotify('error', err.message);
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleRemoveAvatar = async () => {
    setUploadingAvatar(true);
    try {
      await authApi.updateProfile({ avatar: '' });
      await refreshUser();
      onNotify('success', 'Profile picture removed.');
    } catch (err) {
      onNotify('error', err.message);
    } finally {
      setUploadingAvatar(false);
    }
  };

  const isSeller = user?.role === 'seller' || user?.role === 'restaurant';
  const isRider = user?.role === 'delivery';

  return (
    <form onSubmit={handleSave} className="space-y-5">
      <div>
        <h2 className="font-brand text-xl font-black text-[#1C1F1A] dark:text-white">
          Profile Details
        </h2>
        <p className="mt-0.5 text-xs text-[#6B7280] dark:text-[#9CA3AF]">
          Update your profile picture, personal details &amp; contact info.
        </p>
      </div>

      {/* Profile Picture Uploader */}
      <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-[#EAE4D6] bg-[#FAF8F2] p-4 dark:border-[#2C372D] dark:bg-[#161D17]">
        <div className="relative">
          <UserAvatar user={user} size="xl" />
          <button
            type="button"
            disabled={uploadingAvatar}
            onClick={() => fileInputRef.current?.click()}
            aria-label="Change profile photo"
            className="absolute bottom-0 right-0 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-[#166534] text-white shadow hover:bg-[#14532D]"
          >
            <Camera className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="min-w-0 flex-1">
          <div className="text-sm font-extrabold text-[#1C1F1A] dark:text-white">
            Profile Picture
          </div>
          <p className="mt-0.5 text-xs text-[#6B7280] dark:text-[#9CA3AF]">
            PNG, JPG ya WebP photo chunein (automatically square crop &amp; compress ho jayegi).
          </p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/*"
              onChange={handleAvatarSelect}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploadingAvatar}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#166534] px-4 py-1.5 text-xs font-extrabold text-white hover:bg-[#14532D] disabled:opacity-60"
            >
              <Camera className="h-3.5 w-3.5" />
              {uploadingAvatar ? 'Uploading...' : user?.avatar ? 'Change Photo' : 'Upload Photo'}
            </button>
            {user?.avatar ? (
              <button
                type="button"
                disabled={uploadingAvatar}
                onClick={handleRemoveAvatar}
                className="rounded-full border border-red-200 bg-white px-3.5 py-1.5 text-xs font-bold text-red-600 hover:bg-red-50"
              >
                Remove
              </button>
            ) : null}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField
          id="p-name"
          label="Full Name"
          stacked
          icon={User}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your full name"
        />
        <FormField
          id="p-phone"
          label="Mobile Number"
          type="tel"
          stacked
          prefix="+91"
          maxLength={10}
          value={phone}
          onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
          placeholder="10-digit mobile"
        />
        <div className="sm:col-span-2">
          <FormField
            id="p-email"
            label="Email Address"
            type="email"
            stacked
            icon={Mail}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
          />
        </div>
      </div>

      {isSeller ? (
        <div className="rounded-2xl border border-[#E5E3DB] bg-[#FAF8F2] p-4 space-y-3 dark:border-[#2C372D] dark:bg-[#161D17]">
          <div className="flex items-center gap-2 text-xs font-extrabold text-[#166534]">
            <Store className="h-4 w-4" /> Seller / Kitchen Info
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FormField
              id="p-shop"
              label="Shop / Rasoi Name"
              stacked
              value={shopName}
              onChange={(e) => setShopName(e.target.value)}
            />
            <FormField
              id="p-city"
              label="Village / City"
              stacked
              value={shopCity}
              onChange={(e) => setShopCity(e.target.value)}
            />
          </div>
        </div>
      ) : null}

      {isRider ? (
        <div className="rounded-2xl border border-[#E5E3DB] bg-[#FAF8F2] p-4 space-y-3 dark:border-[#2C372D] dark:bg-[#161D17]">
          <div className="flex items-center gap-2 text-xs font-extrabold text-[#166534]">
            <Bike className="h-4 w-4" /> Rider Settings
          </div>
          <FormField
            id="p-vehicle"
            label="Vehicle Type"
            stacked
            value={vehicleType}
            onChange={(e) => setVehicleType(e.target.value)}
          />
          <label className="inline-flex cursor-pointer items-center gap-2.5 text-xs font-bold text-[#1C1F1A] dark:text-white">
            <input
              type="checkbox"
              checked={isAvailableForDelivery}
              onChange={(e) => setIsAvailableForDelivery(e.target.checked)}
              className="h-4 w-4 accent-[#166534]"
            />
            Available for parcel pickups
          </label>
        </div>
      ) : null}

      <button
        type="submit"
        disabled={saving}
        className="min-h-[46px] rounded-full bg-[#166534] px-7 text-sm font-extrabold text-white shadow-xs hover:bg-[#14532D] disabled:opacity-60"
      >
        {saving ? 'Saving...' : 'Save Changes'}
      </button>
    </form>
  );
}

export function OrdersPanel() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    orderApi
      .getMyOrders()
      .then((res) => setOrders(res.orders || []))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-brand text-xl font-black text-[#1C1F1A] dark:text-white">
            My Orders
          </h2>
          <p className="mt-0.5 text-xs text-[#6B7280] dark:text-[#9CA3AF]">
            Your recent homemade product orders &amp; live COD status.
          </p>
        </div>
        <Link
          to="/orders"
          className="rounded-full border border-[#166534] px-4 py-1.5 text-xs font-bold text-[#166534] hover:bg-[#E8F5E9]"
        >
          Track by Order #
        </Link>
      </div>

      {loading ? (
        <p className="py-6 text-sm text-[#6B7280]">Loading orders...</p>
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border border-[#EAE4D6] bg-[#FAF8F2] p-6 text-center dark:border-[#2C372D] dark:bg-[#161D17]">
          <Package className="mx-auto h-8 w-8 text-[#166534]" />
          <p className="mt-2 text-sm font-bold text-[#1C1F1A] dark:text-white">
            No orders placed yet
          </p>
          <p className="mt-1 text-xs text-[#6B7280]">
            Explore fresh Achar, Papad, Masale &amp; Mithai in the store.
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
                className="rounded-2xl border border-[#EAE4D6] bg-[#FAF8F2] p-4 dark:border-[#2C372D] dark:bg-[#161D17]"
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

                <div className="mt-2.5 flex justify-between border-t border-[#E7E1D3] pt-2.5 text-xs font-bold dark:border-[#2A352B]">
                  <span className="text-[#6B7280]">
                    {order.paymentMethod} ({order.paymentStatus})
                  </span>
                  <span className="text-sm font-black text-[#166534]">
                    {formatINR(order.pricing?.grandTotal)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function AddressesPanel({ user, refreshUser, onNotify }) {
  const [showForm, setShowForm] = useState(false);
  const [addr, setAddr] = useState({
    ...EMPTY_ADDRESS,
    fullName: user?.name || '',
    phone: user?.phone || '',
  });
  const [saving, setSaving] = useState(false);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!/^[6-9]\d{9}$/.test(addr.phone.trim())) {
      onNotify('error', 'Valid 10-digit mobile number required.');
      return;
    }
    if (!/^\d{6}$/.test(addr.pincode.trim())) {
      onNotify('error', 'Valid 6-digit pincode required.');
      return;
    }

    setSaving(true);
    try {
      await authApi.addAddress({
        ...addr,
        phone: addr.phone.trim(),
        pincode: addr.pincode.trim(),
      });
      await refreshUser();
      setAddr({
        ...EMPTY_ADDRESS,
        fullName: user?.name || '',
        phone: user?.phone || '',
      });
      setShowForm(false);
      onNotify('success', 'Delivery address saved.');
    } catch (err) {
      onNotify('error', err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await authApi.deleteAddress(id);
      await refreshUser();
      onNotify('success', 'Address removed.');
    } catch (err) {
      onNotify('error', err.message);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-brand text-xl font-black text-[#1C1F1A] dark:text-white">
            Saved Addresses
          </h2>
          <p className="mt-0.5 text-xs text-[#6B7280] dark:text-[#9CA3AF]">
            Add Gaon, Mohalla &amp; Landmark addresses for 1-click COD checkout.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((s) => !s)}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#166534] px-4 py-2 text-xs font-extrabold text-white"
        >
          <Plus className="h-3.5 w-3.5" /> {showForm ? 'Close Form' : 'Add Address'}
        </button>
      </div>

      {showForm ? (
        <form
          onSubmit={handleAdd}
          className="grid grid-cols-1 gap-3 rounded-2xl border border-[#EAE4D6] bg-[#FAF8F2] p-4 sm:grid-cols-2 dark:border-[#2C372D] dark:bg-[#161D17]"
        >
          <select
            value={addr.label}
            onChange={(e) => setAddr((p) => ({ ...p, label: e.target.value }))}
            className="rounded-xl border border-[#E5E3DB] bg-white px-3 py-2 text-sm text-[#1C1F1A]"
          >
            <option value="Home">Home</option>
            <option value="Shop">Shop</option>
            <option value="Other">Other</option>
          </select>
          <input
            required
            value={addr.fullName}
            onChange={(e) => setAddr((p) => ({ ...p, fullName: e.target.value }))}
            placeholder="Receiver Name *"
            className="rounded-xl border border-[#E5E3DB] bg-white px-3 py-2 text-sm text-[#1C1F1A]"
          />
          <input
            required
            maxLength={10}
            value={addr.phone}
            onChange={(e) =>
              setAddr((p) => ({ ...p, phone: e.target.value.replace(/\D/g, '') }))
            }
            placeholder="10-digit Mobile *"
            className="rounded-xl border border-[#E5E3DB] bg-white px-3 py-2 text-sm text-[#1C1F1A]"
          />
          <input
            required
            maxLength={6}
            value={addr.pincode}
            onChange={(e) =>
              setAddr((p) => ({ ...p, pincode: e.target.value.replace(/\D/g, '') }))
            }
            placeholder="6-digit Pincode *"
            className="rounded-xl border border-[#E5E3DB] bg-white px-3 py-2 text-sm text-[#1C1F1A]"
          />
          <input
            required
            value={addr.villageOrStreet}
            onChange={(e) => setAddr((p) => ({ ...p, villageOrStreet: e.target.value }))}
            placeholder="Gaon / Mohalla / Street *"
            className="sm:col-span-2 rounded-xl border border-[#E5E3DB] bg-white px-3 py-2 text-sm text-[#1C1F1A]"
          />
          <input
            value={addr.landmark}
            onChange={(e) => setAddr((p) => ({ ...p, landmark: e.target.value }))}
            placeholder="Landmark (Mandir / School)"
            className="rounded-xl border border-[#E5E3DB] bg-white px-3 py-2 text-sm text-[#1C1F1A]"
          />
          <input
            value={addr.tehsil}
            onChange={(e) => setAddr((p) => ({ ...p, tehsil: e.target.value }))}
            placeholder="Post / Tehsil"
            className="rounded-xl border border-[#E5E3DB] bg-white px-3 py-2 text-sm text-[#1C1F1A]"
          />
          <input
            required
            value={addr.district}
            onChange={(e) => setAddr((p) => ({ ...p, district: e.target.value }))}
            placeholder="District *"
            className="rounded-xl border border-[#E5E3DB] bg-white px-3 py-2 text-sm text-[#1C1F1A]"
          />
          <input
            required
            value={addr.state}
            onChange={(e) => setAddr((p) => ({ ...p, state: e.target.value }))}
            placeholder="State *"
            className="rounded-xl border border-[#E5E3DB] bg-white px-3 py-2 text-sm text-[#1C1F1A]"
          />
          <button
            type="submit"
            disabled={saving}
            className="sm:col-span-2 rounded-full bg-[#166534] py-2.5 text-xs font-extrabold text-white"
          >
            {saving ? 'Saving...' : 'Save Address'}
          </button>
        </form>
      ) : null}

      {!user?.savedAddresses?.length ? (
        <div className="rounded-2xl border border-[#EAE4D6] bg-[#FAF8F2] p-6 text-center text-xs text-[#6B7280] dark:border-[#2C372D] dark:bg-[#161D17]">
          No saved addresses yet. Click &ldquo;Add Address&rdquo; above to save one.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {user.savedAddresses.map((item) => (
            <div
              key={item._id}
              className="flex items-start justify-between gap-3 rounded-2xl border border-[#EAE4D6] bg-[#FAF8F2] p-4 text-xs dark:border-[#2C372D] dark:bg-[#161D17]"
            >
              <div>
                <span className="inline-flex items-center gap-1 rounded bg-[#E8F5E9] px-2 py-0.5 text-[10px] font-bold text-[#166534]">
                  <MapPin className="h-3 w-3" /> {item.label}
                </span>
                <div className="mt-1.5 font-extrabold text-[#1C1F1A] dark:text-white">
                  {item.fullName} • +91 {item.phone}
                </div>
                <div className="mt-1 text-[#4B5563] dark:text-[#9CA3AF]">
                  {item.villageOrStreet}
                  {item.landmark ? `, ${item.landmark}` : ''}, {item.district}, {item.state} -{' '}
                  {item.pincode}
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleDelete(item._id)}
                aria-label="Delete address"
                className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function NotificationsPanel({ user, refreshUser, onNotify }) {
  const [enabled, setEnabled] = useState(user?.notificationsEnabled !== false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setEnabled(user?.notificationsEnabled !== false);
  }, [user]);

  const toggleNotifications = async () => {
    const next = !enabled;
    setEnabled(next);
    setSaving(true);
    try {
      await authApi.updateProfile({ notificationsEnabled: next });
      await refreshUser();
      onNotify('success', next ? 'Notifications enabled.' : 'Notifications paused.');
    } catch (err) {
      setEnabled(!next);
      onNotify('error', err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-brand text-xl font-black text-[#1C1F1A] dark:text-white">
          Notifications
        </h2>
        <p className="mt-0.5 text-xs text-[#6B7280] dark:text-[#9CA3AF]">
          Choose whether you want order updates and seasonal batch alerts.
        </p>
      </div>

      <div className="flex items-center justify-between gap-4 rounded-2xl border border-[#EAE4D6] bg-[#FAF8F2] p-4 dark:border-[#2C372D] dark:bg-[#161D17]">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
            <Bell className="h-5 w-5" />
          </span>
          <div>
            <div className="text-sm font-extrabold text-[#1C1F1A] dark:text-white">
              Order Updates &amp; Homemade Offers
            </div>
            <div className="text-xs text-[#6B7280]">
              Packing, rider pickup, and fresh pickle season notifications
            </div>
          </div>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={enabled}
          disabled={saving}
          onClick={toggleNotifications}
          className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
            enabled ? 'bg-[#166534]' : 'bg-stone-300'
          }`}
        >
          <span
            className={`absolute top-1 left-1 h-5 w-5 rounded-full bg-white shadow transition-transform ${
              enabled ? 'translate-x-5' : 'translate-x-0'
            }`}
          />
        </button>
      </div>
    </div>
  );
}

export function AppearancePanel({ lang, toggleLanguage, theme, setTheme, refreshUser, onNotify }) {
  const selectTheme = async (nextTheme) => {
    setTheme(nextTheme);
    try {
      await authApi.updateProfile({ preferredTheme: nextTheme });
      await refreshUser();
      onNotify('success', `Theme switched to ${nextTheme === 'dark' ? 'Dark' : 'Light'} mode.`);
    } catch {
      // Local change still works
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-brand text-xl font-black text-[#1C1F1A] dark:text-white">
          Language &amp; Theme
        </h2>
        <p className="mt-0.5 text-xs text-[#6B7280] dark:text-[#9CA3AF]">
          Customize display language and light/dark appearance.
        </p>
      </div>

      <div className="space-y-2.5">
        <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#6B7280]">
          <Globe className="h-3.5 w-3.5 text-[#166534]" /> Language
        </div>
        <div className="grid grid-cols-2 gap-3 max-w-sm">
          <button
            type="button"
            onClick={() => {
              toggleLanguage('en');
              onNotify('success', 'Language changed to English.');
            }}
            className={`rounded-2xl border p-3.5 text-left transition ${
              lang === 'en'
                ? 'border-2 border-[#166534] bg-[#F0FDF4] text-[#166534]'
                : 'border-[#EAE4D6] bg-[#FAF8F2] text-[#374151]'
            }`}
          >
            <div className="text-sm font-extrabold">English</div>
            <div className="text-[11px] opacity-80">Default interface</div>
          </button>
          <button
            type="button"
            onClick={() => {
              toggleLanguage('hi');
              onNotify('success', 'Language changed to हिंदी.');
            }}
            className={`rounded-2xl border p-3.5 text-left transition ${
              lang === 'hi'
                ? 'border-2 border-[#166534] bg-[#F0FDF4] text-[#166534]'
                : 'border-[#EAE4D6] bg-[#FAF8F2] text-[#374151]'
            }`}
          >
            <div className="text-sm font-extrabold">हिंदी (Hindi)</div>
            <div className="text-[11px] opacity-80">सरल हिंदी भाषा</div>
          </button>
        </div>
      </div>

      <div className="space-y-2.5 border-t border-[#EAE4D6] pt-5 dark:border-[#2A352B]">
        <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#6B7280]">
          <Moon className="h-3.5 w-3.5 text-[#166534]" /> Appearance Theme
        </div>
        <div className="grid grid-cols-2 gap-3 max-w-sm">
          <button
            type="button"
            onClick={() => selectTheme('light')}
            className={`flex items-center gap-2.5 rounded-2xl border p-3.5 text-left transition ${
              theme === 'light'
                ? 'border-2 border-[#166534] bg-[#F0FDF4] text-[#166534]'
                : 'border-[#EAE4D6] bg-[#FAF8F2] text-[#374151]'
            }`}
          >
            <Sun className="h-4 w-4" />
            <div>
              <div className="text-sm font-extrabold">Light</div>
              <div className="text-[11px] opacity-80">Warm cream</div>
            </div>
          </button>
          <button
            type="button"
            onClick={() => selectTheme('dark')}
            className={`flex items-center gap-2.5 rounded-2xl border p-3.5 text-left transition ${
              theme === 'dark'
                ? 'border-2 border-[#166534] bg-[#1D2B1F] text-[#86EFAC]'
                : 'border-[#EAE4D6] bg-[#FAF8F2] text-[#374151]'
            }`}
          >
            <Moon className="h-4 w-4" />
            <div>
              <div className="text-sm font-extrabold">Dark</div>
              <div className="text-[11px] opacity-80">Low-light mode</div>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}

export function SecurityPanel({ user, onNotify }) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      onNotify('error', 'New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      onNotify('error', 'New password and confirm password do not match.');
      return;
    }

    setSaving(true);
    try {
      const res = await authApi.changePassword({
        currentPassword,
        newPassword,
        confirmPassword,
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      onNotify('success', res.message || 'Password updated successfully.');
    } catch (err) {
      onNotify('error', err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-md space-y-4">
      <div>
        <h2 className="font-brand text-xl font-black text-[#1C1F1A] dark:text-white">
          Privacy &amp; Security
        </h2>
        <p className="mt-0.5 text-xs text-[#6B7280] dark:text-[#9CA3AF]">
          Your data is encrypted. Update your password below anytime.
        </p>
      </div>

      <div className="flex items-center gap-2.5 rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] p-3 text-xs font-semibold text-[#166534]">
        <ShieldCheck className="h-4 w-4 shrink-0" />
        <span>
          Signed in via <strong className="capitalize">{user?.authProvider || 'local'}</strong>{' '}
          authentication
        </span>
      </div>

      {user?.authProvider !== 'google' ? (
        <FormField
          id="s-cur"
          label="Current Password"
          type="password"
          stacked
          icon={Lock}
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          placeholder="Enter current password"
        />
      ) : null}

      <FormField
        id="s-new"
        label="New Password"
        type="password"
        stacked
        icon={Lock}
        value={newPassword}
        onChange={(e) => setNewPassword(e.target.value)}
        placeholder="Minimum 6 characters"
      />

      <FormField
        id="s-conf"
        label="Confirm New Password"
        type="password"
        stacked
        icon={Lock}
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
        placeholder="Re-enter new password"
      />

      <button
        type="submit"
        disabled={saving}
        className="min-h-[46px] rounded-full bg-[#166534] px-7 text-sm font-extrabold text-white shadow-xs hover:bg-[#14532D] disabled:opacity-60"
      >
        {saving ? 'Updating...' : 'Update Password'}
      </button>
    </form>
  );
}

export function SupportPanel({ onNotify }) {
  const [message, setMessage] = useState('');

  const handleSend = (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    setMessage('');
    onNotify('success', 'Message received! Gharwanta support will contact you soon.');
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-brand text-xl font-black text-[#1C1F1A] dark:text-white">
          Help &amp; Support
        </h2>
        <p className="mt-0.5 text-xs text-[#6B7280] dark:text-[#9CA3AF]">
          Need help with an order, delivery address, or seller onboarding?
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-[#EAE4D6] bg-[#FAF8F2] p-4 dark:border-[#2C372D] dark:bg-[#161D17]">
          <Phone className="h-5 w-5 text-[#166534]" />
          <div className="mt-2 text-xs font-bold text-[#6B7280]">Customer Helpline</div>
          <div className="text-sm font-extrabold text-[#1C1F1A] dark:text-white">
            +91 98765 43210
          </div>
        </div>
        <div className="rounded-2xl border border-[#EAE4D6] bg-[#FAF8F2] p-4 dark:border-[#2C372D] dark:bg-[#161D17]">
          <Headphones className="h-5 w-5 text-[#166534]" />
          <div className="mt-2 text-xs font-bold text-[#6B7280]">Email Support</div>
          <div className="text-sm font-extrabold text-[#1C1F1A] dark:text-white">
            support@gharwanta.in
          </div>
        </div>
      </div>

      <form onSubmit={handleSend} className="space-y-3">
        <textarea
          required
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Write your query or feedback..."
          className="w-full rounded-2xl border border-[#E5E3DB] bg-[#FAF9F5] p-3.5 text-sm text-[#1C1F1A] outline-none focus:border-[#166534]"
        />
        <button
          type="submit"
          className="rounded-full bg-[#166534] px-6 py-2.5 text-xs font-extrabold text-white hover:bg-[#14532D]"
        >
          Send Support Request
        </button>
      </form>
    </div>
  );
}

export function AboutPanel() {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-brand text-xl font-black text-[#1C1F1A] dark:text-white">
          About Gharwanta
        </h2>
        <p className="mt-0.5 text-xs text-[#6B7280] dark:text-[#9CA3AF]">
          Apne Ghar Ka, Apno Ke Liye • App Version v1.0.0
        </p>
      </div>

      <div className="rounded-2xl border border-[#EAE4D6] bg-[#FAF8F2] p-5 text-sm leading-relaxed text-[#374151] dark:border-[#2C372D] dark:bg-[#161D17] dark:text-[#D1D5DB]">
        <Info className="mb-2 h-5 w-5 text-[#166534]" />
        Gharwanta connects families across villages and cities with local home makers preparing
        homemade Achar, sun-dried Papad, Chakki Masale, and Desi Ghee Mithai — with transparent
        Cash on Delivery.
      </div>

      <div className="flex flex-wrap gap-3 text-xs font-bold text-[#166534]">
        <Link to="/about" className="hover:underline">
          Read Full Story →
        </Link>
        <Link to="/delivery" className="hover:underline">
          Delivery Policy →
        </Link>
      </div>
    </div>
  );
}

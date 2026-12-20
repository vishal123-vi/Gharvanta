import {
  Bike,
  CheckCircle2,
  Globe,
  Lock,
  LogOut,
  MapPin,
  Plus,
  Settings,
  Store,
  Trash2,
  User,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../api/authApi';
import { FormField } from '../components/auth/FormField';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

const TABS = [
  { id: 'profile', label: 'Profile & Role', icon: User },
  { id: 'addresses', label: 'Saved Addresses', icon: MapPin },
  { id: 'security', label: 'Password & Security', icon: Lock },
  { id: 'preferences', label: 'Preferences', icon: Globe },
];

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

export function SettingsPage() {
  const navigate = useNavigate();
  const { user, refreshUser, logout } = useAuth();
  const { lang, toggleLanguage } = useLanguage();

  const [activeTab, setActiveTab] = useState('profile');
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  // Profile form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [shopName, setShopName] = useState('');
  const [shopCity, setShopCity] = useState('');
  const [vehicleType, setVehicleType] = useState('Bike');
  const [isAvailableForDelivery, setIsAvailableForDelivery] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);

  // Address form state
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [newAddress, setNewAddress] = useState(EMPTY_ADDRESS);
  const [savingAddress, setSavingAddress] = useState(false);

  // Password form state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    if (!user) return;
    setName(user.name || '');
    setEmail(user.email || '');
    setPhone(user.phone || '');
    setShopName(user.shopName || '');
    setShopCity(user.shopCity || '');
    setVehicleType(user.vehicleType || 'Bike');
    setIsAvailableForDelivery(user.isAvailableForDelivery !== false);
    setNewAddress((prev) => ({
      ...prev,
      fullName: prev.fullName || user.name || '',
      phone: prev.phone || user.phone || '',
    }));
  }, [user]);

  const showMessage = (type, text) => {
    setFeedback({ type, text });
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', text: '' });
    if (phone && !/^[6-9]\d{9}$/.test(phone.trim())) {
      showMessage('error', 'Please enter a valid 10-digit mobile number');
      return;
    }

    setSavingProfile(true);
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
      showMessage('success', 'Profile settings saved successfully.');
    } catch (err) {
      showMessage('error', err.message);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', text: '' });
    if (!/^[6-9]\d{9}$/.test(newAddress.phone.trim())) {
      showMessage('error', 'Valid 10-digit mobile number required');
      return;
    }
    if (!/^\d{6}$/.test(newAddress.pincode.trim())) {
      showMessage('error', 'Valid 6-digit pincode required');
      return;
    }

    setSavingAddress(true);
    try {
      await authApi.addAddress({
        ...newAddress,
        phone: newAddress.phone.trim(),
        pincode: newAddress.pincode.trim(),
      });
      await refreshUser();
      setNewAddress({
        ...EMPTY_ADDRESS,
        fullName: user?.name || '',
        phone: user?.phone || '',
      });
      setShowAddrForm(false);
      showMessage('success', 'Delivery address saved.');
    } catch (err) {
      showMessage('error', err.message);
    } finally {
      setSavingAddress(false);
    }
  };

  const handleDeleteAddress = async (addressId) => {
    setFeedback({ type: '', text: '' });
    try {
      await authApi.deleteAddress(addressId);
      await refreshUser();
      showMessage('success', 'Address removed.');
    } catch (err) {
      showMessage('error', err.message);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', text: '' });
    if (newPassword.length < 6) {
      showMessage('error', 'New password must be at least 6 characters');
      return;
    }
    if (newPassword !== confirmPassword) {
      showMessage('error', 'New password and confirm password do not match');
      return;
    }

    setSavingPassword(true);
    try {
      const res = await authApi.changePassword({
        currentPassword,
        newPassword,
        confirmPassword,
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      showMessage('success', res.message || 'Password updated successfully.');
    } catch (err) {
      showMessage('error', err.message);
    } finally {
      setSavingPassword(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/', { replace: true });
  };

  const isSeller = user?.role === 'seller' || user?.role === 'restaurant';
  const isRider = user?.role === 'delivery';

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#E8F5E9] text-[#166534]">
            <Settings className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-brand text-2xl font-black text-[#1C1F1A]">
              Account Settings
            </h1>
            <p className="text-xs text-[#6B7280]">
              Manage your profile, saved village/city addresses, password &amp; language
            </p>
          </div>
        </div>

        <span className="rounded-full bg-[#E8F5E9] px-3.5 py-1.5 text-xs font-extrabold capitalize text-[#166534]">
          Role: {user?.role || 'customer'}
        </span>
      </div>

      {feedback.text ? (
        <div
          className={`mb-5 flex items-center gap-2 rounded-2xl border px-4 py-3 text-xs font-bold ${
            feedback.type === 'error'
              ? 'border-red-200 bg-red-50 text-red-700'
              : 'border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]'
          }`}
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{feedback.text}</span>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-4">
        {/* Sidebar / Mobile Tabs */}
        <aside className="flex gap-2 overflow-x-auto pb-1 md:flex-col md:pb-0">
          {TABS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setFeedback({ type: '', text: '' });
                }}
                className={`inline-flex shrink-0 items-center gap-2.5 rounded-2xl px-4 py-3 text-left text-xs font-bold transition ${
                  active
                    ? 'bg-[#166534] text-white shadow-xs'
                    : 'border border-[#EAE4D6] bg-white text-[#374151] hover:border-[#166534]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </aside>

        {/* Main Panel */}
        <section className="rounded-3xl border border-[#EAE4D6] bg-white p-5 shadow-xs sm:p-6 md:col-span-3">
          {activeTab === 'profile' ? (
            <form onSubmit={handleProfileSave} className="space-y-4">
              <h2 className="font-brand text-lg font-black text-[#1C1F1A]">
                Profile Details
              </h2>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <FormField
                  id="set-name"
                  label="Full Name"
                  stacked
                  icon={User}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                />
                <FormField
                  id="set-phone"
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
                    id="set-email"
                    label="Email Address"
                    type="email"
                    stacked
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                  />
                </div>
              </div>

              {isSeller ? (
                <div className="rounded-2xl border border-[#E5E3DB] bg-[#FAF8F2] p-4 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-extrabold text-[#166534]">
                    <Store className="h-4 w-4" /> Seller / Kitchen Details
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <FormField
                      id="set-shop-name"
                      label="Shop / Rasoi Name"
                      stacked
                      value={shopName}
                      onChange={(e) => setShopName(e.target.value)}
                      placeholder="Maa Annapurna Rasoi"
                    />
                    <FormField
                      id="set-shop-city"
                      label="Village / City"
                      stacked
                      value={shopCity}
                      onChange={(e) => setShopCity(e.target.value)}
                      placeholder="Varanasi"
                    />
                  </div>
                </div>
              ) : null}

              {isRider ? (
                <div className="rounded-2xl border border-[#E5E3DB] bg-[#FAF8F2] p-4 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-extrabold text-[#166534]">
                    <Bike className="h-4 w-4" /> Delivery Rider Settings
                  </div>
                  <FormField
                    id="set-vehicle"
                    label="Vehicle Type"
                    stacked
                    value={vehicleType}
                    onChange={(e) => setVehicleType(e.target.value)}
                    placeholder="Bike / Scooter / Cycle"
                  />
                  <label className="inline-flex cursor-pointer items-center gap-2.5 text-xs font-bold text-[#1C1F1A]">
                    <input
                      type="checkbox"
                      checked={isAvailableForDelivery}
                      onChange={(e) => setIsAvailableForDelivery(e.target.checked)}
                      className="h-4 w-4 accent-[#166534]"
                    />
                    Available for new parcel pickups
                  </label>
                </div>
              ) : null}

              <button
                type="submit"
                disabled={savingProfile}
                className="min-h-[46px] rounded-full bg-[#166534] px-7 text-sm font-extrabold text-white shadow-xs hover:bg-[#14532D] disabled:opacity-60"
              >
                {savingProfile ? 'Saving...' : 'Save Profile Changes'}
              </button>
            </form>
          ) : null}

          {activeTab === 'addresses' ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-brand text-lg font-black text-[#1C1F1A]">
                  Saved Delivery Addresses
                </h2>
                <button
                  type="button"
                  onClick={() => setShowAddrForm((s) => !s)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#166534] px-4 py-2 text-xs font-extrabold text-white"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Address
                </button>
              </div>

              {showAddrForm ? (
                <form
                  onSubmit={handleAddAddress}
                  className="grid grid-cols-1 gap-3 rounded-2xl border border-[#E5E3DB] bg-[#FAF8F2] p-4 sm:grid-cols-2"
                >
                  <select
                    value={newAddress.label}
                    onChange={(e) =>
                      setNewAddress((p) => ({ ...p, label: e.target.value }))
                    }
                    className="rounded-xl border border-[#E5E3DB] bg-white px-3 py-2 text-sm"
                  >
                    <option value="Home">Home</option>
                    <option value="Shop">Shop</option>
                    <option value="Other">Other</option>
                  </select>
                  <input
                    required
                    value={newAddress.fullName}
                    onChange={(e) =>
                      setNewAddress((p) => ({ ...p, fullName: e.target.value }))
                    }
                    placeholder="Receiver Full Name *"
                    className="rounded-xl border border-[#E5E3DB] bg-white px-3 py-2 text-sm"
                  />
                  <input
                    required
                    type="tel"
                    maxLength={10}
                    value={newAddress.phone}
                    onChange={(e) =>
                      setNewAddress((p) => ({
                        ...p,
                        phone: e.target.value.replace(/\D/g, ''),
                      }))
                    }
                    placeholder="10-digit Mobile *"
                    className="rounded-xl border border-[#E5E3DB] bg-white px-3 py-2 text-sm"
                  />
                  <input
                    required
                    type="tel"
                    maxLength={6}
                    value={newAddress.pincode}
                    onChange={(e) =>
                      setNewAddress((p) => ({
                        ...p,
                        pincode: e.target.value.replace(/\D/g, ''),
                      }))
                    }
                    placeholder="6-digit Pincode *"
                    className="rounded-xl border border-[#E5E3DB] bg-white px-3 py-2 text-sm"
                  />
                  <input
                    required
                    value={newAddress.villageOrStreet}
                    onChange={(e) =>
                      setNewAddress((p) => ({ ...p, villageOrStreet: e.target.value }))
                    }
                    placeholder="Gaon / Mohalla / Street *"
                    className="sm:col-span-2 rounded-xl border border-[#E5E3DB] bg-white px-3 py-2 text-sm"
                  />
                  <input
                    value={newAddress.landmark}
                    onChange={(e) =>
                      setNewAddress((p) => ({ ...p, landmark: e.target.value }))
                    }
                    placeholder="Landmark (Mandir / School)"
                    className="rounded-xl border border-[#E5E3DB] bg-white px-3 py-2 text-sm"
                  />
                  <input
                    value={newAddress.tehsil}
                    onChange={(e) =>
                      setNewAddress((p) => ({ ...p, tehsil: e.target.value }))
                    }
                    placeholder="Post / Tehsil"
                    className="rounded-xl border border-[#E5E3DB] bg-white px-3 py-2 text-sm"
                  />
                  <input
                    required
                    value={newAddress.district}
                    onChange={(e) =>
                      setNewAddress((p) => ({ ...p, district: e.target.value }))
                    }
                    placeholder="District *"
                    className="rounded-xl border border-[#E5E3DB] bg-white px-3 py-2 text-sm"
                  />
                  <input
                    required
                    value={newAddress.state}
                    onChange={(e) =>
                      setNewAddress((p) => ({ ...p, state: e.target.value }))
                    }
                    placeholder="State *"
                    className="rounded-xl border border-[#E5E3DB] bg-white px-3 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    disabled={savingAddress}
                    className="sm:col-span-2 rounded-full bg-[#166534] py-2.5 text-xs font-extrabold text-white"
                  >
                    {savingAddress ? 'Saving Address...' : 'Save Address'}
                  </button>
                </form>
              ) : null}

              {!user?.savedAddresses?.length ? (
                <p className="rounded-2xl bg-[#FAF8F2] p-5 text-xs text-[#6B7280]">
                  Abhi koi saved delivery address nahi hai. Checkout par fast fill ke liye yahan
                  add karein.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {user.savedAddresses.map((addr) => (
                    <div
                      key={addr._id}
                      className="flex items-start justify-between gap-3 rounded-2xl border border-[#EAE4D6] bg-[#FAF8F2] p-4 text-xs"
                    >
                      <div>
                        <div className="font-extrabold text-[#1C1F1A]">
                          <span className="mr-2 rounded bg-[#E8F5E9] px-2 py-0.5 text-[10px] text-[#166534]">
                            {addr.label}
                          </span>
                          {addr.fullName} • +91 {addr.phone}
                        </div>
                        <div className="mt-1 text-[#4B5563]">
                          {addr.villageOrStreet}
                          {addr.landmark ? `, ${addr.landmark}` : ''}
                          {addr.tehsil ? `, ${addr.tehsil}` : ''}, {addr.district}, {addr.state}{' '}
                          - {addr.pincode}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteAddress(addr._id)}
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
          ) : null}

          {activeTab === 'security' ? (
            <form onSubmit={handleChangePassword} className="space-y-3.5 max-w-md">
              <h2 className="font-brand text-lg font-black text-[#1C1F1A]">
                Change Password
              </h2>
              <p className="text-xs text-[#6B7280]">
                Account surakshit rakhne ke liye kam se kam 6 characters ka password chunein.
              </p>

              {user?.authProvider !== 'google' ? (
                <FormField
                  id="cur-pass"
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
                id="new-pass"
                label="New Password"
                type="password"
                stacked
                icon={Lock}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimum 6 characters"
              />

              <FormField
                id="conf-pass"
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
                disabled={savingPassword}
                className="min-h-[46px] rounded-full bg-[#166534] px-7 text-sm font-extrabold text-white shadow-xs hover:bg-[#14532D] disabled:opacity-60"
              >
                {savingPassword ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          ) : null}

          {activeTab === 'preferences' ? (
            <div className="space-y-5">
              <div>
                <h2 className="font-brand text-lg font-black text-[#1C1F1A]">
                  Language &amp; App Preferences
                </h2>
                <p className="mt-1 text-xs text-[#6B7280]">
                  Choose your preferred language for Gharwanta screens.
                </p>

                <div className="mt-3 flex gap-2.5">
                  <button
                    type="button"
                    onClick={() => toggleLanguage('en')}
                    className={`rounded-full px-5 py-2 text-xs font-extrabold transition ${
                      lang === 'en'
                        ? 'bg-[#166534] text-white'
                        : 'border border-[#DFDAD0] bg-[#FAF8F2] text-[#374151]'
                    }`}
                  >
                    English
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleLanguage('hi')}
                    className={`rounded-full px-5 py-2 text-xs font-extrabold transition ${
                      lang === 'hi'
                        ? 'bg-[#166534] text-white'
                        : 'border border-[#DFDAD0] bg-[#FAF8F2] text-[#374151]'
                    }`}
                  >
                    हिंदी (Hindi)
                  </button>
                </div>
              </div>

              <div className="border-t border-[#F1EDE3] pt-5">
                <h3 className="text-sm font-extrabold text-[#1C1F1A]">Session</h3>
                <p className="mt-1 text-xs text-[#6B7280]">
                  Signed in as <strong>{user?.name}</strong> ({user?.authProvider || 'local'}).
                </p>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="mt-3 inline-flex items-center gap-2 rounded-full border border-red-200 px-5 py-2 text-xs font-extrabold text-red-700 hover:bg-red-50"
                >
                  <LogOut className="h-4 w-4" /> Logout from Gharwanta
                </button>
              </div>
            </div>
          ) : null}
        </section>
      </div>
    </div>
  );
}

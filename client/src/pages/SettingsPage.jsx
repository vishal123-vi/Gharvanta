import {
  ArrowLeft,
  Bell,
  Bike,
  Camera,
  CheckCircle2,
  ChevronRight,
  Globe,
  Headphones,
  Home,
  Info,
  Lock,
  LogOut,
  Mail,
  MapPin,
  Moon,
  Package,
  Plus,
  ShieldCheck,
  Store,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authApi } from '../api/authApi';
import { FormField } from '../components/auth/FormField';
import { BotanicalCornerLeaves } from '../components/auth/GharwantaBrand';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';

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
  const { theme, setTheme } = useTheme();

  const [notificationsOn, setNotificationsOn] = useState(
    user?.notificationsEnabled !== false
  );
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [activeModal, setActiveModal] = useState(null); // 'profile' | 'addresses' | 'security' | null

  // Profile fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [shopName, setShopName] = useState('');
  const [shopCity, setShopCity] = useState('');
  const [vehicleType, setVehicleType] = useState('Bike');
  const [savingProfile, setSavingProfile] = useState(false);

  // Address fields
  const [newAddress, setNewAddress] = useState(EMPTY_ADDRESS);
  const [savingAddress, setSavingAddress] = useState(false);

  // Password fields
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
    setNotificationsOn(user.notificationsEnabled !== false);
    if (user.preferredTheme && ['light', 'dark'].includes(user.preferredTheme)) {
      setTheme(user.preferredTheme);
    }
    setNewAddress((prev) => ({
      ...prev,
      fullName: prev.fullName || user.name || '',
      phone: prev.phone || user.phone || '',
    }));
  }, [user, setTheme]);

  const notify = (type, text) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback({ type: '', text: '' }), 3500);
  };

  const handleToggleNotifications = async () => {
    const nextVal = !notificationsOn;
    setNotificationsOn(nextVal);
    try {
      await authApi.updateProfile({ notificationsEnabled: nextVal });
      await refreshUser();
      notify('success', nextVal ? 'Order notifications enabled' : 'Notifications muted');
    } catch (err) {
      setNotificationsOn(!nextVal);
      notify('error', err.message);
    }
  };

  const handleThemeSwitch = async (nextTheme) => {
    setTheme(nextTheme);
    try {
      await authApi.updateProfile({ preferredTheme: nextTheme });
      await refreshUser();
    } catch {
      // Keep local theme even if offline
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (phone && !/^[6-9]\d{9}$/.test(phone.trim())) {
      notify('error', 'Please enter a valid 10-digit mobile number');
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
      });
      await refreshUser();
      setActiveModal(null);
      notify('success', 'Profile updated successfully.');
    } catch (err) {
      notify('error', err.message);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    if (!/^[6-9]\d{9}$/.test(newAddress.phone.trim())) {
      notify('error', 'Valid 10-digit mobile number required');
      return;
    }
    if (!/^\d{6}$/.test(newAddress.pincode.trim())) {
      notify('error', 'Valid 6-digit pincode required');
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
      notify('success', 'Delivery address added.');
    } catch (err) {
      notify('error', err.message);
    } finally {
      setSavingAddress(false);
    }
  };

  const handleDeleteAddress = async (addressId) => {
    try {
      await authApi.deleteAddress(addressId);
      await refreshUser();
      notify('success', 'Address removed.');
    } catch (err) {
      notify('error', err.message);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      notify('error', 'New password must be at least 6 characters');
      return;
    }
    if (newPassword !== confirmPassword) {
      notify('error', 'Passwords do not match');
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
      setActiveModal(null);
      notify('success', res.message || 'Password updated.');
    } catch (err) {
      notify('error', err.message);
    } finally {
      setSavingPassword(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/', { replace: true });
  };

  const roleLabel =
    user?.role === 'seller'
      ? 'Seller'
      : user?.role === 'delivery'
        ? 'Delivery Rider'
        : user?.role === 'restaurant'
          ? 'Restaurant Owner'
          : user?.role === 'admin'
            ? 'Admin'
            : 'Customer';

  const initials = (user?.name || 'G')
    .split(' ')
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');

  return (
    <div className="min-h-screen bg-[#ECE9DF] py-0 sm:py-6 sm:px-4 flex justify-center dark:bg-[#0D120E]">
      <div className="relative flex w-full max-w-[460px] flex-col overflow-hidden bg-[#FAF8F2] sm:rounded-[34px] sm:border sm:border-[#DFDCD0] sm:shadow-xl dark:bg-[#161D17] dark:border-[#283329]">
        {/* Curved Forest-Green Header */}
        <div className="relative bg-gradient-to-br from-[#14532D] via-[#166534] to-[#228B3B] px-5 pt-5 pb-14 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => navigate(-1)}
                aria-label="Go Back"
                className="rounded-full p-1.5 text-white/95 hover:bg-white/15"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <h1 className="font-brand text-xl font-black tracking-tight">Settings</h1>
            </div>

            <Link
              to="/"
              className="flex flex-col items-center text-white/95 hover:text-white"
            >
              <Home className="h-5 w-5" />
              <span className="text-[10px] font-bold">Gharwanta</span>
            </Link>
          </div>

          {/* Smooth curved bottom mask */}
          <div className="pointer-events-none absolute -bottom-1 left-0 right-0 h-7 rounded-t-[100%] bg-[#FAF8F2] dark:bg-[#161D17]" />
        </div>

        {/* Feedback Banner */}
        {feedback.text ? (
          <div
            className={`mx-4 mb-2 flex items-center gap-2 rounded-2xl px-3.5 py-2.5 text-xs font-bold ${
              feedback.type === 'error'
                ? 'bg-red-50 text-red-700 border border-red-200'
                : 'bg-[#DCFCE7] text-[#166534] border border-[#BBF7D0]'
            }`}
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{feedback.text}</span>
          </div>
        ) : null}

        {/* Overlapping Profile Summary Card */}
        <div className="relative -mt-10 mx-4">
          <button
            type="button"
            onClick={() => setActiveModal('profile')}
            className="flex w-full items-center gap-3.5 rounded-2xl border border-[#EAE4D6] bg-white p-4 text-left shadow-sm transition hover:border-[#166534]/40 dark:border-[#2A352B] dark:bg-[#1E271F]"
          >
            <div className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#DCFCE7] text-xl font-black text-[#166534]">
              {initials}
              <span className="absolute bottom-0 right-0 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-[#166534] text-white">
                <Camera className="h-3 w-3" />
              </span>
            </div>

            <div className="min-w-0 flex-1">
              <div className="truncate font-brand text-lg font-black text-[#1C1F1A] dark:text-white">
                {user?.name}
              </div>
              <span className="mt-0.5 inline-block rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-[11px] font-extrabold text-[#166534]">
                {roleLabel}
              </span>
              <div className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                {user?.email ? (
                  <span className="inline-flex items-center gap-1 truncate">
                    <Mail className="h-3 w-3" /> {user.email}
                  </span>
                ) : null}
                {user?.phone ? <span>+91 {user.phone}</span> : null}
              </div>
            </div>

            <ChevronRight className="h-5 w-5 shrink-0 text-[#6B7280]" />
          </button>
        </div>

        {/* Settings Menu Rows */}
        <div className="mt-3 px-4 space-y-2">
          {/* Role Hub Quick Link for Seller or Rider */}
          {user?.role === 'seller' || user?.role === 'restaurant' ? (
            <Link
              to="/seller"
              className="flex items-center gap-3.5 rounded-2xl border border-[#BBF7D0] bg-[#F0FDF4] px-4 py-3 shadow-2xs transition hover:bg-[#DCFCE7]"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#166534] text-white">
                <Store className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-extrabold text-[#166534]">Seller Hub</div>
                <div className="text-xs text-[#15803D]">
                  Manage products &amp; incoming orders
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-[#166534]" />
            </Link>
          ) : null}

          {user?.role === 'delivery' ? (
            <Link
              to="/rider"
              className="flex items-center gap-3.5 rounded-2xl border border-[#BBF7D0] bg-[#F0FDF4] px-4 py-3 shadow-2xs transition hover:bg-[#DCFCE7]"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#166534] text-white">
                <Bike className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-extrabold text-[#166534]">Rider Hub</div>
                <div className="text-xs text-[#15803D]">
                  Accept pickups &amp; deliver COD parcels
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-[#166534]" />
            </Link>
          ) : null}

          {/* My Orders */}
          <Link
            to="/orders"
            className="flex items-center gap-3.5 rounded-2xl border border-[#EAE4D6] bg-white px-4 py-3 shadow-2xs transition hover:border-[#166534]/40 dark:border-[#2A352B] dark:bg-[#1E271F]"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
              <Package className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-extrabold text-[#1C1F1A] dark:text-white">
                My Orders
              </div>
              <div className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                Track &amp; view your orders
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-[#6B7280]" />
          </Link>

          {/* Saved Addresses */}
          <button
            type="button"
            onClick={() => setActiveModal('addresses')}
            className="flex w-full items-center gap-3.5 rounded-2xl border border-[#EAE4D6] bg-white px-4 py-3 text-left shadow-2xs transition hover:border-[#166534]/40 dark:border-[#2A352B] dark:bg-[#1E271F]"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <MapPin className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-extrabold text-[#1C1F1A] dark:text-white">
                Saved Addresses
              </div>
              <div className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                Manage delivery addresses ({user?.savedAddresses?.length || 0})
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-[#6B7280]" />
          </button>

          {/* Notifications Toggle */}
          <div className="flex items-center gap-3.5 rounded-2xl border border-[#EAE4D6] bg-white px-4 py-3 shadow-2xs dark:border-[#2A352B] dark:bg-[#1E271F]">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-yellow-50 text-yellow-600">
              <Bell className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-extrabold text-[#1C1F1A] dark:text-white">
                Notifications
              </div>
              <div className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                Order updates &amp; offers
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={notificationsOn}
              aria-label="Toggle Notifications"
              onClick={handleToggleNotifications}
              className={`relative h-7 w-12 rounded-full transition-colors ${
                notificationsOn ? 'bg-[#166534]' : 'bg-stone-300'
              }`}
            >
              <span
                className={`absolute top-1 left-1 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                  notificationsOn ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Language Row */}
          <button
            type="button"
            onClick={() => {
              toggleLanguage();
              notify('success', lang === 'en' ? 'Language switched to हिंदी' : 'Language switched to English');
            }}
            className="flex w-full items-center gap-3.5 rounded-2xl border border-[#EAE4D6] bg-white px-4 py-3 text-left shadow-2xs transition hover:border-[#166534]/40 dark:border-[#2A352B] dark:bg-[#1E271F]"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Globe className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-extrabold text-[#1C1F1A] dark:text-white">
                Language
              </div>
              <div className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                Choose your language
              </div>
            </div>
            <div className="flex items-center gap-1 text-xs font-bold text-[#374151] dark:text-[#D1D5DB]">
              <span>{lang === 'en' ? 'English' : 'हिंदी'}</span>
              <ChevronRight className="h-4 w-4 text-[#6B7280]" />
            </div>
          </button>

          {/* Theme Pill Toggle */}
          <div className="flex items-center gap-3.5 rounded-2xl border border-[#EAE4D6] bg-white px-4 py-3 shadow-2xs dark:border-[#2A352B] dark:bg-[#1E271F]">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
              <Moon className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-extrabold text-[#1C1F1A] dark:text-white">Theme</div>
              <div className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                Light and dark mode
              </div>
            </div>
            <div className="inline-flex rounded-full bg-[#F1F1EC] p-1 dark:bg-[#121713]">
              <button
                type="button"
                onClick={() => handleThemeSwitch('light')}
                className={`rounded-full px-3 py-1 text-xs font-extrabold transition ${
                  theme === 'light'
                    ? 'bg-[#166534] text-white shadow-xs'
                    : 'text-[#4B5563] dark:text-[#9CA3AF]'
                }`}
              >
                Light
              </button>
              <button
                type="button"
                onClick={() => handleThemeSwitch('dark')}
                className={`rounded-full px-3 py-1 text-xs font-extrabold transition ${
                  theme === 'dark'
                    ? 'bg-[#166534] text-white shadow-xs'
                    : 'text-[#4B5563] dark:text-[#9CA3AF]'
                }`}
              >
                Dark
              </button>
            </div>
          </div>

          {/* Privacy & Security */}
          <button
            type="button"
            onClick={() => setActiveModal('security')}
            className="flex w-full items-center gap-3.5 rounded-2xl border border-[#EAE4D6] bg-white px-4 py-3 text-left shadow-2xs transition hover:border-[#166534]/40 dark:border-[#2A352B] dark:bg-[#1E271F]"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-[#166534]">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-extrabold text-[#1C1F1A] dark:text-white">
                Privacy &amp; Security
              </div>
              <div className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                Change password &amp; keep data safe
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-[#6B7280]" />
          </button>

          {/* Help & Support */}
          <Link
            to="/contact"
            className="flex items-center gap-3.5 rounded-2xl border border-[#EAE4D6] bg-white px-4 py-3 shadow-2xs transition hover:border-[#166534]/40 dark:border-[#2A352B] dark:bg-[#1E271F]"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
              <Headphones className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-extrabold text-[#1C1F1A] dark:text-white">
                Help &amp; Support
              </div>
              <div className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                Get help or contact us
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-[#6B7280]" />
          </Link>

          {/* About Gharwanta */}
          <Link
            to="/about"
            className="flex items-center gap-3.5 rounded-2xl border border-[#EAE4D6] bg-white px-4 py-3 shadow-2xs transition hover:border-[#166534]/40 dark:border-[#2A352B] dark:bg-[#1E271F]"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Info className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-extrabold text-[#1C1F1A] dark:text-white">
                About Gharwanta
              </div>
              <div className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                App version, story &amp; homemade quality
              </div>
            </div>
            <div className="flex items-center gap-1 text-xs font-bold text-[#6B7280]">
              <span>v1.0.0</span>
              <ChevronRight className="h-4 w-4" />
            </div>
          </Link>
        </div>

        {/* Soft Coral Logout Card */}
        <div className="mt-5 px-4">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full flex-col items-center justify-center rounded-2xl border border-[#F5C2C2] bg-[#FDECEC] px-4 py-3.5 text-[#B91C1C] transition hover:bg-[#FADADA]"
          >
            <span className="inline-flex items-center gap-2 text-base font-black">
              <LogOut className="h-4 w-4" /> Logout
            </span>
            <span className="mt-0.5 text-xs font-semibold text-[#991B1B]">
              Sign out from your account
            </span>
          </button>
        </div>

        <BotanicalCornerLeaves />

        {/* Modal 1: Edit Profile */}
        {activeModal === 'profile' ? (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          >
            <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
              <div className="flex items-center justify-between border-b border-[#F1EDE3] pb-3">
                <h2 className="font-brand text-lg font-black text-[#1C1F1A]">Edit Profile</h2>
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="rounded-lg p-1 text-[#6B7280] hover:bg-[#F3F4F6]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <form onSubmit={handleSaveProfile} className="mt-4 space-y-3">
                <FormField
                  id="m-name"
                  label="Full Name"
                  stacked
                  icon={User}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
                <FormField
                  id="m-phone"
                  label="Mobile Number"
                  type="tel"
                  stacked
                  prefix="+91"
                  maxLength={10}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                />
                <FormField
                  id="m-email"
                  label="Email Address"
                  type="email"
                  stacked
                  icon={Mail}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />

                {user?.role === 'seller' || user?.role === 'restaurant' ? (
                  <>
                    <FormField
                      id="m-shop"
                      label="Shop / Rasoi Name"
                      stacked
                      value={shopName}
                      onChange={(e) => setShopName(e.target.value)}
                    />
                    <FormField
                      id="m-city"
                      label="Village / City"
                      stacked
                      value={shopCity}
                      onChange={(e) => setShopCity(e.target.value)}
                    />
                  </>
                ) : null}

                {user?.role === 'delivery' ? (
                  <FormField
                    id="m-vehicle"
                    label="Delivery Vehicle"
                    stacked
                    value={vehicleType}
                    onChange={(e) => setVehicleType(e.target.value)}
                  />
                ) : null}

                <button
                  type="submit"
                  disabled={savingProfile}
                  className="w-full rounded-full bg-[#166534] py-3 text-sm font-extrabold text-white"
                >
                  {savingProfile ? 'Saving...' : 'Save Changes'}
                </button>
              </form>
            </div>
          </div>
        ) : null}

        {/* Modal 2: Saved Addresses */}
        {activeModal === 'addresses' ? (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4"
          >
            <div className="my-auto w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl">
              <div className="flex items-center justify-between border-b border-[#F1EDE3] pb-3">
                <h2 className="font-brand text-lg font-black text-[#1C1F1A]">
                  Saved Delivery Addresses
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="rounded-lg p-1 text-[#6B7280] hover:bg-[#F3F4F6]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-3 max-h-48 space-y-2 overflow-y-auto">
                {!user?.savedAddresses?.length ? (
                  <p className="text-xs text-[#6B7280]">No saved addresses yet.</p>
                ) : (
                  user.savedAddresses.map((addr) => (
                    <div
                      key={addr._id}
                      className="flex items-start justify-between gap-2 rounded-xl border border-[#EAE4D6] bg-[#FAF8F2] p-3 text-xs"
                    >
                      <div>
                        <div className="font-bold text-[#1C1F1A]">
                          {addr.label}: {addr.fullName} (+91 {addr.phone})
                        </div>
                        <div className="text-[#4B5563]">
                          {addr.villageOrStreet}, {addr.district} - {addr.pincode}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteAddress(addr._id)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>

              <form onSubmit={handleAddAddress} className="mt-4 space-y-2.5 border-t border-[#F1EDE3] pt-4">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#166534]">
                  <Plus className="h-3.5 w-3.5" /> Add New Address
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    required
                    value={newAddress.fullName}
                    onChange={(e) => setNewAddress((p) => ({ ...p, fullName: e.target.value }))}
                    placeholder="Receiver Name *"
                    className="rounded-xl border border-[#E5E3DB] px-3 py-2 text-xs"
                  />
                  <input
                    required
                    maxLength={10}
                    value={newAddress.phone}
                    onChange={(e) =>
                      setNewAddress((p) => ({ ...p, phone: e.target.value.replace(/\D/g, '') }))
                    }
                    placeholder="10-digit Mobile *"
                    className="rounded-xl border border-[#E5E3DB] px-3 py-2 text-xs"
                  />
                  <input
                    required
                    value={newAddress.villageOrStreet}
                    onChange={(e) =>
                      setNewAddress((p) => ({ ...p, villageOrStreet: e.target.value }))
                    }
                    placeholder="Gaon / Mohalla / Street *"
                    className="col-span-2 rounded-xl border border-[#E5E3DB] px-3 py-2 text-xs"
                  />
                  <input
                    required
                    value={newAddress.district}
                    onChange={(e) => setNewAddress((p) => ({ ...p, district: e.target.value }))}
                    placeholder="District *"
                    className="rounded-xl border border-[#E5E3DB] px-3 py-2 text-xs"
                  />
                  <input
                    required
                    maxLength={6}
                    value={newAddress.pincode}
                    onChange={(e) =>
                      setNewAddress((p) => ({ ...p, pincode: e.target.value.replace(/\D/g, '') }))
                    }
                    placeholder="6-digit Pincode *"
                    className="rounded-xl border border-[#E5E3DB] px-3 py-2 text-xs"
                  />
                </div>
                <button
                  type="submit"
                  disabled={savingAddress}
                  className="w-full rounded-full bg-[#166534] py-2.5 text-xs font-extrabold text-white"
                >
                  {savingAddress ? 'Saving...' : 'Save Address'}
                </button>
              </form>
            </div>
          </div>
        ) : null}

        {/* Modal 3: Privacy & Security (Change Password) */}
        {activeModal === 'security' ? (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          >
            <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
              <div className="flex items-center justify-between border-b border-[#F1EDE3] pb-3">
                <h2 className="font-brand text-lg font-black text-[#1C1F1A]">
                  Privacy &amp; Security
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="rounded-lg p-1 text-[#6B7280] hover:bg-[#F3F4F6]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <form onSubmit={handleChangePassword} className="mt-4 space-y-3">
                {user?.authProvider !== 'google' ? (
                  <FormField
                    id="sec-cur"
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
                  id="sec-new"
                  label="New Password"
                  type="password"
                  stacked
                  icon={Lock}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                />
                <FormField
                  id="sec-conf"
                  label="Confirm Password"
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
                  className="w-full rounded-full bg-[#166534] py-3 text-sm font-extrabold text-white"
                >
                  {savingPassword ? 'Updating...' : 'Update Password'}
                </button>
              </form>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

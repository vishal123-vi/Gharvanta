import {
  ArrowLeft,
  Bell,
  Bike,
  CheckCircle2,
  ChevronRight,
  Globe,
  Headphones,
  Info,
  LogOut,
  MapPin,
  Package,
  ShieldCheck,
  Store,
  User,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserAvatar } from '../components/common/UserAvatar';
import { AboutPanel } from '../components/settings/AboutPanel';
import { AddressesPanel } from '../components/settings/AddressesPanel';
import { AppearancePanel } from '../components/settings/AppearancePanel';
import { NotificationsPanel } from '../components/settings/NotificationsPanel';
import { OrdersPanel } from '../components/settings/OrdersPanel';
import { ProfilePanel } from '../components/settings/ProfilePanel';
import { SecurityPanel } from '../components/settings/SecurityPanel';
import { SupportPanel } from '../components/settings/SupportPanel';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';

const MENU_ITEMS = [
  { id: 'profile', label: 'Profile Details', sub: 'Name, mobile & email', icon: User, badgeBg: 'bg-emerald-50 text-[#166534]' },
  { id: 'orders', label: 'My Orders', sub: 'Track & view your orders', icon: Package, badgeBg: 'bg-amber-50 text-amber-700' },
  { id: 'addresses', label: 'Saved Addresses', sub: 'Manage delivery addresses', icon: MapPin, badgeBg: 'bg-rose-50 text-rose-600' },
  { id: 'notifications', label: 'Notifications', sub: 'Order updates & offers', icon: Bell, badgeBg: 'bg-yellow-50 text-yellow-600' },
  { id: 'appearance', label: 'Language & Theme', sub: 'English / हिंदी & Dark mode', icon: Globe, badgeBg: 'bg-blue-50 text-blue-600' },
  { id: 'security', label: 'Privacy & Security', sub: 'Change password & safety', icon: ShieldCheck, badgeBg: 'bg-teal-50 text-teal-700' },
  { id: 'support', label: 'Help & Support', sub: 'Get help or contact us', icon: Headphones, badgeBg: 'bg-sky-50 text-sky-600' },
  { id: 'about', label: 'About Gharwanta', sub: 'v1.0.0 & brand story', icon: Info, badgeBg: 'bg-indigo-50 text-indigo-600' },
];

export function SettingsPage() {
  const navigate = useNavigate();
  const { user, refreshUser, logout } = useAuth();
  const { lang, toggleLanguage } = useLanguage();
  const { theme, setTheme } = useTheme();

  const [activeId, setActiveId] = useState('profile');
  const [mobileShowDetail, setMobileShowDetail] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [isDirty, setIsDirty] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  useEffect(() => {
    if (!isDirty) return undefined;
    const handleBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty]);

  const onNotify = (type, text) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback({ type: '', text: '' }), 3500);
  };

  const confirmLeaveDirty = () => {
    if (!isDirty) return true;
    const ok = window.confirm(
      'Aapke unsaved changes hain. Bina save kiye dusre section me jaana chahte hain?'
    );
    if (ok) setIsDirty(false);
    return ok;
  };

  const handleSelectItem = (id) => {
    if (id !== activeId && !confirmLeaveDirty()) return;
    setActiveId(id);
    setMobileShowDetail(true);
    setFeedback({ type: '', text: '' });
  };

  const handleMobileBack = () => {
    if (!confirmLeaveDirty()) return;
    setMobileShowDetail(false);
  };

  const handleLogoutConfirmed = () => {
    setShowLogoutModal(false);
    setIsDirty(false);
    logout();
    navigate('/', { replace: true });
  };

  const initials = (user?.name || 'G')
    .split(' ')
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');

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

  const renderRightPanel = () => {
    switch (activeId) {
      case 'orders':
        return <OrdersPanel onNotify={onNotify} />;
      case 'addresses':
        return <AddressesPanel user={user} refreshUser={refreshUser} onNotify={onNotify} />;
      case 'notifications':
        return <NotificationsPanel user={user} refreshUser={refreshUser} onNotify={onNotify} />;
      case 'appearance':
        return (
          <AppearancePanel
            lang={lang}
            toggleLanguage={toggleLanguage}
            theme={theme}
            setTheme={setTheme}
            refreshUser={refreshUser}
            onNotify={onNotify}
          />
        );
      case 'security':
        return (
          <SecurityPanel
            user={user}
            refreshUser={refreshUser}
            onNotify={onNotify}
            onAccountDeleted={handleLogoutConfirmed}
          />
        );
      case 'support':
        return <SupportPanel onNotify={onNotify} />;
      case 'about':
        return <AboutPanel />;
      case 'profile':
      default:
        return (
          <ProfilePanel
            user={user}
            refreshUser={refreshUser}
            onNotify={onNotify}
            onDirtyChange={setIsDirty}
          />
        );
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      {/* Page Title Row */}
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <h1 className="font-brand text-2xl font-black text-[#1C1F1A] sm:text-3xl dark:text-white">
            Settings
          </h1>
          <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
            Left side se koi bhi option chunein — uski poori detail right side me khulegi.
          </p>
        </div>
        <Link
          to="/"
          className="hidden sm:inline-flex items-center rounded-full border border-[#DFDAD0] bg-white px-4 py-2 text-xs font-bold text-[#374151] hover:border-[#166534] dark:border-[#2C372D] dark:bg-[#1E271F] dark:text-[#E5E7EB]"
        >
          ← Back to Store
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* LEFT SIDEBAR: Profile Summary + Settings Menu List */}
        <aside
          className={`lg:col-span-4 space-y-3 ${
            mobileShowDetail ? 'hidden lg:block' : 'block'
          }`}
        >
          {/* Compact User Card */}
          <div className="flex items-center gap-3.5 rounded-2xl border border-[#EAE4D6] bg-white p-4 shadow-2xs dark:border-[#2A352B] dark:bg-[#1E271F]">
            <UserAvatar user={user} size="md" />
            <div className="min-w-0 flex-1">
              <div className="truncate font-brand text-base font-black text-[#1C1F1A] dark:text-white">
                {user?.name}
              </div>
              <span className="inline-block rounded-full bg-[#DCFCE7] px-2 py-0.5 text-[10px] font-extrabold text-[#166534]">
                {roleLabel}
              </span>
              <div className="mt-0.5 truncate text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">
                {user?.email || (user?.phone ? `+91 ${user.phone}` : '')}
              </div>
            </div>
          </div>

          {/* Role Hub Quick Link if Seller / Rider */}
          {user?.role === 'seller' || user?.role === 'restaurant' ? (
            <Link
              to="/seller"
              className="flex items-center justify-between rounded-2xl border border-[#BBF7D0] bg-[#F0FDF4] px-4 py-3 text-xs font-extrabold text-[#166534] hover:bg-[#DCFCE7]"
            >
              <span className="inline-flex items-center gap-2">
                <Store className="h-4 w-4" /> Open Seller Hub
              </span>
              <ChevronRight className="h-4 w-4" />
            </Link>
          ) : null}

          {user?.role === 'delivery' ? (
            <Link
              to="/rider"
              className="flex items-center justify-between rounded-2xl border border-[#BBF7D0] bg-[#F0FDF4] px-4 py-3 text-xs font-extrabold text-[#166534] hover:bg-[#DCFCE7]"
            >
              <span className="inline-flex items-center gap-2">
                <Bike className="h-4 w-4" /> Open Rider Hub
              </span>
              <ChevronRight className="h-4 w-4" />
            </Link>
          ) : null}

          {/* Settings Navigation List */}
          <div className="overflow-hidden rounded-2xl border border-[#EAE4D6] bg-white shadow-2xs divide-y divide-[#F3EFE6] dark:border-[#2A352B] dark:bg-[#1E271F] dark:divide-[#273128]">
            {MENU_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectItem(item.id)}
                  className={`flex w-full items-center gap-3 px-4 py-3 text-left transition ${
                    isActive
                      ? 'bg-[#F0FDF4] border-l-4 border-l-[#166534] dark:bg-[#182B1C]'
                      : 'hover:bg-[#FAF8F2] dark:hover:bg-[#232D24]'
                  }`}
                >
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${item.badgeBg}`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div
                      className={`text-sm font-extrabold ${
                        isActive ? 'text-[#166534] dark:text-[#86EFAC]' : 'text-[#1C1F1A] dark:text-white'
                      }`}
                    >
                      {item.label}
                    </div>
                    <div className="truncate text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">
                      {item.sub}
                    </div>
                  </div>
                  <ChevronRight
                    className={`h-4 w-4 shrink-0 ${
                      isActive ? 'text-[#166534]' : 'text-[#9CA3AF]'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Logout Button */}
          <button
            type="button"
            onClick={() => setShowLogoutModal(true)}
            className="flex w-full items-center justify-center gap-2 rounded-2xl border border-[#F5C2C2] bg-[#FDECEC] px-4 py-3 text-sm font-extrabold text-[#B91C1C] transition hover:bg-[#FADADA]"
          >
            <LogOut className="h-4 w-4" /> Logout
          </button>
        </aside>

        {/* RIGHT PANE: Live Content of Clicked Setting */}
        <section
          className={`lg:col-span-8 ${
            mobileShowDetail ? 'block' : 'hidden lg:block'
          }`}
        >
          <div className="rounded-3xl border border-[#EAE4D6] bg-white p-5 shadow-xs sm:p-7 dark:border-[#2A352B] dark:bg-[#1E271F]">
            {/* Mobile Back-to-Menu bar */}
            <button
              type="button"
              onClick={handleMobileBack}
              className="mb-4 inline-flex items-center gap-1.5 text-xs font-extrabold text-[#166534] lg:hidden"
            >
              <ArrowLeft className="h-4 w-4" /> Back to Settings Menu
            </button>

            {isDirty && activeId === 'profile' ? (
              <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-[11px] font-bold text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-300">
                Unsaved changes — neeche Save button dabana na bhulein.
              </div>
            ) : null}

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

            {renderRightPanel()}
          </div>
        </section>
      </div>

      {/* Logout Confirmation Modal */}
      {showLogoutModal ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm space-y-4 rounded-3xl border border-[#EAE4D6] bg-white p-6 shadow-xl dark:border-[#2A352B] dark:bg-[#1E271F]">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FDECEC] text-[#B91C1C]">
                <LogOut className="h-5 w-5" />
              </span>
              <div>
                <h3 className="font-brand text-lg font-black text-[#1C1F1A] dark:text-white">
                  Logout karein?
                </h3>
                <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                  Kya aap apne Gharwanta account se sign out karna chahte hain?
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowLogoutModal(false)}
                className="rounded-xl border border-[#DFDAD0] px-4 py-2 text-xs font-bold text-[#374151] dark:border-[#2C372D] dark:text-[#E5E7EB]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleLogoutConfirmed}
                className="rounded-xl bg-[#B91C1C] px-4 py-2 text-xs font-bold text-white hover:bg-red-800"
              >
                Yes, Logout
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

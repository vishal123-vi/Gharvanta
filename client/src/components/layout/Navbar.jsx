import {
  Bike,
  Home,
  Info,
  LogOut,
  Menu,
  Package,
  Phone,
  Search,
  Settings,
  ShoppingCart,
  Store,
  Truck,
  User,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import gharwantaLogo from '../../assets/gharwanta-logo.jpg';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { UserAvatar } from '../common/UserAvatar';

const NAV_LINKS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/products', label: 'Products', icon: Store },
  { to: '/about', label: 'About Us', icon: Info },
  { to: '/delivery', label: 'Delivery', icon: Truck },
  { to: '/contact', label: 'Contact', icon: Phone },
];

export function Navbar() {
  const { user, logout, openAuthModal } = useAuth();
  const { summary } = useCart();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setMobileMenuOpen(false);
    navigate(q ? `/products?search=${encodeURIComponent(q)}` : '/products');
  };

  const navLinkClass = ({ isActive }) =>
    `inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[13.5px] font-semibold transition ${
      isActive
        ? 'bg-[#E8F5E9] text-[#166534] font-bold'
        : 'text-[#374151] hover:bg-[#F5F4EF] hover:text-[#166534]'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-[#EAE6DA] bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          <img
            src={gharwantaLogo}
            alt="Gharwanta"
            className="h-11 w-11 rounded-full border border-[#E5DEC9] object-cover shadow-xs"
          />
          <div>
            <div className="font-brand text-xl font-black tracking-tight text-[#166534] leading-none">
              Gharwanta
            </div>
            <div className="mt-0.5 text-[11px] font-semibold text-[#B45309]">
              Apne Ghar Ka, Apno Ke Liye
            </div>
          </div>
        </Link>

        {/* Center Desktop Nav */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-1">
          {NAV_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink key={item.to} to={item.to} end={item.end} className={navLinkClass}>
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          <form onSubmit={handleSearch} className="hidden xl:block">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Pickle, Papad..."
                className="w-48 rounded-full border border-[#E5E3DB] bg-[#F7F6F2] py-2 pl-9 pr-3.5 text-xs font-medium text-[#1F2937] placeholder:text-[#9CA3AF] outline-none focus:border-[#166534] focus:bg-white"
              />
            </div>
          </form>

          <Link
            to="/cart"
            aria-label="Shopping Cart"
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-full text-[#374151] hover:bg-[#F3F4F6]"
          >
            <ShoppingCart className="h-5 w-5" />
            <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#DC2626] px-1 text-[10px] font-extrabold text-white">
              {summary.totalCount}
            </span>
          </Link>

          {user ? (
            <div className="hidden sm:flex items-center gap-2">
              {user.role === 'seller' || user.role === 'restaurant' ? (
                <Link
                  to="/seller"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#166534] px-3.5 py-2 text-xs font-extrabold text-white shadow-xs hover:bg-[#14532D]"
                >
                  <Store className="h-3.5 w-3.5" />
                  Seller Hub
                </Link>
              ) : null}
              {user.role === 'delivery' ? (
                <Link
                  to="/rider"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#166534] px-3.5 py-2 text-xs font-extrabold text-white shadow-xs hover:bg-[#14532D]"
                >
                  <Bike className="h-3.5 w-3.5" />
                  Rider Hub
                </Link>
              ) : null}
              <Link
                to="/orders"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#D1D5DB] px-3.5 py-2 text-xs font-bold text-[#374151] hover:bg-[#F9FAFB]"
              >
                <Package className="h-3.5 w-3.5 text-[#166534]" />
                Orders
              </Link>
              <Link
                to="/welcome"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F5E9] py-1 pl-1.5 pr-3.5 text-xs font-bold text-[#166534]"
              >
                <UserAvatar user={user} size="xs" />
                {user.name.split(' ')[0]}
              </Link>
              <Link
                to="/settings"
                aria-label="Settings"
                className="rounded-full p-2 text-[#4B5563] hover:bg-[#F3F4F6] hover:text-[#166534]"
              >
                <Settings className="h-4 w-4" />
              </Link>
              <button
                type="button"
                onClick={logout}
                aria-label="Logout"
                className="rounded-full p-2 text-[#6B7280] hover:bg-red-50 hover:text-red-600"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <button
                type="button"
                onClick={() => openAuthModal('login')}
                className="rounded-full border border-[#1C1F1A]/30 bg-white px-4 py-2 text-xs font-bold text-[#1C1F1A] transition hover:border-[#166534] hover:text-[#166534]"
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => openAuthModal('register')}
                className="rounded-full bg-[#166534] px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#14532D]"
              >
                Register
              </button>
            </div>
          )}

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle Menu"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E5E3DB] text-[#1F2937] lg:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen ? (
        <div className="border-t border-[#EAE6DA] bg-white px-4 py-4 space-y-3 lg:hidden">
          <form onSubmit={handleSearch}>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Pickle, Papad, Masale..."
                className="w-full rounded-full border border-[#E5E3DB] bg-[#F7F6F2] py-2.5 pl-9 pr-4 text-sm outline-none focus:border-[#166534]"
              />
            </div>
          </form>

          <div className="grid grid-cols-2 gap-2">
            {NAV_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileMenuOpen(false)}
                  className={navLinkClass}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
            <NavLink
              to="/orders"
              onClick={() => setMobileMenuOpen(false)}
              className={navLinkClass}
            >
              <Package className="h-4 w-4" />
              <span>Track Orders</span>
            </NavLink>
          </div>

          <div className="flex gap-2 pt-1 sm:hidden">
            {user ? (
              <>
                {user.role === 'seller' || user.role === 'restaurant' ? (
                  <Link
                    to="/seller"
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-full bg-[#166534] px-4 py-2.5 text-center text-xs font-extrabold text-white"
                  >
                    Seller Hub
                  </Link>
                ) : null}
                {user.role === 'delivery' ? (
                  <Link
                    to="/rider"
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-full bg-[#166534] px-4 py-2.5 text-center text-xs font-extrabold text-white"
                  >
                    Rider Hub
                  </Link>
                ) : null}
                <Link
                  to="/welcome"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 rounded-full bg-[#E8F5E9] py-2.5 text-center text-xs font-bold text-[#166534]"
                >
                  {user.name}
                </Link>
                <Link
                  to="/settings"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-full border border-[#D1D5DB] px-3.5 py-2.5 text-xs font-bold text-[#374151]"
                >
                  Settings
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setMobileMenuOpen(false);
                  }}
                  className="rounded-full border border-red-200 px-4 py-2.5 text-xs font-bold text-red-700"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openAuthModal('login');
                  }}
                  className="flex-1 rounded-full border border-[#1C1F1A]/30 py-2.5 text-center text-xs font-bold text-[#1C1F1A]"
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openAuthModal('register');
                  }}
                  className="flex-1 rounded-full bg-[#166534] py-2.5 text-center text-xs font-bold text-white"
                >
                  Register
                </button>
              </>
            )}
          </div>
        </div>
      ) : null}
    </header>
  );
}

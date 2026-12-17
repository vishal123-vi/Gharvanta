import { Search, ShoppingBag, ShieldCheck, User } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

export function TopHeader() {
  const { user, isAdmin } = useAuth();
  const { summary } = useCart();
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    navigate(trimmed ? `/products?search=${encodeURIComponent(trimmed)}` : '/products');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-amber-200/80 bg-white/95 backdrop-blur">
      <div className="mx-auto max-w-6xl px-3 py-2.5 sm:px-6">
        <div className="flex items-center justify-between gap-3">
          <Link to="/" className="flex items-center gap-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-600 text-xl text-white shadow-sm">
              🏺
            </span>
            <div>
              <div className="text-lg font-extrabold tracking-tight text-amber-950 leading-none">
                Gharvanta
              </div>
              <div className="text-[11px] font-medium text-amber-700">
                Ghar Ka Shuddh Samaan
              </div>
            </div>
          </Link>

          <form onSubmit={handleSearch} className="hidden flex-1 max-w-md md:flex">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Achar, papad, masale ya laddu khojein..."
                className="w-full rounded-xl border border-amber-200 bg-amber-50/50 py-2 pl-9 pr-4 text-sm text-stone-800 outline-none focus:border-amber-500 focus:bg-white"
              />
            </div>
          </form>

          <nav className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/products"
              className="hidden rounded-lg px-3 py-2 text-sm font-semibold text-stone-700 hover:bg-amber-50 sm:inline-block"
            >
              Saara Samaan
            </Link>
            <Link
              to="/orders"
              className="hidden rounded-lg px-3 py-2 text-sm font-semibold text-stone-700 hover:bg-amber-50 sm:inline-block"
            >
              Orders
            </Link>
            {isAdmin && (
              <Link
                to="/admin"
                className="inline-flex items-center gap-1 rounded-lg bg-stone-900 px-2.5 py-2 text-xs font-semibold text-white hover:bg-stone-800"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Admin
              </Link>
            )}
            <Link
              to={user ? '/account' : '/login'}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 px-2.5 py-2 text-xs font-semibold text-stone-700 hover:bg-amber-50 sm:text-sm"
            >
              <User className="h-4 w-4 text-amber-700" />
              <span className="hidden sm:inline">{user ? user.name.split(' ')[0] : 'Login'}</span>
            </Link>
            <Link
              to="/cart"
              className="relative inline-flex items-center gap-1.5 rounded-xl bg-amber-600 px-3 py-2 text-sm font-bold text-white shadow-sm hover:bg-amber-700"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline">Cart</span>
              {summary.totalCount > 0 && (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1 text-xs font-extrabold text-amber-700">
                  {summary.totalCount}
                </span>
              )}
            </Link>
          </nav>
        </div>

        {/* Mobile search bar right below brand row for easy thumb reach */}
        <form onSubmit={handleSearch} className="mt-2.5 md:hidden">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Achar, papad, masale, mithai khojein..."
              className="w-full rounded-xl border border-amber-200 bg-amber-50/60 py-2.5 pl-10 pr-4 text-sm text-stone-900 outline-none focus:border-amber-600 focus:bg-white"
            />
          </div>
        </form>
      </div>
    </header>
  );
}

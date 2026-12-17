import { Grid, Home, Package, ShoppingCart, User } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

export function BottomNav() {
  const { user } = useAuth();
  const { summary } = useCart();

  const linkClass = ({ isActive }) =>
    `relative flex flex-1 flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-semibold transition-colors ${
      isActive ? 'text-amber-700' : 'text-stone-500 hover:text-stone-800'
    }`;

  return (
    <nav
      aria-label="Mobile Navigation"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-amber-200 bg-white/95 backdrop-blur md:hidden"
    >
      <div className="mx-auto flex max-w-md items-stretch justify-around px-1 pb-safe">
        <NavLink to="/" end className={linkClass}>
          <Home className="h-5 w-5" />
          <span>Home</span>
        </NavLink>
        <NavLink to="/products" className={linkClass}>
          <Grid className="h-5 w-5" />
          <span>Samaan</span>
        </NavLink>
        <NavLink to="/cart" className={linkClass}>
          <div className="relative">
            <ShoppingCart className="h-5 w-5" />
            {summary.totalCount > 0 && (
              <span className="absolute -right-2.5 -top-1.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-600 px-1 text-[10px] font-bold text-white">
                {summary.totalCount}
              </span>
            )}
          </div>
          <span>Cart</span>
        </NavLink>
        <NavLink to="/orders" className={linkClass}>
          <Package className="h-5 w-5" />
          <span>Orders</span>
        </NavLink>
        <NavLink to={user ? '/account' : '/login'} className={linkClass}>
          <User className="h-5 w-5" />
          <span>{user ? 'Account' : 'Login'}</span>
        </NavLink>
      </div>
    </nav>
  );
}

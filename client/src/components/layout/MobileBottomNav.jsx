import { Grid, Home, Settings, ShoppingCart } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

/**
 * Mobile-only bottom navigation bar matching the Gharwanta app layout.
 */
export function MobileBottomNav() {
  const { user, openAuthModal } = useAuth();
  const { summary } = useCart();

  const itemClass = ({ isActive }) =>
    `relative flex flex-1 flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-bold transition ${
      isActive ? 'text-[#166534]' : 'text-[#4B5563] hover:text-[#166534]'
    }`;

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#E5E2D7] bg-white/95 backdrop-blur md:hidden dark:border-[#2A332B] dark:bg-[#171E18]/95"
    >
      <div className="mx-auto flex max-w-md items-stretch justify-around px-2">
        <NavLink to="/" end className={itemClass}>
          {({ isActive }) => (
            <>
              <Home className="h-5 w-5" />
              <span>Home</span>
              {isActive ? <span className="mt-0.5 h-0.5 w-8 rounded-full bg-[#166534]" /> : null}
            </>
          )}
        </NavLink>

        <NavLink to="/products" className={itemClass}>
          {({ isActive }) => (
            <>
              <Grid className="h-5 w-5" />
              <span>Categories</span>
              {isActive ? <span className="mt-0.5 h-0.5 w-8 rounded-full bg-[#166534]" /> : null}
            </>
          )}
        </NavLink>

        <NavLink to="/cart" className={itemClass}>
          {({ isActive }) => (
            <>
              <div className="relative">
                <ShoppingCart className="h-5 w-5" />
                {summary.totalCount > 0 ? (
                  <span className="absolute -right-2.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#DC2626] px-1 text-[10px] font-extrabold text-white">
                    {summary.totalCount}
                  </span>
                ) : null}
              </div>
              <span>Cart</span>
              {isActive ? <span className="mt-0.5 h-0.5 w-8 rounded-full bg-[#166534]" /> : null}
            </>
          )}
        </NavLink>

        {user ? (
          <NavLink to="/settings" className={itemClass}>
            {({ isActive }) => (
              <>
                <Settings className="h-5 w-5" />
                <span>Settings</span>
                {isActive ? (
                  <span className="mt-0.5 h-0.5 w-8 rounded-full bg-[#166534]" />
                ) : null}
              </>
            )}
          </NavLink>
        ) : (
          <button
            type="button"
            onClick={() => openAuthModal('login')}
            className="flex flex-1 flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-bold text-[#4B5563] hover:text-[#166534]"
          >
            <Settings className="h-5 w-5" />
            <span>Login</span>
          </button>
        )}
      </div>
    </nav>
  );
}

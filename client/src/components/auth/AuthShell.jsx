import { HeartHandshake, ShieldCheck, Sparkles } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

function GharvantaEmblem({ className = 'h-12 w-12' }) {
  return (
    <svg viewBox="0 0 120 120" fill="none" className={className} aria-hidden="true">
      <circle cx="60" cy="60" r="56" fill="#B45309" />
      <circle cx="60" cy="60" r="49" fill="#92400E" opacity="0.35" />
      <path
        d="M28 54L60 28L92 54"
        stroke="#FDE68A"
        strokeWidth="6.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M44 56H76L73 63C80 68 83 76 80 86C78 93 70 97 60 97C50 97 42 93 40 86C37 76 40 68 47 63L44 56Z"
        fill="#FFFBEB"
      />
      <rect x="42" y="51" width="36" height="7" rx="3.5" fill="#FDE68A" />
      <path d="M60 72C60 72 70 70 72 79C64 82 60 78 60 72Z" fill="#2F6F4E" />
      <path d="M60 75C60 75 51 73 49 81C56 84 60 80 60 75Z" fill="#4ADE80" />
    </svg>
  );
}

/**
 * Shared responsive authentication layout with brand showcase on desktop and focused card on mobile.
 */
export function AuthShell({ title, subtitle, children }) {
  const { pathname } = useLocation();
  const isLogin = pathname === '/login';

  return (
    <div className="min-h-screen bg-[#FBF6EE] text-stone-900 flex flex-col lg:flex-row">
      {/* Desktop Brand Panel */}
      <aside className="hidden lg:flex lg:w-[44%] flex-col justify-between bg-gradient-to-br from-amber-800 via-amber-900 to-stone-900 p-10 text-amber-50 relative overflow-hidden">
        <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-amber-500/20 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-emerald-500/10 blur-2xl" />

        <div className="relative flex items-center gap-3.5">
          <GharvantaEmblem className="h-12 w-12 drop-shadow" />
          <div>
            <div className="text-2xl font-black tracking-tight text-white">Gharvanta</div>
            <div className="text-xs font-medium text-amber-200/90">
              Made with Love, Delivered with Care.
            </div>
          </div>
        </div>

        <div className="relative space-y-6 my-auto py-8">
          <h2 className="text-3xl xl:text-4xl font-black leading-tight text-white">
            Pure Homemade Taste, Direct from Local Home Creators.
          </h2>
          <p className="text-sm leading-relaxed text-amber-100/85 max-w-md">
            Sign in or create your customer account to discover authentic homemade pickles,
            papads, fresh-ground spices, and traditional sweets.
          </p>

          <div className="space-y-3.5 pt-2">
            <div className="flex items-center gap-3 rounded-2xl bg-white/10 p-3.5 backdrop-blur-sm">
              <Sparkles className="h-5 w-5 text-amber-300 shrink-0" />
              <span className="text-sm font-semibold text-white">
                100% Authentic Homemade & Handmade Products
              </span>
            </div>
            <div className="flex items-center gap-3 rounded-2xl bg-white/10 p-3.5 backdrop-blur-sm">
              <HeartHandshake className="h-5 w-5 text-emerald-300 shrink-0" />
              <span className="text-sm font-semibold text-white">
                Supports Local Home Makers & Rural Artisans
              </span>
            </div>
            <div className="flex items-center gap-3 rounded-2xl bg-white/10 p-3.5 backdrop-blur-sm">
              <ShieldCheck className="h-5 w-5 text-amber-300 shrink-0" />
              <span className="text-sm font-semibold text-white">
                Secure Account with Mobile Number or Email
              </span>
            </div>
          </div>
        </div>

        <div className="relative text-xs text-amber-200/75">
          © {new Date().getFullYear()} Gharvanta Marketplace
        </div>
      </aside>

      {/* Main Auth Column */}
      <main className="flex-1 flex flex-col justify-center px-4 py-8 sm:px-8">
        <div className="mx-auto w-full max-w-md">
          {/* Mobile Brand Header */}
          <div className="mb-6 flex flex-col items-center text-center lg:hidden">
            <GharvantaEmblem className="h-14 w-14 shadow-sm rounded-full" />
            <div className="mt-2.5 text-2xl font-black tracking-tight text-amber-950">
              Gharvanta
            </div>
            <div className="text-xs font-semibold text-amber-800">
              Made with Love, Delivered with Care.
            </div>
          </div>

          {/* Switcher Pill */}
          <div className="mb-5 grid grid-cols-2 rounded-2xl border border-amber-200/80 bg-white p-1 shadow-xs">
            <Link
              to="/login"
              className={`rounded-xl py-2.5 text-center text-sm font-extrabold transition ${
                isLogin
                  ? 'bg-amber-700 text-white shadow-sm'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Login
            </Link>
            <Link
              to="/register"
              className={`rounded-xl py-2.5 text-center text-sm font-extrabold transition ${
                !isLogin
                  ? 'bg-amber-700 text-white shadow-sm'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Register
            </Link>
          </div>

          {/* Auth Card */}
          <div className="rounded-3xl border border-amber-200/90 bg-white p-6 shadow-xl shadow-amber-950/5 sm:p-8">
            <div className="mb-6">
              <h1 className="text-2xl font-black tracking-tight text-stone-900">{title}</h1>
              <p className="mt-1 text-sm text-stone-600">{subtitle}</p>
            </div>

            {children}
          </div>
        </div>
      </main>
    </div>
  );
}

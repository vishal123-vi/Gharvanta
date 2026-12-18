import { Link, useLocation } from 'react-router-dom';
import editorialPhoto from '../../assets/gharwanta-editorial.jpg';

function GharvantaMark() {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      className="h-8 w-8 shrink-0"
      aria-hidden="true"
    >
      <rect
        x="1.5"
        y="1.5"
        width="33"
        height="33"
        rx="6"
        stroke="#9E3B16"
        strokeWidth="1.5"
        fill="#FAF4EA"
      />
      <path
        d="M10 16.5L18 10L26 16.5"
        stroke="#9E3B16"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13 18.5H23L22.2 21C23.8 22.3 24.4 24.4 23.4 26.2C22.6 27.6 20.5 28.2 18 28.2C15.5 28.2 13.4 27.6 12.6 26.2C11.6 24.4 12.2 22.3 13.8 21L13 18.5Z"
        stroke="#1E1712"
        strokeWidth="1.5"
        fill="#EFE2CE"
      />
    </svg>
  );
}

/**
 * Editorial, photography-led authentication layout designed to feel like an authentic Indian food brand.
 */
export function AuthShell({ title, subtitle, children }) {
  const { pathname } = useLocation();
  const isLogin = pathname === '/login';

  return (
    <div className="min-h-screen bg-[#F6F0E6] text-[#1E1712] flex flex-col lg:grid lg:grid-cols-12">
      {/* Mobile Editorial Photo Strip */}
      <div className="relative h-44 w-full overflow-hidden border-b border-[#DFD2BE] sm:h-52 lg:hidden">
        <img
          src={editorialPhoto}
          alt="Ceramic pickle barnis, brass spice bowls, papad and besan laddu on a wooden kitchen table"
          className="h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1A120D]/65 via-transparent to-transparent" />
        <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between text-white">
          <span className="font-editorial text-xl font-semibold tracking-tight">
            Gharvanta
          </span>
          <span className="text-[11px] tracking-wide uppercase text-white/85">
            Rasoi Se Ghar Tak
          </span>
        </div>
      </div>

      {/* Desktop Left Editorial Photo Column */}
      <aside className="hidden lg:col-span-6 lg:flex lg:flex-col lg:p-5 bg-[#EDE4D5] border-r border-[#DFD2BE]">
        <div className="relative flex-1 overflow-hidden rounded-xl border border-[#D8C9B2]">
          <img
            src={editorialPhoto}
            alt="Ceramic pickle barnis, brass spice bowls, papad and besan laddu on a wooden kitchen table"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1A120C]/80 via-[#1A120C]/15 to-transparent" />

          <div className="absolute top-5 left-5 rounded-md bg-[#FAF4EA]/95 px-3 py-1.5 text-[11px] font-semibold tracking-[0.14em] uppercase text-[#5E4B3C] border border-[#DFD2BE]">
            Homemade Pantry • Est. 2026
          </div>

          <div className="absolute bottom-6 left-6 right-6 text-[#FAF5EC]">
            <p className="font-editorial text-2xl xl:text-[26px] leading-snug font-medium">
              &ldquo;Dhoop me sukha papad, barni ka achar aur ghar ki kooti haldi — har
              packet me ek rasoi ki kahani.&rdquo;
            </p>
            <div className="mt-3 flex items-center gap-3 text-xs text-[#E7D8C3]">
              <span>Achar</span>
              <span aria-hidden="true">•</span>
              <span>Papad</span>
              <span aria-hidden="true">•</span>
              <span>Masale</span>
              <span aria-hidden="true">•</span>
              <span>Mithai</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Form Column */}
      <main className="lg:col-span-6 flex flex-1 flex-col justify-between px-5 py-7 sm:px-10 lg:px-14 xl:px-20">
        {/* Top Wordmark + Route Tabs */}
        <header className="mx-auto w-full max-w-[420px] flex items-center justify-between border-b border-[#E3D7C4] pb-4">
          <Link to="/login" className="flex items-center gap-2.5">
            <GharvantaMark />
            <div>
              <div className="font-editorial text-xl font-semibold leading-none tracking-tight text-[#1E1712]">
                Gharvanta
              </div>
              <div className="mt-0.5 text-[11px] text-[#6E5C4D]">
                Ghar ka bana shuddh samaan
              </div>
            </div>
          </Link>

          <nav aria-label="Account navigation" className="flex items-center gap-5 text-sm">
            <Link
              to="/login"
              className={`pb-1 font-medium transition ${
                isLogin
                  ? 'border-b-2 border-[#9E3B16] text-[#1E1712] font-semibold'
                  : 'text-[#756456] hover:text-[#1E1712]'
              }`}
            >
              Sign in
            </Link>
            <Link
              to="/register"
              className={`pb-1 font-medium transition ${
                !isLogin
                  ? 'border-b-2 border-[#9E3B16] text-[#1E1712] font-semibold'
                  : 'text-[#756456] hover:text-[#1E1712]'
              }`}
            >
              Register
            </Link>
          </nav>
        </header>

        {/* Centered Editorial Form */}
        <div className="mx-auto w-full max-w-[420px] my-auto py-8">
          <div className="mb-7">
            <h1 className="font-editorial text-3xl font-semibold tracking-tight text-[#1E1712]">
              {title}
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-[#645345]">{subtitle}</p>
          </div>

          {children}
        </div>

        {/* Quiet Footer */}
        <footer className="mx-auto w-full max-w-[420px] border-t border-[#E3D7C4] pt-4 flex items-center justify-between text-xs text-[#7D6C5E]">
          <span>Cash on Delivery available</span>
          <span>Gharvanta Rasoi</span>
        </footer>
      </main>
    </div>
  );
}

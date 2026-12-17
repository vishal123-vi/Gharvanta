import { Banknote, ShieldCheck, Truck } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="border-t border-amber-200 bg-amber-950 text-amber-100 pb-24 md:pb-8">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 border-b border-amber-800/70 pb-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-amber-800/70 p-2.5">
              <Banknote className="h-5 w-5 text-amber-300" />
            </div>
            <div>
              <p className="font-bold text-white text-sm">Cash on Delivery (COD)</p>
              <p className="text-xs text-amber-200/80">Samaan milne par paise dein</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-amber-800/70 p-2.5">
              <Truck className="h-5 w-5 text-amber-300" />
            </div>
            <div>
              <p className="font-bold text-white text-sm">Gaon & Shahar Delivery</p>
              <p className="text-xs text-amber-200/80">₹499+ order par Free Delivery</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-amber-800/70 p-2.5">
              <ShieldCheck className="h-5 w-5 text-amber-300" />
            </div>
            <div>
              <p className="font-bold text-white text-sm">100% Ghar Ka Shuddh</p>
              <p className="text-xs text-amber-200/80">Bina milawat, taaza pack</p>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between text-xs text-amber-200/80">
          <p>© {new Date().getFullYear()} Gharvanta — Ghar Ka Bana Shuddh Samaan.</p>
          <div className="flex flex-wrap gap-4">
            <Link to="/products" className="hover:text-white">
              Products
            </Link>
            <Link to="/orders" className="hover:text-white">
              Track Order
            </Link>
            <Link to="/login" className="hover:text-white">
              Customer Login
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

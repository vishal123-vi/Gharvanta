import { Banknote, HelpCircle, Home, Info, Mail, Phone, ShieldCheck, Store, Truck } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import gharwantaLogo from '../../assets/gharwanta-logo.jpg';

export function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer className="bg-[#113D1C] text-[#E3EFE3]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-5">
          {/* Brand Column */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <img
                src={gharwantaLogo}
                alt="Gharwanta"
                className="h-11 w-11 rounded-full border border-white/25 object-cover"
              />
              <div>
                <div className="font-brand text-xl font-black text-white leading-none">
                  Gharwanta
                </div>
                <div className="text-[11px] font-semibold text-[#FCD34D]">
                  Apne Ghar Ka, Apno Ke Liye
                </div>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-[#C7DCC7]">
              Pure homemade Achar, Papad, Masale &amp; Mithai — direct from home kitchens to your doorstep.
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Gharwanta on Facebook"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-[#228B3B]"
              >
                <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
                  <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.7V4.9c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1V11H8v3h2.4v8h3.1Z" />
                </svg>
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Gharwanta on Instagram"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-[#228B3B]"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                </svg>
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Gharwanta on YouTube"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-[#228B3B]"
              >
                <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
                  <path d="M21.6 7.2a2.7 2.7 0 0 0-1.9-1.9C18 4.8 12 4.8 12 4.8s-6 0-7.7.5a2.7 2.7 0 0 0-1.9 1.9C2 8.9 2 12 2 12s0 3.1.4 4.8a2.7 2.7 0 0 0 1.9 1.9c1.7.5 7.7.5 7.7.5s6 0 7.7-.5a2.7 2.7 0 0 0 1.9-1.9c.4-1.7.4-4.8.4-4.8s0-3.1-.4-4.8ZM10 15.1V8.9l5.2 3.1-5.2 3.1Z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-extrabold text-white">Quick Links</h3>
            <ul className="mt-3 space-y-2 text-xs text-[#C7DCC7]">
              <li>
                <Link to="/" className="inline-flex items-center gap-2 hover:text-white">
                  <Home className="h-3.5 w-3.5 text-[#86EFAC]" /> Home
                </Link>
              </li>
              <li>
                <Link to="/products" className="inline-flex items-center gap-2 hover:text-white">
                  <Store className="h-3.5 w-3.5 text-[#86EFAC]" /> Products
                </Link>
              </li>
              <li>
                <Link to="/about" className="inline-flex items-center gap-2 hover:text-white">
                  <Info className="h-3.5 w-3.5 text-[#86EFAC]" /> About Us
                </Link>
              </li>
              <li>
                <Link to="/delivery" className="inline-flex items-center gap-2 hover:text-white">
                  <Truck className="h-3.5 w-3.5 text-[#86EFAC]" /> Delivery
                </Link>
              </li>
              <li>
                <Link to="/contact" className="inline-flex items-center gap-2 hover:text-white">
                  <Phone className="h-3.5 w-3.5 text-[#86EFAC]" /> Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Support */}
          <div>
            <h3 className="text-sm font-extrabold text-white">Customer Support</h3>
            <ul className="mt-3 space-y-2 text-xs text-[#C7DCC7]">
              <li>
                <Link to="/orders" className="inline-flex items-center gap-2 hover:text-white">
                  <HelpCircle className="h-3.5 w-3.5 text-[#86EFAC]" /> Track Orders / Help
                </Link>
              </li>
              <li className="inline-flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-[#86EFAC]" /> +91 98765 43210
              </li>
              <li className="inline-flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-[#86EFAC]" /> support@gharwanta.in
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h3 className="text-sm font-extrabold text-white">Newsletter</h3>
            <p className="mt-2 text-xs text-[#C7DCC7]">
              Get the latest homemade offers &amp; seasonal achar updates.
            </p>
            <form onSubmit={handleSubscribe} className="mt-3 flex overflow-hidden rounded-lg bg-white">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="min-w-0 flex-1 px-3 py-2 text-xs text-[#1C1F1A] outline-none"
              />
              <button
                type="submit"
                className="bg-[#228B3B] px-3 py-2 text-xs font-bold text-white hover:bg-[#1B7330]"
              >
                Subscribe
              </button>
            </form>
            {subscribed ? (
              <p className="mt-1.5 text-[11px] font-semibold text-[#86EFAC]">
                Dhanyawad! Subscribed for Gharwanta updates.
              </p>
            ) : null}
          </div>

          {/* Payments */}
          <div>
            <div className="rounded-xl border border-white/15 bg-white/5 p-3.5">
              <div className="flex items-center gap-2 text-xs font-bold text-white">
                <ShieldCheck className="h-4 w-4 text-[#FCD34D]" />
                Secure Payments
              </div>
              <p className="mt-1.5 text-[11px] text-[#C7DCC7]">
                Trusted Cash on Delivery across villages &amp; cities.
              </p>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                <span className="inline-flex items-center gap-1 rounded bg-[#166534] px-2 py-1 text-[10px] font-extrabold text-white">
                  <Banknote className="h-3 w-3" /> COD Active
                </span>
                <span className="rounded bg-white/15 px-2 py-1 text-[10px] font-bold text-[#E5E7EB]">
                  UPI (Soon)
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Legal Strip */}
      <div className="border-t border-white/10 bg-[#0C2E14]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-3 text-[11px] text-[#B6D0B6] sm:flex-row sm:px-6">
          <div className="flex items-center gap-3">
            <Link to="/delivery" className="hover:text-white">
              Delivery Policy
            </Link>
            <span>|</span>
            <Link to="/contact" className="hover:text-white">
              Terms &amp; Conditions
            </Link>
          </div>
          <div>© {new Date().getFullYear()} Gharwanta. All Rights Reserved.</div>
          <div>Made with ❤️ in India</div>
        </div>
      </div>
    </footer>
  );
}

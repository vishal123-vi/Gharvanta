import { FileText, HeartHandshake, RefreshCcw, Shield, Sparkles } from 'lucide-react';
import { useState } from 'react';

const POLICIES = {
  terms: {
    title: 'Terms & Conditions',
    icon: FileText,
    body: [
      'Gharwanta connects buyers with independent homemade product makers (achar, papad, masale, mithai).',
      'Orders placed on Cash on Delivery must provide accurate village/city landmark details and reachable mobile numbers.',
      'Misuse of fake orders, abusive feedback, or unauthorized seller impersonation may result in account suspension.',
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    icon: Shield,
    body: [
      'We store only your profile name, mobile number, email, delivery addresses, and order history to deliver your orders reliably.',
      'Passwords are encrypted using salted hashing and never stored in plain text.',
      'You can export a full JSON copy of your account data or permanently delete your account anytime from Privacy & Security.',
    ],
  },
  refund: {
    title: 'Refund & Return Policy',
    icon: RefreshCcw,
    body: [
      'Orders can be cancelled before they enter Out for Delivery from the My Orders section.',
      'Because homemade food items are perishable, returns or refunds apply within 48 hours of delivery for damaged, leaked, or wrong items.',
      'Verified refunds are settled to your original UPI/payment method or bank account within 3–5 business days.',
    ],
  },
};

export function AboutPanel() {
  const [policyTab, setPolicyTab] = useState('terms');
  const activePolicy = POLICIES[policyTab];
  const PolicyIcon = activePolicy.icon;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFECE4] pb-4 dark:border-[#2C372D]">
        <div>
          <h2 className="font-brand text-xl font-black text-[#1C1F1A] dark:text-white">
            About Gharwanta
          </h2>
          <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
            Apne Ghar Ka, Apno Ke Liye — Desi swad, shuddh aur ghar jaisa bharosa.
          </p>
        </div>
        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-black text-[#166534] dark:bg-emerald-950/60 dark:text-emerald-300">
          Version v1.0.0
        </span>
      </div>

      {/* Brand Story */}
      <div className="rounded-2xl border border-[#E8E3D9] bg-[#FAF9F5] p-5 dark:border-[#2C372D] dark:bg-[#141A15]">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#166534] text-white">
            <HeartHandshake className="h-5 w-5" />
          </span>
          <div>
            <h3 className="text-sm font-black text-[#1C1F1A] dark:text-white">Our Brand Story</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#4B5563] dark:text-[#D1D5DB]">
              Gharwanta gaon aur chhote shaharon ki gharelu mahilaon aur local creators ko seedha
              grahakon se jodta hai. Bina kisi factory preservatives ke dadi-nani ke haath ka banaya
              aam ka achar, moong papad, koota hua masala aur desi mithai ab har ghar tak aasani se
              pahunchti hai.
            </p>
          </div>
        </div>
      </div>

      {/* Policy Tabs */}
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          {Object.entries(POLICIES).map(([key, item]) => (
            <button
              key={key}
              type="button"
              onClick={() => setPolicyTab(key)}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                policyTab === key
                  ? 'bg-[#166534] text-white'
                  : 'border border-[#E8E3D9] bg-[#FAF9F5] text-[#374151] hover:border-[#166534] dark:border-[#2C372D] dark:bg-[#141A15] dark:text-[#D1D5DB]'
              }`}
            >
              {item.title}
            </button>
          ))}
        </div>

        <div className="rounded-2xl border border-[#E8E3D9] bg-[#FAF9F5] p-4 dark:border-[#2C372D] dark:bg-[#141A15]">
          <div className="mb-2.5 flex items-center gap-2 text-sm font-bold text-[#1C1F1A] dark:text-white">
            <PolicyIcon className="h-4 w-4 text-[#166534] dark:text-emerald-400" />
            {activePolicy.title}
          </div>
          <ul className="space-y-2 text-xs leading-relaxed text-[#4B5563] dark:text-[#D1D5DB]">
            {activePolicy.body.map((line) => (
              <li key={line} className="flex items-start gap-2">
                <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#166534] dark:text-emerald-400" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Social Media Links */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E8E3D9] bg-[#FAF9F5] p-4 dark:border-[#2C372D] dark:bg-[#141A15]">
        <p className="text-xs font-bold text-[#1C1F1A] dark:text-white">
          Connect with Gharwanta Community
        </p>
        <div className="flex flex-wrap gap-2">
          {[
            { label: 'Instagram', href: 'https://instagram.com' },
            { label: 'Facebook', href: 'https://facebook.com' },
            { label: 'YouTube', href: 'https://youtube.com' },
          ].map((social) => (
            <a
              key={social.label}
              href={social.href}
              target="_blank"
              rel="noreferrer"
              className="rounded-full border border-[#DFDAD0] bg-white px-3.5 py-1.5 text-xs font-bold text-[#166534] hover:border-[#166534] dark:border-[#2C372D] dark:bg-[#1E271F] dark:text-emerald-300"
            >
              {social.label}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}

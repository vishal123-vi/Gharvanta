import { Mail, MapPin, Phone } from 'lucide-react';
import { useState } from 'react';

export function ContactPage() {
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="grid grid-cols-1 gap-6 rounded-3xl border border-[#EAE4D6] bg-white p-6 shadow-xs md:grid-cols-2 md:p-8">
        <div>
          <h1 className="font-brand text-3xl font-black text-[#1C1F1A]">Contact Gharwanta</h1>
          <p className="mt-2 text-sm text-[#4B5563]">
            Have questions about bulk homemade orders, becoming a home seller, or delivery?
          </p>

          <div className="mt-6 space-y-3 text-sm text-[#374151]">
            <div className="flex items-center gap-3">
              <Phone className="h-4 w-4 text-[#166534]" />
              <span>+91 98765 43210 (9 AM – 8 PM)</span>
            </div>
            <div className="flex items-center gap-3">
              <Mail className="h-4 w-4 text-[#166534]" />
              <span>support@gharwanta.in</span>
            </div>
            <div className="flex items-center gap-3">
              <MapPin className="h-4 w-4 text-[#166534]" />
              <span>Varanasi, Uttar Pradesh, India</span>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            required
            placeholder="Your Name"
            className="w-full rounded-xl border border-[#E5E3DB] bg-[#FAF9F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#166534]"
          />
          <input
            required
            type="tel"
            placeholder="Mobile Number"
            className="w-full rounded-xl border border-[#E5E3DB] bg-[#FAF9F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#166534]"
          />
          <textarea
            required
            rows={3}
            placeholder="Your Message..."
            className="w-full rounded-xl border border-[#E5E3DB] bg-[#FAF9F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#166534]"
          />
          <button
            type="submit"
            className="w-full rounded-full bg-[#166534] py-2.5 text-sm font-extrabold text-white hover:bg-[#14532D]"
          >
            Send Message
          </button>
          {sent ? (
            <p className="text-xs font-bold text-[#166534]">
              Dhanyawad! Humari team jald aapse sampark karegi.
            </p>
          ) : null}
        </form>
      </div>
    </div>
  );
}

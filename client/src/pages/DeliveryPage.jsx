import { Banknote, MapPin, Truck } from 'lucide-react';
import { Link } from 'react-router-dom';

export function DeliveryPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 space-y-6">
      <div className="rounded-3xl border border-[#EAE4D6] bg-white p-6 shadow-xs sm:p-8">
        <h1 className="font-brand text-3xl font-black text-[#1C1F1A]">
          Fast &amp; Reliable Village &amp; City Delivery
        </h1>
        <p className="mt-2 text-sm text-[#4B5563]">
          We deliver directly to Gram, Post/Tehsil, and City pin codes with Cash on Delivery.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl bg-[#FAF8F2] p-4 border border-[#EAE4D6]">
            <Banknote className="h-5 w-5 text-[#166534]" />
            <h2 className="mt-2 text-sm font-extrabold text-[#1C1F1A]">Cash on Delivery</h2>
            <p className="mt-1 text-xs text-[#6B7280]">
              Pay cash only when your parcel reaches your doorstep. UPI coming soon.
            </p>
          </div>
          <div className="rounded-2xl bg-[#FAF8F2] p-4 border border-[#EAE4D6]">
            <Truck className="h-5 w-5 text-[#166534]" />
            <h2 className="mt-2 text-sm font-extrabold text-[#1C1F1A]">Free Delivery ₹499+</h2>
            <p className="mt-1 text-xs text-[#6B7280]">
              Flat ₹40 shipping on orders below ₹499; completely free above ₹499.
            </p>
          </div>
          <div className="rounded-2xl bg-[#FAF8F2] p-4 border border-[#EAE4D6]">
            <MapPin className="h-5 w-5 text-[#166534]" />
            <h2 className="mt-2 text-sm font-extrabold text-[#1C1F1A]">Landmark Friendly</h2>
            <p className="mt-1 text-xs text-[#6B7280]">
              Add your Gaon, Mandir/School landmark, and mobile for easy rider coordination.
            </p>
          </div>
        </div>

        <Link
          to="/orders"
          className="mt-6 inline-flex items-center rounded-full bg-[#166534] px-6 py-2.5 text-xs font-extrabold text-white"
        >
          Track an Existing Order →
        </Link>
      </div>
    </div>
  );
}

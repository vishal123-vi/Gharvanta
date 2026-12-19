import { HeartHandshake, Leaf, ShieldCheck } from 'lucide-react';
import bannerImg from '../assets/gharwanta-banner.jpg';

export function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 space-y-8">
      <div className="grid grid-cols-1 items-center gap-6 rounded-3xl border border-[#EAE4D6] bg-white p-6 shadow-xs md:grid-cols-2 md:p-8">
        <div>
          <span className="rounded-full bg-[#E8F5E9] px-3 py-1 text-xs font-bold text-[#166534]">
            About Gharwanta
          </span>
          <h1 className="font-brand mt-3 text-3xl font-black text-[#1C1F1A]">
            Apne Ghar Ka, Apno Ke Liye
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#4B5563]">
            Gharwanta connects families across villages and cities with authentic homemade
            Achar, Papad, Chakki Masale, and Desi Ghee Mithai made by local home makers —
            with zero artificial preservatives.
          </p>
        </div>
        <img
          src={bannerImg}
          alt="Gharwanta homemade products"
          className="h-64 w-full rounded-2xl object-cover"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#EAE4D6] bg-white p-5">
          <Leaf className="h-6 w-6 text-[#166534]" />
          <h2 className="mt-3 font-bold text-[#1C1F1A]">100% Natural Ingredients</h2>
          <p className="mt-1 text-xs text-[#6B7280]">
            Sun-dried papads, cold-pressed mustard oil pickles, and hand-sorted spices.
          </p>
        </div>
        <div className="rounded-2xl border border-[#EAE4D6] bg-white p-5">
          <HeartHandshake className="h-6 w-6 text-[#166534]" />
          <h2 className="mt-3 font-bold text-[#1C1F1A]">Supports Home Creators</h2>
          <p className="mt-1 text-xs text-[#6B7280]">
            Every order empowers rural women &amp; local home-kitchen entrepreneurs.
          </p>
        </div>
        <div className="rounded-2xl border border-[#EAE4D6] bg-white p-5">
          <ShieldCheck className="h-6 w-6 text-[#166534]" />
          <h2 className="mt-3 font-bold text-[#1C1F1A]">Hygienically Packed</h2>
          <p className="mt-1 text-xs text-[#6B7280]">
            Sealed food-grade jars &amp; packs built to stay fresh on every journey.
          </p>
        </div>
      </div>
    </div>
  );
}

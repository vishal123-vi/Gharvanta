import {
  ArrowRight,
  Banknote,
  HeartHandshake,
  Leaf,
  Mail,
  MapPin,
  PackageCheck,
  Phone,
  ShieldCheck,
  Star,
  Truck,
} from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';

const FEATURES = [
  {
    icon: Leaf,
    title: '100% Ghar Ka Shuddh',
    desc: 'Cold-pressed sarson tel, dhoop me sukhaye papad aur bina milawat ke masale.',
  },
  {
    icon: Banknote,
    title: 'Cash on Delivery (COD)',
    desc: 'Samaan haath me aane par hi cash dein — gaon aur shahar dono me uplabdh.',
  },
  {
    icon: Truck,
    title: 'Gaon & Shahar Delivery',
    desc: '₹499 se upar order par Free Delivery, landmark-friendly address ke saath.',
  },
  {
    icon: HeartHandshake,
    title: 'Local Creators Empowered',
    desc: 'Har order seedhe ghar ki mahilaon aur local rasoi creators ko support karta hai.',
  },
];

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Samaan & Pack Chunein',
    desc: 'Apna pasandida Achar, Papad, Masala ya Mithai aur 250g/500g/1kg pack select karein.',
  },
  {
    step: '02',
    title: 'Gaon ka Pata Daalein',
    desc: 'Naam, 10-digit mobile, Gaon/Mohalla, Landmark aur Pincode bharkar order book karein.',
  },
  {
    step: '03',
    title: 'Creator Taaza Pack Karega',
    desc: 'Aapka order ghar ki rasoi me pack hokar Gharwanta Rider ke saath niklega.',
  },
  {
    step: '04',
    title: 'Delivery Par Cash Dein',
    desc: 'Parcel check karke seedhe rider ko Cash on Delivery payment karein.',
  },
];

const TESTIMONIALS = [
  {
    name: 'Sunita Mishra',
    location: 'Varanasi, UP',
    product: 'Kachche Aam ka Desi Achar',
    quote:
      'Bilkul dadi ke haath jaisa swaad hai! Sarson tel aur masalon ki khushboo box kholte hi aa jati hai.',
  },
  {
    name: 'Rajesh Kumar',
    location: 'Chandauli (Gram)',
    product: 'Moong Urad Masala Papad',
    quote:
      'Gaon ke landmark address par time se delivery mil gayi aur COD hone se bharosa aur badh gaya.',
  },
  {
    name: 'Kavita Verma',
    location: 'Prayagraj, UP',
    product: 'Desi Ghee Besan Laddu',
    quote:
      'Tyohar ke liye 1kg laddu mangwaya tha — shuddh desi ghee aur taazi packing dekh kar sab khush ho gaye.',
  },
];

export function FeaturesSection() {
  return (
    <section className="border-t border-[#EAE3D2] bg-white py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto">
          <span className="rounded-full bg-[#E8F5E9] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#166534]">
            Why Gharwanta
          </span>
          <h2 className="font-brand mt-2.5 text-2xl font-black text-[#1C1F1A] sm:text-3xl">
            Ghar Ka Swaad, Bharose Ke Saath
          </h2>
          <p className="mt-1.5 text-sm text-[#6B7280]">
            Gaon aur shahar ke parivaron ke liye aasan, surakshit aur shuddh homemade marketplace.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-[#EAE4D6] bg-[#FAF8F2] p-5 transition hover:border-[#166534]/40 hover:shadow-sm"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#166534] text-white shadow-xs">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-base font-extrabold text-[#1C1F1A]">{item.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#57534E]">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function HowItWorksSection() {
  return (
    <section className="border-t border-[#EAE3D2] bg-[#FAF8F2] py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="rounded-full bg-[#FEF3C7] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#92400E]">
              About &amp; Process
            </span>
            <h2 className="font-brand mt-2 text-2xl font-black text-[#1C1F1A] sm:text-3xl">
              Ye Kaise Kaam Karta Hai?
            </h2>
            <p className="mt-1 max-w-xl text-sm text-[#57534E]">
              Gharwanta par bina jhanjhat ke 4 aasan steps me taaza ghar ka bana samaan mangwayein.
            </p>
          </div>
          <Link
            to="/about"
            className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#166534] hover:underline"
          >
            Read Our Full Story <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {HOW_IT_WORKS.map((item) => (
            <div
              key={item.step}
              className="relative rounded-2xl border border-[#EAE4D6] bg-white p-5 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <span className="font-brand text-2xl font-black text-[#166534]/25">
                  {item.step}
                </span>
                <PackageCheck className="h-4 w-4 text-[#166534]" />
              </div>
              <h3 className="mt-2.5 text-base font-extrabold text-[#1C1F1A]">{item.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#6B7280]">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function TestimonialsSection() {
  return (
    <section className="border-t border-[#EAE3D2] bg-white py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="text-center">
          <span className="rounded-full bg-[#E8F5E9] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#166534]">
            Customer Love
          </span>
          <h2 className="font-brand mt-2 text-2xl font-black text-[#1C1F1A] sm:text-3xl">
            Grahakon Ki Pasand
          </h2>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-4 md:grid-cols-3">
          {TESTIMONIALS.map((review) => (
            <div
              key={review.name}
              className="flex flex-col justify-between rounded-2xl border border-[#EAE4D6] bg-[#FAF8F2] p-5"
            >
              <div>
                <div className="flex items-center gap-1 text-[#F59E0B]">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star key={star} className="h-4 w-4 fill-[#F59E0B]" />
                  ))}
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[#292524]">
                  &ldquo;{review.quote}&rdquo;
                </p>
              </div>

              <div className="mt-4 border-t border-[#E6DFCF] pt-3">
                <div className="text-sm font-extrabold text-[#1C1F1A]">{review.name}</div>
                <div className="flex items-center justify-between text-[11px] text-[#6B7280]">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3 text-[#166534]" /> {review.location}
                  </span>
                  <span className="font-semibold text-[#166534]">{review.product}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ContactNewsletterSection() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <section className="border-t border-[#EAE3D2] bg-[#FAF8F2] py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-6 rounded-3xl border border-[#D4E6D4] bg-gradient-to-br from-[#F0F9F1] via-[#FAF8F2] to-[#FEF8E8] p-6 shadow-xs lg:grid-cols-2 lg:items-center lg:p-9">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#166534] px-3 py-1 text-[11px] font-bold text-white">
              <ShieldCheck className="h-3.5 w-3.5" /> Gharwanta Support
            </span>
            <h2 className="font-brand mt-3 text-2xl font-black text-[#1C1F1A] sm:text-3xl">
              Koi Sawal Hai Ya Bulk Order Chahiye?
            </h2>
            <p className="mt-1.5 text-sm text-[#4B5563]">
              Shaadi, tyohar ya home seller banne ke liye humari team se seedhe sampark karein.
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-4 text-xs font-bold text-[#1C1F1A]">
              <span className="inline-flex items-center gap-1.5">
                <Phone className="h-4 w-4 text-[#166534]" /> +91 98765 43210
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Mail className="h-4 w-4 text-[#166534]" /> support@gharwanta.in
              </span>
            </div>

            <Link
              to="/contact"
              className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#166534] bg-white px-5 py-2.5 text-xs font-extrabold text-[#166534] hover:bg-[#E8F5E9]"
            >
              Contact Page Kholein <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="rounded-2xl border border-[#EAE4D6] bg-white p-5 shadow-xs">
            <h3 className="font-brand text-lg font-black text-[#1C1F1A]">
              Naye Achar &amp; Seasonal Offers Paayein
            </h3>
            <p className="mt-1 text-xs text-[#6B7280]">
              Apna email daalein — jab naya taaza batch taiyaar hoga tab aapko sabse pehle pata
              chalega.
            </p>
            <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-2.5 sm:flex-row">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                className="flex-1 rounded-full border border-[#E5E3DB] bg-[#FAF9F5] px-4 py-2.5 text-sm outline-none focus:border-[#166534] focus:bg-white"
              />
              <button
                type="submit"
                className="min-h-[44px] rounded-full bg-[#166534] px-6 text-xs font-extrabold text-white hover:bg-[#14532D]"
              >
                Subscribe
              </button>
            </form>
            {subscribed ? (
              <p className="mt-2 text-xs font-bold text-[#166534]">
                ✓ Dhanyawad! Aapko Gharwanta updates milte rahenge.
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}

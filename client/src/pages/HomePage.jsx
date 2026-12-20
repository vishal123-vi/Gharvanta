import { ArrowRight, Banknote, Leaf, ShieldCheck, Truck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { productApi } from '../api/productApi';
import heroAcharImg from '../assets/hero-achar.jpg';
import jarChilliImg from '../assets/jar-chilli.jpg';
import {
  ContactNewsletterSection,
  FeaturesSection,
  HowItWorksSection,
  TestimonialsSection,
} from '../components/home/HomeSections';
import { ProductCard } from '../components/product/ProductCard';

export function HomePage() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    productApi
      .getCategories()
      .then((res) => setCategories(res.categories || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    productApi
      .getProducts({
        category: selectedCategory !== 'all' ? selectedCategory : undefined,
        limit: 8,
      })
      .then((res) => {
        if (active) setProducts(res.products || []);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selectedCategory]);

  const displayedProducts = products.slice(0, 4);

  return (
    <div className="bg-[#FAF8F2]">
      {/* Sunlit Hero Banner matching the mockup */}
      <section className="relative overflow-hidden border-b border-[#EAE3D2]">
        <img
          src={heroAcharImg}
          alt="Desi Mango Achar jar, clay bowl, raw green mangoes and spices"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#FAF6E8]/95 via-[#FAF6E8]/75 to-transparent lg:via-[#FAF6E8]/45" />

        <div className="relative mx-auto flex max-w-7xl flex-col justify-between gap-6 px-4 py-10 sm:px-6 lg:flex-row lg:items-center lg:py-16">
          {/* Left Hero Copy */}
          <div className="max-w-lg">
            <h1 className="font-brand text-4xl font-black leading-[1.08] tracking-tight sm:text-5xl">
              <span className="text-[#166534]">Desi Achar</span>
              <br />
              <span className="text-[#9A3B12]">Ab Ghar Tak!</span>
            </h1>

            <p className="mt-2.5 font-serif text-xl italic font-semibold text-[#2E312B] sm:text-2xl">
              Swad bhi, Sehat bhi...
            </p>
            <p className="mt-2 max-w-md text-sm text-[#4B5563]">
              Dadi-Nani ki rasoi se taaza achar, dhoop me sukhe papad, chakki masale aur desi ghee
              mithai — Cash on Delivery ke saath.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                to="/products"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#166534] px-7 text-sm font-extrabold text-white shadow-md shadow-green-950/20 transition hover:bg-[#14532D]"
              >
                Shop Now
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/orders"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-[#166534]/30 bg-white/90 px-5 text-sm font-bold text-[#166534] hover:bg-white"
              >
                <Banknote className="h-4 w-4" />
                Cash on Delivery
              </Link>
            </div>
          </div>

          {/* Right Floating Trust Badges */}
          <div className="flex flex-row flex-wrap gap-2.5 lg:flex-col lg:items-end">
            <div className="flex items-center gap-3 rounded-2xl border border-white/80 bg-white/95 px-4 py-2.5 shadow-sm backdrop-blur-xs lg:w-52">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E8F5E9] text-[#166534]">
                <Leaf className="h-4 w-4" />
              </span>
              <span className="text-xs font-extrabold text-[#1C1F1A]">100% Natural</span>
            </div>

            <div className="flex items-center gap-3 rounded-2xl border border-white/80 bg-white/95 px-4 py-2.5 shadow-sm backdrop-blur-xs lg:w-52">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E8F5E9] text-[#166534]">
                <ShieldCheck className="h-4 w-4" />
              </span>
              <span className="text-xs font-extrabold text-[#1C1F1A]">Safe &amp; Hygienic</span>
            </div>

            <div className="flex items-center gap-3 rounded-2xl border border-white/80 bg-white/95 px-4 py-2.5 shadow-sm backdrop-blur-xs lg:w-52">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E8F5E9] text-[#166534]">
                <Truck className="h-4 w-4" />
              </span>
              <span className="text-xs font-extrabold text-[#1C1F1A]">Fast Delivery</span>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Products Section */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="text-center">
          <h2 className="inline-flex items-center gap-2.5 font-brand text-2xl font-black text-[#1C1F1A] sm:text-3xl">
            <Leaf className="h-5 w-5 text-[#166534]" />
            <span>Our Popular Homemade Products</span>
            <Leaf className="h-5 w-5 -scale-x-100 text-[#166534]" />
          </h2>

          {/* Category Quick Tabs */}
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                selectedCategory === 'all'
                  ? 'bg-[#166534] text-white'
                  : 'border border-[#DFDAD0] bg-white text-[#374151] hover:border-[#166534]'
              }`}
            >
              All Items
            </button>
            {categories.map((cat) => (
              <button
                key={cat._id}
                type="button"
                onClick={() => setSelectedCategory(cat.slug)}
                className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                  selectedCategory === cat.slug
                    ? 'bg-[#166534] text-white'
                    : 'border border-[#DFDAD0] bg-white text-[#374151] hover:border-[#166534]'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {[1, 2, 3, 4, 5].map((n) => (
              <div
                key={n}
                className="h-80 animate-pulse rounded-2xl border border-[#EAE4D6] bg-white"
              />
            ))}
          </div>
        ) : error ? (
          <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-center text-sm text-red-700">
            {error}
          </div>
        ) : (
          <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {displayedProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}

            {/* Golden Promo Banner Card matching right side of mockup */}
            <div className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#F2D98D] bg-gradient-to-br from-[#FEF3C7] via-[#FDE68A] to-[#FCD34D] p-5 text-center shadow-xs">
              <div>
                <h3 className="font-brand text-xl font-black leading-snug text-[#451A03]">
                  Traditional Taste in Every Bite
                </h3>
                <p className="mt-1.5 text-xs font-semibold text-[#78350F]">
                  Achar, Papad, Masale &amp; Desi Ghee Mithai — Free Delivery ₹499+
                </p>
                <Link
                  to="/products"
                  className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#C25914] px-5 py-2.5 text-xs font-extrabold text-white shadow-sm hover:bg-[#9A3B12]"
                >
                  Order Now
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="mt-4 overflow-hidden rounded-xl bg-white/80 p-1.5">
                <img
                  src={jarChilliImg}
                  alt="Homemade traditional pickles"
                  className="mx-auto h-28 w-28 object-contain"
                />
              </div>
            </div>
          </div>
        )}

        <div className="mt-8 text-center">
          <Link
            to="/products"
            className="inline-flex items-center gap-2 rounded-full border border-[#166534] bg-white px-6 py-2.5 text-xs font-extrabold text-[#166534] hover:bg-[#E8F5E9]"
          >
            View All Homemade Products
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <FeaturesSection />
      <HowItWorksSection />
      <TestimonialsSection />
      <ContactNewsletterSection />
    </div>
  );
}

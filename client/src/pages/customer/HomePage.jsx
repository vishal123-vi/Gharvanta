import { ArrowRight, Banknote, CheckCircle2, Truck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { productApi } from '../../api/productApi';
import { ProductCard } from '../../components/product/ProductCard';
import { getCategoryVisual } from '../../utils/formatters';

export function HomePage() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadHome() {
      try {
        const [catRes, prodRes] = await Promise.all([
          productApi.getCategories(),
          productApi.getProducts({ limit: 8 }),
        ]);
        if (!active) return;
        setCategories(catRes.categories || []);
        setProducts(prodRes.products || []);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadHome();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-3 py-4 sm:px-6 sm:py-6 space-y-7">
      {/* Mobile-First Hero */}
      <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-amber-700 via-amber-800 to-amber-950 p-5 text-white shadow-md sm:p-8">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/25 px-3 py-1 text-xs font-bold text-amber-100">
          <Banknote className="h-3.5 w-3.5" />
          Cash on Delivery Uplabdh Hai
        </div>

        <h1 className="mt-3 text-2xl font-extrabold leading-tight sm:text-4xl">
          Ghar Ka Bana Shuddh Achar, Papad, Masale & Mithai
        </h1>
        <p className="mt-2 max-w-xl text-sm text-amber-100/90 sm:text-base">
          Bina milawat, gaon ke shuddh swaad ke saath seedhe aapke ghar tak. ₹499 se upar order par
          Free Delivery.
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            to="/products"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-extrabold text-amber-900 shadow hover:bg-amber-50"
          >
            Abhi Samaan Dekhein
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/orders"
            className="inline-flex min-h-[44px] items-center rounded-xl border border-amber-300/50 bg-amber-900/50 px-4 py-2.5 text-sm font-bold text-white hover:bg-amber-900"
          >
            Order Track Karein
          </Link>
        </div>
      </section>

      {/* Categories Strip */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-extrabold text-stone-900 sm:text-xl">
            Category Chunein
          </h2>
          <Link to="/products" className="text-xs font-bold text-amber-700 hover:underline">
            Sabhi Dekhein →
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {categories.map((cat) => {
            const visual = getCategoryVisual(cat.slug);
            return (
              <Link
                key={cat._id}
                to={`/products?category=${cat.slug}`}
                className={`flex items-center gap-3 rounded-2xl border border-amber-200 bg-gradient-to-br ${visual.bg} p-3.5 shadow-sm transition active:scale-[0.98] hover:shadow`}
              >
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-2xl shadow-sm">
                  {visual.emoji}
                </span>
                <div className="min-w-0">
                  <div className="truncate font-extrabold text-stone-900">{cat.name}</div>
                  {cat.nameHi && (
                    <div className="truncate text-xs font-semibold text-amber-900/80">
                      {cat.nameHi}
                    </div>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured / Popular Products */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-extrabold text-stone-900 sm:text-xl">
            Sabse Pasandida Samaan
          </h2>
          <Link to="/products" className="text-xs font-bold text-amber-700 hover:underline">
            Poora Menu →
          </Link>
        </div>

        {loading && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-64 animate-pulse rounded-2xl border border-amber-100 bg-white"
              />
            ))}
          </div>
        )}

        {!loading && error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            Products load karne me dikkat aayi: {error}
          </div>
        )}

        {!loading && !error && products.length === 0 && (
          <div className="rounded-2xl border border-amber-200 bg-white p-6 text-center text-sm text-stone-600">
            Abhi koi product add nahi hai. Admin panel se products add karein ya seed script
            chalayein.
          </div>
        )}

        {!loading && !error && products.length > 0 && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Simple 3-step village-friendly ordering guide */}
      <section className="rounded-3xl border border-amber-200 bg-white p-5 sm:p-6">
        <h2 className="text-base font-extrabold text-stone-900 sm:text-lg">
          3 Aasaan Steps Me Order Karein
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="flex items-start gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-100 text-sm font-extrabold text-amber-900">
              1
            </span>
            <div>
              <p className="font-bold text-stone-900 text-sm">Samaan & Weight Chunein</p>
              <p className="text-xs text-stone-600">250g, 500g ya 1kg pack Cart me jodein.</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-100 text-sm font-extrabold text-amber-900">
              2
            </span>
            <div>
              <p className="font-bold text-stone-900 text-sm">Gaon ka Pata & Phone Daalein</p>
              <p className="text-xs text-stone-600">Naam, mobile number aur landmark bharein.</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-sm font-extrabold text-emerald-800">
              <CheckCircle2 className="h-4 w-4" />
            </span>
            <div>
              <p className="font-bold text-stone-900 text-sm">Samaan Milne Par Cash Dein</p>
              <p className="text-xs text-stone-600">
                <Truck className="inline h-3.5 w-3.5 mr-1 text-amber-700" />
                Cash on Delivery se befikr mangwayein.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

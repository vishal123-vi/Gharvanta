import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { productApi } from '../api/productApi';
import { ProductCard } from '../components/product/ProductCard';

export function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeCategory = searchParams.get('category') || 'all';
  const searchQuery = searchParams.get('search') || '';

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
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
        category: activeCategory !== 'all' ? activeCategory : undefined,
        search: searchQuery || undefined,
        limit: 40,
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
  }, [activeCategory, searchQuery]);

  const selectCategory = (slug) => {
    const next = new URLSearchParams(searchParams);
    if (slug === 'all') next.delete('category');
    else next.set('category', slug);
    setSearchParams(next);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-brand text-2xl font-black text-[#1C1F1A] sm:text-3xl">
            All Homemade Products
          </h1>
          <p className="text-xs text-[#6B7280]">
            Freshly packed Achar, Papad, Masale &amp; Desi Mithai
          </p>
        </div>

        {searchQuery ? (
          <div className="flex items-center gap-2 text-xs text-[#4B5563]">
            <span>
              Search: <strong>&ldquo;{searchQuery}&rdquo;</strong>
            </span>
            <button
              type="button"
              onClick={() => {
                const next = new URLSearchParams(searchParams);
                next.delete('search');
                setSearchParams(next);
              }}
              className="rounded-full bg-[#E8F5E9] px-3 py-1 font-bold text-[#166534]"
            >
              Clear
            </button>
          </div>
        ) : null}
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => selectCategory('all')}
          className={`rounded-full px-4 py-2 text-xs font-bold transition ${
            activeCategory === 'all'
              ? 'bg-[#166534] text-white'
              : 'border border-[#DFDAD0] bg-white text-[#374151] hover:border-[#166534]'
          }`}
        >
          All Products
        </button>
        {categories.map((cat) => (
          <button
            key={cat._id}
            type="button"
            onClick={() => selectCategory(cat.slug)}
            className={`rounded-full px-4 py-2 text-xs font-bold transition ${
              activeCategory === cat.slug
                ? 'bg-[#166534] text-white'
                : 'border border-[#DFDAD0] bg-white text-[#374151] hover:border-[#166534]'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-80 animate-pulse rounded-2xl border border-[#EAE4D6] bg-white"
            />
          ))}
        </div>
      ) : error ? (
        <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      ) : products.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-[#EAE4D6] bg-white p-10 text-center text-sm text-[#6B7280]">
          Koi product nahi mila. Doosri category ya search shabd try karein.
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}

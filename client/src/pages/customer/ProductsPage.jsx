import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { productApi } from '../../api/productApi';
import { ProductCard } from '../../components/product/ProductCard';
import { getCategoryVisual } from '../../utils/formatters';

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
    if (slug === 'all') {
      next.delete('category');
    } else {
      next.set('category', slug);
    }
    setSearchParams(next);
  };

  return (
    <div className="mx-auto max-w-6xl px-3 py-4 sm:px-6 sm:py-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-xl font-extrabold text-stone-900 sm:text-2xl">
          Ghar Ka Samaan
        </h1>
        {searchQuery && (
          <div className="flex items-center gap-2 text-xs text-stone-600">
            <span>
              Search: <strong>"{searchQuery}"</strong>
            </span>
            <button
              type="button"
              onClick={() => {
                const next = new URLSearchParams(searchParams);
                next.delete('search');
                setSearchParams(next);
              }}
              className="rounded-md bg-amber-100 px-2 py-0.5 font-bold text-amber-900"
            >
              Clear
            </button>
          </div>
        )}
      </div>

      {/* Horizontal swipeable category pills on mobile */}
      <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto pb-2">
        <button
          type="button"
          onClick={() => selectCategory('all')}
          className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition ${
            activeCategory === 'all'
              ? 'bg-amber-700 text-white shadow-sm'
              : 'border border-amber-200 bg-white text-stone-700'
          }`}
        >
          Sabhi Samaan
        </button>
        {categories.map((cat) => {
          const visual = getCategoryVisual(cat.slug);
          return (
            <button
              key={cat._id}
              type="button"
              onClick={() => selectCategory(cat.slug)}
              className={`shrink-0 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition ${
                activeCategory === cat.slug
                  ? 'bg-amber-700 text-white shadow-sm'
                  : 'border border-amber-200 bg-white text-stone-700'
              }`}
            >
              <span>{visual.emoji}</span>
              <span>{cat.name}</span>
            </button>
          );
        })}
      </div>

      {loading && (
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-64 animate-pulse rounded-2xl border border-amber-100 bg-white"
            />
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          {error}
        </div>
      )}

      {!loading && !error && products.length === 0 && (
        <div className="mt-6 rounded-2xl border border-amber-200 bg-white p-8 text-center">
          <p className="font-bold text-stone-800">Koi product nahi mila</p>
          <p className="mt-1 text-xs text-stone-500">
            Doosri category chunein ya search shabd badlein.
          </p>
        </div>
      )}

      {!loading && !error && products.length > 0 && (
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}

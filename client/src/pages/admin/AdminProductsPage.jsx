import { Plus, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '../../api/adminApi';
import { productApi } from '../../api/productApi';
import { formatINR } from '../../utils/formatters';

export function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [showForm, setShowForm] = useState(false);

  const [name, setName] = useState('');
  const [nameHi, setNameHi] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [description, setDescription] = useState('');
  const [shelfLife, setShelfLife] = useState('6 Months');
  const [variantLabel, setVariantLabel] = useState('500g');
  const [price, setPrice] = useState('');
  const [mrp, setMrp] = useState('');
  const [stock, setStock] = useState('25');
  const [error, setError] = useState('');

  const loadData = async () => {
    try {
      const [catRes, prodRes] = await Promise.all([
        productApi.getCategories(),
        productApi.getProducts({ includeUnavailable: 'true', limit: 50 }),
      ]);
      const cats = catRes.categories || [];
      setCategories(cats);
      if (!categoryId && cats[0]) setCategoryId(cats[0]._id);
      setProducts(prodRes.products || []);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await adminApi.createProduct({
        name,
        nameHi,
        category: categoryId,
        description,
        shelfLife,
        variants: [
          {
            label: variantLabel,
            weightGrams: variantLabel.includes('1kg') ? 1000 : parseInt(variantLabel, 10) || 500,
            price: Number(price),
            mrp: Number(mrp) || Number(price),
            stock: Number(stock) || 0,
          },
        ],
      });
      setName('');
      setNameHi('');
      setDescription('');
      setPrice('');
      setMrp('');
      setShowForm(false);
      loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeactivate = async (id) => {
    if (!window.confirm('Product ko unavailable mark karein?')) return;
    await adminApi.deleteProduct(id);
    loadData();
  };

  return (
    <div className="mx-auto max-w-6xl px-3 py-5 sm:px-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-extrabold text-stone-900">Manage Products</h1>
          <Link to="/admin" className="text-xs font-bold text-amber-800 hover:underline">
            ← Dashboard
          </Link>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((s) => !s)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 px-4 py-2 text-xs font-extrabold text-white"
        >
          <Plus className="h-4 w-4" /> Naya Product Add Karein
        </button>
      </div>

      {error && <div className="rounded-xl bg-red-50 p-3 text-xs text-red-700">{error}</div>}

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="rounded-2xl border border-amber-200 bg-white p-4 shadow-sm grid grid-cols-1 gap-3 sm:grid-cols-2"
        >
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Product Name (e.g., Nimbu ka Khatta Meetha Achar)"
            className="rounded-xl border border-amber-200 px-3 py-2 text-sm"
          />
          <input
            value={nameHi}
            onChange={(e) => setNameHi(e.target.value)}
            placeholder="Hindi Name (Optional)"
            className="rounded-xl border border-amber-200 px-3 py-2 text-sm"
          />
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="rounded-xl border border-amber-200 px-3 py-2 text-sm"
          >
            {categories.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
          <input
            value={shelfLife}
            onChange={(e) => setShelfLife(e.target.value)}
            placeholder="Shelf Life (e.g., 12 Months)"
            className="rounded-xl border border-amber-200 px-3 py-2 text-sm"
          />
          <textarea
            required
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Product description..."
            className="sm:col-span-2 rounded-xl border border-amber-200 px-3 py-2 text-sm"
          />
          <div className="sm:col-span-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
            <input
              required
              value={variantLabel}
              onChange={(e) => setVariantLabel(e.target.value)}
              placeholder="Weight (250g/500g/1kg)"
              className="rounded-xl border border-amber-200 px-3 py-2 text-sm"
            />
            <input
              required
              type="number"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="Selling Price ₹"
              className="rounded-xl border border-amber-200 px-3 py-2 text-sm"
            />
            <input
              type="number"
              value={mrp}
              onChange={(e) => setMrp(e.target.value)}
              placeholder="MRP ₹"
              className="rounded-xl border border-amber-200 px-3 py-2 text-sm"
            />
            <input
              required
              type="number"
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              placeholder="Stock qty"
              className="rounded-xl border border-amber-200 px-3 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            className="sm:col-span-2 rounded-xl bg-amber-600 py-2.5 text-sm font-extrabold text-white"
          >
            Product Save Karein
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {products.map((prod) => (
          <div
            key={prod._id}
            className="flex items-start justify-between gap-3 rounded-2xl border border-amber-200 bg-white p-4 shadow-sm"
          >
            <div>
              <div className="font-bold text-stone-900">
                {prod.name}{' '}
                {!prod.isAvailable && (
                  <span className="ml-1 rounded bg-red-100 px-2 py-0.5 text-[10px] text-red-700">
                    Unavailable
                  </span>
                )}
              </div>
              <div className="text-xs text-amber-800">{prod.category?.name}</div>
              <div className="mt-1.5 flex flex-wrap gap-1.5 text-xs">
                {prod.variants?.map((v) => (
                  <span key={v._id} className="rounded-lg bg-amber-50 px-2 py-0.5 font-semibold">
                    {v.label}: {formatINR(v.price)} (Stock: {v.stock})
                  </span>
                ))}
              </div>
            </div>

            {prod.isAvailable && (
              <button
                type="button"
                onClick={() => handleDeactivate(prod._id)}
                className="text-red-600 hover:text-red-800"
                title="Mark unavailable"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

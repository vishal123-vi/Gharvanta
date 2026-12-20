import {
  AlertTriangle,
  Banknote,
  CheckCircle2,
  Edit3,
  Package,
  Plus,
  Store,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { productApi } from '../api/productApi';
import { sellerApi } from '../api/sellerApi';
import { useAuth } from '../context/AuthContext';
import { formatINR, ORDER_STATUS_META } from '../utils/formatters';
import { resolveProductImage } from '../utils/productImages';

const EMPTY_VARIANT = { label: '500g', weightGrams: 500, price: '', mrp: '', stock: '20' };

export function SellerDashboardPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState('orders'); // 'orders' | 'products'
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Product modal state (create or edit)
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState('');
  const [nameHi, setNameHi] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [description, setDescription] = useState('');
  const [ingredientsText, setIngredientsText] = useState('');
  const [shelfLife, setShelfLife] = useState('6 Months');
  const [variants, setVariants] = useState([{ ...EMPTY_VARIANT }]);
  const [savingProduct, setSavingProduct] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [dashRes, prodRes, ordRes, catRes] = await Promise.all([
        sellerApi.getDashboard(),
        sellerApi.getProducts(),
        sellerApi.getOrders(),
        productApi.getCategories(),
      ]);
      setStats(dashRes.stats);
      setProducts(prodRes.products || []);
      setOrders(ordRes.orders || []);
      const cats = catRes.categories || [];
      setCategories(cats);
      if (!categoryId && cats[0]) setCategoryId(cats[0]._id);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [categoryId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const openCreateModal = () => {
    setEditingId(null);
    setName('');
    setNameHi('');
    setCategoryId(categories[0]?._id || '');
    setDescription('');
    setIngredientsText('');
    setShelfLife('6 Months');
    setVariants([{ ...EMPTY_VARIANT }]);
    setModalOpen(true);
  };

  const openEditModal = (prod) => {
    setEditingId(prod._id);
    setName(prod.name || '');
    setNameHi(prod.nameHi || '');
    setCategoryId(prod.category?._id || prod.category || categories[0]?._id || '');
    setDescription(prod.description || '');
    setIngredientsText((prod.ingredients || []).join(', '));
    setShelfLife(prod.shelfLife || '6 Months');
    setVariants(
      prod.variants?.length
        ? prod.variants.map((v) => ({
            label: v.label,
            weightGrams: v.weightGrams,
            price: String(v.price),
            mrp: String(v.mrp || v.price),
            stock: String(v.stock),
          }))
        : [{ ...EMPTY_VARIANT }]
    );
    setModalOpen(true);
  };

  const updateVariant = (idx, key, val) => {
    setVariants((prev) => prev.map((v, i) => (i === idx ? { ...v, [key]: val } : v)));
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setSavingProduct(true);
    setError('');
    try {
      const payload = {
        name: name.trim(),
        nameHi: nameHi.trim(),
        category: categoryId,
        description: description.trim(),
        ingredients: ingredientsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        shelfLife: shelfLife.trim() || '6 Months',
        variants: variants.map((v) => ({
          label: v.label.trim(),
          weightGrams:
            Number(v.weightGrams) ||
            (v.label.toLowerCase().includes('1kg') ? 1000 : parseInt(v.label, 10) || 500),
          price: Number(v.price),
          mrp: Number(v.mrp) || Number(v.price),
          stock: Number(v.stock) || 0,
        })),
      };

      if (editingId) {
        await sellerApi.updateProduct(editingId, payload);
      } else {
        await sellerApi.createProduct(payload);
      }
      setModalOpen(false);
      await loadAll();
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingProduct(false);
    }
  };

  const handleToggleAvailable = async (prod) => {
    try {
      await sellerApi.updateProduct(prod._id, { isAvailable: !prod.isAvailable });
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleOrderStatus = async (orderId, orderStatus) => {
    try {
      await sellerApi.updateOrderStatus(orderId, { orderStatus });
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-[#EAE4D6] bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:p-6">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E8F5E9] text-[#166534]">
            <Store className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#166534]">
              Seller &amp; Home Creator Hub
            </span>
            <h1 className="font-brand text-2xl font-black text-[#1C1F1A]">
              {user?.shopName || user?.name}
            </h1>
            <p className="text-xs text-[#6B7280]">
              Manage your homemade products, stock &amp; incoming COD orders
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#166534] px-5 text-xs font-extrabold text-white shadow-xs hover:bg-[#14532D]"
        >
          <Plus className="h-4 w-4" />
          Add Homemade Product
        </button>
      </div>

      {error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-3.5 text-xs font-semibold text-red-700">
          {error}
        </div>
      ) : null}

      {/* Stats Grid */}
      {stats ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-[#EAE4D6] bg-white p-4">
            <Package className="h-5 w-5 text-[#166534]" />
            <div className="mt-2 text-2xl font-black text-[#1C1F1A]">{stats.totalProducts}</div>
            <div className="text-xs font-semibold text-[#6B7280]">My Products</div>
          </div>
          <div className="rounded-2xl border border-[#EAE4D6] bg-white p-4">
            <AlertTriangle className="h-5 w-5 text-[#D97706]" />
            <div className="mt-2 text-2xl font-black text-[#D97706]">{stats.lowStockCount}</div>
            <div className="text-xs font-semibold text-[#6B7280]">Low Stock Packs</div>
          </div>
          <div className="rounded-2xl border border-[#EAE4D6] bg-white p-4">
            <CheckCircle2 className="h-5 w-5 text-[#166534]" />
            <div className="mt-2 text-2xl font-black text-[#1C1F1A]">{stats.pendingOrders}</div>
            <div className="text-xs font-semibold text-[#6B7280]">Orders to Pack</div>
          </div>
          <div className="rounded-2xl border border-[#EAE4D6] bg-white p-4">
            <Banknote className="h-5 w-5 text-[#166534]" />
            <div className="mt-2 text-2xl font-black text-[#166534]">
              {formatINR(stats.totalEarnings)}
            </div>
            <div className="text-xs font-semibold text-[#6B7280]">Total Order Value</div>
          </div>
        </div>
      ) : null}

      {/* Section Tabs */}
      <div className="flex gap-2 border-b border-[#E5E3DB] pb-3">
        <button
          type="button"
          onClick={() => setTab('orders')}
          className={`rounded-full px-5 py-2 text-xs font-extrabold transition ${
            tab === 'orders'
              ? 'bg-[#166534] text-white'
              : 'border border-[#DFDAD0] bg-white text-[#374151]'
          }`}
        >
          Incoming Orders ({orders.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('products')}
          className={`rounded-full px-5 py-2 text-xs font-extrabold transition ${
            tab === 'products'
              ? 'bg-[#166534] text-white'
              : 'border border-[#DFDAD0] bg-white text-[#374151]'
          }`}
        >
          My Products ({products.length})
        </button>
      </div>

      {loading ? (
        <div className="py-10 text-center text-sm text-[#6B7280]">Loading Seller Hub...</div>
      ) : tab === 'orders' ? (
        orders.length === 0 ? (
          <div className="rounded-2xl border border-[#EAE4D6] bg-white p-8 text-center text-sm text-[#6B7280]">
            Abhi aapke products par koi naya order nahi aaya hai.
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map((order) => {
              const meta = ORDER_STATUS_META[order.orderStatus] || {
                label: order.orderStatus,
                color: 'bg-stone-100 text-stone-800',
              };
              return (
                <div
                  key={order._id}
                  className="rounded-2xl border border-[#EAE4D6] bg-white p-4 shadow-xs"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#F1EDE3] pb-3">
                    <div>
                      <div className="font-extrabold text-[#1C1F1A]">{order.orderNumber}</div>
                      <div className="text-xs text-[#4B5563]">
                        Customer: <strong>{order.shippingAddress?.fullName}</strong> •{' '}
                        {order.shippingAddress?.phone}
                      </div>
                      <div className="text-xs text-[#6B7280]">
                        {order.shippingAddress?.villageOrStreet},{' '}
                        {order.shippingAddress?.district} - {order.shippingAddress?.pincode}
                      </div>
                    </div>

                    <div className="text-right">
                      <span className={`inline-block rounded-full px-3 py-1 text-xs font-bold ${meta.color}`}>
                        {meta.label}
                      </span>
                      <div className="mt-1 text-sm font-black text-[#1C1F1A]">
                        {formatINR(order.pricing?.grandTotal)} ({order.paymentMethod})
                      </div>
                    </div>
                  </div>

                  <div className="mt-2.5 space-y-1 text-xs text-[#374151]">
                    {order.items.map((it, idx) => (
                      <div key={idx}>
                        • {it.name} ({it.variantLabel}) × {it.quantity} —{' '}
                        <strong>{formatINR(it.unitPrice * it.quantity)}</strong>
                      </div>
                    ))}
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#F1EDE3] pt-3">
                    <div className="text-xs text-[#6B7280]">
                      {order.assignedRiderName
                        ? `Rider Assigned: ${order.assignedRiderName}`
                        : 'Rider pickup pending'}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {order.orderStatus === 'PLACED' ? (
                        <button
                          type="button"
                          onClick={() => handleOrderStatus(order._id, 'CONFIRMED')}
                          className="rounded-full border border-[#166534] px-4 py-1.5 text-xs font-bold text-[#166534] hover:bg-[#E8F5E9]"
                        >
                          Confirm Order
                        </button>
                      ) : null}
                      {['PLACED', 'CONFIRMED'].includes(order.orderStatus) ? (
                        <button
                          type="button"
                          onClick={() => handleOrderStatus(order._id, 'PACKED')}
                          className="rounded-full bg-[#166534] px-4 py-1.5 text-xs font-extrabold text-white hover:bg-[#14532D]"
                        >
                          Mark Packed (Ready for Rider)
                        </button>
                      ) : null}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : products.length === 0 ? (
        <div className="rounded-2xl border border-[#EAE4D6] bg-white p-8 text-center text-sm text-[#6B7280]">
          Aapne abhi koi product add nahi kiya hai. Upar &ldquo;Add Homemade Product&rdquo; par
          click karein.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {products.map((prod) => (
            <div
              key={prod._id}
              className="flex gap-3.5 rounded-2xl border border-[#EAE4D6] bg-white p-4 shadow-xs"
            >
              <img
                src={resolveProductImage(prod)}
                alt={prod.name}
                className="h-20 w-20 shrink-0 rounded-xl bg-[#FDFBF7] object-contain p-1"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="truncate font-extrabold text-[#1C1F1A]">{prod.name}</h3>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      prod.isAvailable
                        ? 'bg-[#DCFCE7] text-[#166534]'
                        : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {prod.isAvailable ? 'Live' : 'Hidden'}
                  </span>
                </div>
                <p className="text-xs text-[#6B7280]">{prod.category?.name}</p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {prod.variants?.map((v) => (
                    <span
                      key={v._id || v.label}
                      className="rounded-lg bg-[#FAF8F2] border border-[#EAE4D6] px-2 py-0.5 text-[11px] font-semibold text-[#374151]"
                    >
                      {v.label}: {formatINR(v.price)} (Qty: {v.stock})
                    </span>
                  ))}
                </div>

                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => openEditModal(prod)}
                    className="inline-flex items-center gap-1 rounded-full border border-[#DFDAD0] px-3 py-1 text-xs font-bold text-[#374151] hover:border-[#166534]"
                  >
                    <Edit3 className="h-3 w-3" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleAvailable(prod)}
                    className="rounded-full border border-[#DFDAD0] px-3 py-1 text-xs font-bold text-[#4B5563] hover:bg-[#FAF8F2]"
                  >
                    {prod.isAvailable ? 'Hide' : 'Make Live'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Product Modal */}
      {modalOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4"
        >
          <div className="my-auto w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#F1EDE3] pb-3">
              <h2 className="font-brand text-lg font-black text-[#1C1F1A]">
                {editingId ? 'Edit Homemade Product' : 'Add Homemade Product'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-[#6B7280] hover:bg-[#F3F4F6]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="mt-4 space-y-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Product Name *"
                  className="rounded-xl border border-[#E5E3DB] bg-[#FAF9F5] px-3 py-2 text-sm outline-none focus:border-[#166534]"
                />
                <input
                  value={nameHi}
                  onChange={(e) => setNameHi(e.target.value)}
                  placeholder="Hindi Name (Optional)"
                  className="rounded-xl border border-[#E5E3DB] bg-[#FAF9F5] px-3 py-2 text-sm outline-none focus:border-[#166534]"
                />
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="rounded-xl border border-[#E5E3DB] bg-[#FAF9F5] px-3 py-2 text-sm outline-none focus:border-[#166534]"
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
                  placeholder="Shelf Life (e.g. 6 Months)"
                  className="rounded-xl border border-[#E5E3DB] bg-[#FAF9F5] px-3 py-2 text-sm outline-none focus:border-[#166534]"
                />
              </div>

              <textarea
                required
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Homemade recipe & taste description *"
                className="w-full rounded-xl border border-[#E5E3DB] bg-[#FAF9F5] px-3 py-2 text-sm outline-none focus:border-[#166534]"
              />

              <input
                value={ingredientsText}
                onChange={(e) => setIngredientsText(e.target.value)}
                placeholder="Ingredients (comma separated: Kachcha Aam, Sarson Tel, Saunf)"
                className="w-full rounded-xl border border-[#E5E3DB] bg-[#FAF9F5] px-3 py-2 text-sm outline-none focus:border-[#166534]"
              />

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-xs font-bold text-[#374151]">Pack Sizes &amp; Stock</span>
                  <button
                    type="button"
                    onClick={() => setVariants((prev) => [...prev, { ...EMPTY_VARIANT }])}
                    className="text-xs font-bold text-[#166534] hover:underline"
                  >
                    + Add Pack
                  </button>
                </div>

                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {variants.map((v, idx) => (
                    <div key={idx} className="grid grid-cols-4 gap-2">
                      <input
                        required
                        value={v.label}
                        onChange={(e) => updateVariant(idx, 'label', e.target.value)}
                        placeholder="500g"
                        className="rounded-lg border border-[#E5E3DB] px-2.5 py-1.5 text-xs"
                      />
                      <input
                        required
                        type="number"
                        value={v.price}
                        onChange={(e) => updateVariant(idx, 'price', e.target.value)}
                        placeholder="Price ₹"
                        className="rounded-lg border border-[#E5E3DB] px-2.5 py-1.5 text-xs"
                      />
                      <input
                        type="number"
                        value={v.mrp}
                        onChange={(e) => updateVariant(idx, 'mrp', e.target.value)}
                        placeholder="MRP ₹"
                        className="rounded-lg border border-[#E5E3DB] px-2.5 py-1.5 text-xs"
                      />
                      <input
                        required
                        type="number"
                        value={v.stock}
                        onChange={(e) => updateVariant(idx, 'stock', e.target.value)}
                        placeholder="Stock"
                        className="rounded-lg border border-[#E5E3DB] px-2.5 py-1.5 text-xs"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={savingProduct}
                className="w-full rounded-full bg-[#166534] py-3 text-sm font-extrabold text-white hover:bg-[#14532D] disabled:opacity-60"
              >
                {savingProduct ? 'Saving...' : editingId ? 'Update Product' : 'Save Product'}
              </button>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}

import { AlertTriangle, Banknote, Box, Package, ShoppingBag } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '../../api/adminApi';
import { formatINR } from '../../utils/formatters';

export function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    adminApi
      .getDashboard()
      .then((res) => setStats(res.stats))
      .catch((err) => setError(err.message));
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-3 py-5 sm:px-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-stone-900">Gharvanta Admin</h1>
          <p className="text-xs text-stone-600">Orders, COD collection aur stock manage karein</p>
        </div>
        <div className="flex gap-2">
          <Link
            to="/admin/orders"
            className="rounded-xl bg-amber-600 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-amber-700"
          >
            Manage Orders
          </Link>
          <Link
            to="/admin/products"
            className="rounded-xl border border-amber-300 bg-white px-4 py-2.5 text-xs font-extrabold text-amber-900 hover:bg-amber-50"
          >
            Manage Products
          </Link>
        </div>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</div>
      )}

      {stats && (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border border-amber-200 bg-white p-4 shadow-sm">
              <Package className="h-5 w-5 text-amber-700" />
              <div className="mt-2 text-2xl font-extrabold text-stone-900">
                {stats.totalOrders}
              </div>
              <div className="text-xs font-semibold text-stone-500">Total Orders</div>
            </div>

            <div className="rounded-2xl border border-amber-200 bg-white p-4 shadow-sm">
              <Banknote className="h-5 w-5 text-amber-700" />
              <div className="mt-2 text-2xl font-extrabold text-amber-700">
                {stats.pendingCodOrders}
              </div>
              <div className="text-xs font-semibold text-stone-500">Pending COD Orders</div>
            </div>

            <div className="rounded-2xl border border-amber-200 bg-white p-4 shadow-sm">
              <ShoppingBag className="h-5 w-5 text-emerald-700" />
              <div className="mt-2 text-2xl font-extrabold text-stone-900">
                {formatINR(stats.totalRevenue)}
              </div>
              <div className="text-xs font-semibold text-stone-500">Total Order Value</div>
            </div>

            <div className="rounded-2xl border border-amber-200 bg-white p-4 shadow-sm">
              <Box className="h-5 w-5 text-amber-700" />
              <div className="mt-2 text-2xl font-extrabold text-stone-900">
                {stats.totalProducts}
              </div>
              <div className="text-xs font-semibold text-stone-500">Active Products</div>
            </div>
          </div>

          {stats.lowStockCount > 0 && (
            <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4">
              <div className="flex items-center gap-2 text-sm font-extrabold text-amber-900">
                <AlertTriangle className="h-4 w-4 text-amber-700" />
                Low Stock Alert ({stats.lowStockCount} products)
              </div>
              <ul className="mt-2 space-y-1 text-xs text-stone-700">
                {stats.lowStockProducts.map((p) => (
                  <li key={p._id}>
                    <strong>{p.name}</strong>:{' '}
                    {p.variants
                      .filter((v) => v.stock <= 5)
                      .map((v) => `${v.label} (${v.stock} left)`)
                      .join(', ')}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}
    </div>
  );
}

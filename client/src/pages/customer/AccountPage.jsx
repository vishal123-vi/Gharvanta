import { LogOut, MapPin, ShieldCheck, Trash2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { authApi } from '../../api/authApi';
import { useAuth } from '../../context/AuthContext';

export function AccountPage() {
  const { user, isAdmin, logout, refreshUser } = useAuth();
  const navigate = useNavigate();

  const handleDeleteAddress = async (id) => {
    await authApi.deleteAddress(id);
    await refreshUser();
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-6 space-y-4">
      <div className="rounded-2xl border border-amber-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-extrabold text-stone-900">{user?.name}</h1>
            <p className="text-sm text-stone-600">Mobile: {user?.phone}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              logout();
              navigate('/');
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 px-3.5 py-2 text-xs font-bold text-red-700 hover:bg-red-50"
          >
            <LogOut className="h-4 w-4" /> Logout
          </button>
        </div>

        {isAdmin && (
          <Link
            to="/admin"
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-stone-900 px-4 py-2.5 text-xs font-bold text-white"
          >
            <ShieldCheck className="h-4 w-4" /> Admin Panel Kholein
          </Link>
        )}
      </div>

      <div className="rounded-2xl border border-amber-200 bg-white p-5 shadow-sm">
        <h2 className="text-base font-extrabold text-stone-900">Saved Delivery Addresses</h2>
        {!user?.savedAddresses?.length ? (
          <p className="mt-2 text-xs text-stone-500">
            Abhi koi saved address nahi hai. Checkout ke samay automatic save ho jayega.
          </p>
        ) : (
          <div className="mt-3 space-y-2.5">
            {user.savedAddresses.map((addr) => (
              <div
                key={addr._id}
                className="flex items-start justify-between gap-3 rounded-xl border border-amber-100 bg-amber-50/50 p-3 text-xs"
              >
                <div>
                  <div className="font-bold text-stone-900">
                    <MapPin className="inline h-3.5 w-3.5 mr-1 text-amber-700" />
                    {addr.fullName} ({addr.phone})
                  </div>
                  <div className="mt-0.5 text-stone-600">
                    {addr.villageOrStreet}, {addr.landmark ? `${addr.landmark}, ` : ''}
                    {addr.district}, {addr.state} - {addr.pincode}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteAddress(addr._id)}
                  className="text-red-600 hover:text-red-800"
                  aria-label="Address hatayein"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

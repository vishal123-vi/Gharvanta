import { CheckCircle2, LogOut, Mail, Phone, Shield } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function WelcomePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#FBF6EE] flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md rounded-3xl border border-amber-200 bg-white p-7 shadow-xl shadow-amber-950/5">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
          <CheckCircle2 className="h-4 w-4" />
          Signed In Successfully
        </div>

        <h1 className="mt-4 text-2xl font-black text-stone-900">
          Namaste, {user?.name}!
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Your Gharvanta customer account is active and verified.
        </p>

        <div className="mt-5 space-y-2.5 rounded-2xl border border-amber-100 bg-amber-50/50 p-4 text-sm text-stone-800">
          <div className="flex items-center gap-2.5">
            <Phone className="h-4 w-4 text-amber-700" />
            <span className="font-semibold">{user?.phone}</span>
          </div>
          {user?.email ? (
            <div className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 text-amber-700" />
              <span className="font-semibold">{user.email}</span>
            </div>
          ) : null}
          <div className="flex items-center gap-2.5">
            <Shield className="h-4 w-4 text-amber-700" />
            <span className="font-semibold capitalize">{user?.role || 'customer'}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="mt-6 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-white text-sm font-extrabold text-red-700 transition hover:bg-red-50"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>
    </div>
  );
}

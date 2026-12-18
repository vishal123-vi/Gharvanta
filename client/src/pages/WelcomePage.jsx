import { CheckCircle2, LogOut, Mail, Phone, Shield } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { BotanicalCornerLeaves, GharwantaLogo } from '../components/auth/GharwantaBrand';
import { useAuth } from '../context/AuthContext';

export function WelcomePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#ECE9DF] sm:py-6 sm:px-4 flex justify-center">
      <div className="relative flex w-full max-w-[430px] flex-col overflow-hidden bg-[#FAF8F2] sm:rounded-[34px] sm:border sm:border-[#DFDCD0] sm:shadow-xl">
        <div className="px-6 pt-8 pb-4">
          <GharwantaLogo compact />
        </div>

        <div className="mx-5 mt-2 rounded-3xl border border-[#E5E3DB] bg-white p-6 shadow-sm">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#DCFCE7] px-3 py-1 text-xs font-bold text-[#166534]">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Account Verified
          </div>

          <h1 className="font-brand mt-3 text-2xl font-black text-[#1C1F1A]">
            Namaste, {user?.name}!
          </h1>
          <p className="mt-1 text-xs text-[#666960]">
            Welcome to Gharwanta Homemade Products Marketplace.
          </p>

          <div className="mt-5 space-y-2.5 rounded-2xl bg-[#F6F5F0] p-4 text-sm text-[#1C1F1A]">
            <div className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 text-[#166534]" />
              <span className="font-semibold">+91 {user?.phone}</span>
            </div>
            {user?.email ? (
              <div className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-[#166534]" />
                <span className="font-semibold">{user.email}</span>
              </div>
            ) : null}
            <div className="flex items-center gap-2.5">
              <Shield className="h-4 w-4 text-[#166534]" />
              <span className="font-semibold capitalize">Role: {user?.role || 'customer'}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="mt-5 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl border border-red-200 bg-white text-sm font-extrabold text-red-700 hover:bg-red-50"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>

        <BotanicalCornerLeaves />
      </div>
    </div>
  );
}

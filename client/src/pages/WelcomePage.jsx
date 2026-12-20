import { CheckCircle2, LogOut, Mail, Phone, Settings, Shield } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { BotanicalCornerLeaves, GharwantaLogo } from '../components/auth/GharwantaBrand';
import { UserAvatar } from '../components/common/UserAvatar';
import { useAuth } from '../context/AuthContext';

export function WelcomePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/', { replace: true });
  };

  return (
    <div className="py-10 px-4 flex justify-center">
      <div className="relative flex w-full max-w-[430px] flex-col overflow-hidden rounded-[28px] border border-[#DFDCD0] bg-white shadow-md">
        <div className="px-6 pt-7 pb-3">
          <GharwantaLogo compact />
        </div>

        <div className="px-6 pb-4">
          <div className="flex items-center gap-3.5">
            <UserAvatar user={user} size="lg" />
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#DCFCE7] px-3 py-1 text-xs font-bold text-[#166534]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Account Verified
              </div>
              <h1 className="font-brand mt-2 text-2xl font-black text-[#1C1F1A]">
                Namaste, {user?.name}!
              </h1>
            </div>
          </div>
          <p className="mt-2 text-xs text-[#666960]">
            Welcome to Gharwanta Homemade Products Marketplace.
          </p>

          <div className="mt-5 space-y-2.5 rounded-2xl bg-[#F6F5F0] p-4 text-sm text-[#1C1F1A]">
            {user?.phone ? (
              <div className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-[#166534]" />
                <span className="font-semibold">+91 {user.phone}</span>
              </div>
            ) : null}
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

          <div className="mt-5 grid grid-cols-2 gap-2.5">
            <Link
              to="/settings"
              className="flex min-h-[46px] items-center justify-center gap-2 rounded-2xl bg-[#166534] text-sm font-extrabold text-white hover:bg-[#14532D]"
            >
              <Settings className="h-4 w-4" />
              Settings
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="flex min-h-[46px] items-center justify-center gap-2 rounded-2xl border border-red-200 bg-white text-sm font-extrabold text-red-700 hover:bg-red-50"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </div>
        </div>

        <BotanicalCornerLeaves />
      </div>
    </div>
  );
}

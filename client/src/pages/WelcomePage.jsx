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
    <div className="min-h-screen bg-[#F6F0E6] px-4 py-12 flex items-center justify-center">
      <div className="w-full max-w-md rounded-xl border border-[#DFD2BE] bg-[#FCF9F4] p-7">
        <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#2F6F4E]">
          Account Verified
        </div>

        <h1 className="font-editorial mt-2 text-3xl font-semibold text-[#1E1712]">
          Namaste, {user?.name}
        </h1>
        <p className="mt-1.5 text-sm text-[#645345]">
          You are signed in to your Gharvanta customer account.
        </p>

        <dl className="mt-6 divide-y divide-[#E7DAC7] border-y border-[#E7DAC7] text-sm">
          <div className="flex justify-between py-3">
            <dt className="text-[#726152]">Mobile</dt>
            <dd className="font-medium text-[#1E1712]">{user?.phone}</dd>
          </div>
          {user?.email ? (
            <div className="flex justify-between py-3">
              <dt className="text-[#726152]">Email</dt>
              <dd className="font-medium text-[#1E1712]">{user.email}</dd>
            </div>
          ) : null}
          <div className="flex justify-between py-3">
            <dt className="text-[#726152]">Account type</dt>
            <dd className="font-medium capitalize text-[#1E1712]">
              {user?.role || 'customer'}
            </dd>
          </div>
        </dl>

        <button
          type="button"
          onClick={handleLogout}
          className="mt-6 w-full rounded-lg border border-[#D4C3AE] bg-white py-2.5 text-sm font-medium text-[#3D3128] transition hover:bg-[#F1E8DA]"
        >
          Sign out
        </button>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export function LoginPage() {
  const navigate = useNavigate();
  const { login, register } = useAuth();

  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user =
        mode === 'login'
          ? await login(phone.trim(), password)
          : await register(name.trim(), phone.trim(), password);
      navigate(user.role === 'admin' ? '/admin' : '/');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-8">
      <div className="rounded-3xl border border-amber-200 bg-white p-6 shadow-sm">
        <div className="grid grid-cols-2 rounded-xl bg-amber-50 p-1">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`rounded-lg py-2.5 text-sm font-extrabold transition ${
              mode === 'login' ? 'bg-amber-600 text-white shadow-sm' : 'text-stone-700'
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError('');
            }}
            className={`rounded-lg py-2.5 text-sm font-extrabold transition ${
              mode === 'register' ? 'bg-amber-600 text-white shadow-sm' : 'text-stone-700'
            }`}
          >
            Naya Account
          </button>
        </div>

        <h1 className="mt-5 text-xl font-extrabold text-stone-900">
          {mode === 'login' ? 'Mobile Number Se Login Karein' : 'Gharvanta Par Account Banayein'}
        </h1>
        <p className="mt-1 text-xs text-stone-600">
          Aasan 4+ digit PIN ya password set karein.
        </p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          {mode === 'register' && (
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">Aapka Naam *</label>
              <input
                required
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jaise: Sunita Devi"
                className="w-full rounded-xl border border-amber-200 px-3.5 py-2.5 text-sm outline-none focus:border-amber-600"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">
              10-Digit Mobile Number *
            </label>
            <input
              required
              type="tel"
              maxLength={10}
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
              placeholder="9876543210"
              className="w-full rounded-xl border border-amber-200 px-3.5 py-2.5 text-sm outline-none focus:border-amber-600"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">
              Password / 4-Digit PIN *
            </label>
            <input
              required
              minLength={4}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Kam se kam 4 akshar ya ank"
              className="w-full rounded-xl border border-amber-200 px-3.5 py-2.5 text-sm outline-none focus:border-amber-600"
            />
          </div>

          {error && (
            <div className="rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="min-h-[48px] w-full rounded-xl bg-amber-600 text-sm font-extrabold text-white shadow hover:bg-amber-700 disabled:opacity-60"
          >
            {loading
              ? 'Wait karein...'
              : mode === 'login'
                ? 'Login Karein'
                : 'Account Banayein'}
          </button>
        </form>
      </div>
    </div>
  );
}

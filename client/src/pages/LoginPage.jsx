import { AlertCircle, Loader2, Lock, User, X } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authApi } from '../api/authApi';
import { AuthShell } from '../components/auth/AuthShell';
import { FormField } from '../components/auth/FormField';
import { useAuth } from '../context/AuthContext';
import { validateIdentifier, validatePassword } from '../utils/validators';

export function LoginPage() {
  const navigate = useNavigate();
  const { login, savedIdentifier, rememberMePref } = useAuth();

  const [identifier, setIdentifier] = useState(savedIdentifier || '');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(rememberMePref);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Forgot password modal state
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotIdentifier, setForgotIdentifier] = useState('');
  const [forgotStatus, setForgotStatus] = useState({ type: '', text: '' });
  const [forgotLoading, setForgotLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const idErr = validateIdentifier(identifier);
    const pwErr = validatePassword(password, 4);

    if (idErr || pwErr) {
      setErrors({ identifier: idErr, password: pwErr });
      return;
    }

    setErrors({});
    setServerError('');
    setSubmitting(true);

    try {
      await login({
        identifier: identifier.trim(),
        password,
        rememberMe,
      });
      navigate('/welcome', { replace: true });
    } catch (err) {
      setServerError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    const idErr = validateIdentifier(forgotIdentifier);
    if (idErr) {
      setForgotStatus({ type: 'error', text: idErr });
      return;
    }

    setForgotLoading(true);
    setForgotStatus({ type: '', text: '' });
    try {
      const res = await authApi.forgotPassword(forgotIdentifier.trim());
      setForgotStatus({
        type: 'success',
        text: res.message || 'Password reset instructions sent.',
      });
    } catch (err) {
      setForgotStatus({ type: 'error', text: err.message });
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <AuthShell
      title="Welcome Back"
      subtitle="Sign in with your mobile number or email address."
    >
      {serverError ? (
        <div className="mb-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{serverError}</span>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <FormField
          id="login-identifier"
          label="Mobile Number or Email"
          type="text"
          value={identifier}
          onChange={(e) => {
            setIdentifier(e.target.value);
            if (errors.identifier) setErrors((prev) => ({ ...prev, identifier: '' }));
          }}
          placeholder="9876543210 or you@example.com"
          icon={User}
          autoComplete="username"
          required
          error={errors.identifier}
        />

        <FormField
          id="login-password"
          label="Password"
          type="password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
          }}
          placeholder="Enter your password"
          icon={Lock}
          autoComplete="current-password"
          required
          error={errors.password}
        />

        <div className="flex items-center justify-between pt-0.5">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-stone-700">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-4 w-4 rounded border-amber-300 accent-amber-700"
            />
            Remember Me
          </label>

          <button
            type="button"
            onClick={() => {
              setForgotIdentifier(identifier);
              setForgotStatus({ type: '', text: '' });
              setForgotOpen(true);
            }}
            className="text-xs font-bold text-amber-800 hover:text-amber-950 hover:underline"
          >
            Forgot Password?
          </button>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-amber-700 px-4 text-sm font-extrabold text-white shadow-md shadow-amber-900/15 transition hover:bg-amber-800 active:scale-[0.99] disabled:opacity-60"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Signing In...
            </>
          ) : (
            'Login'
          )}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-stone-600">
        Don&apos;t have an account?{' '}
        <Link to="/register" className="font-extrabold text-amber-800 hover:underline">
          Register Now
        </Link>
      </p>

      {/* Forgot Password Modal */}
      {forgotOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/50 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-3xl border border-amber-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-black text-stone-900">Reset Password</h2>
              <button
                type="button"
                onClick={() => setForgotOpen(false)}
                className="rounded-lg p-1.5 text-stone-500 hover:bg-amber-50"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-1 text-xs text-stone-600">
              Enter your registered mobile number or email to request a password reset.
            </p>

            <form onSubmit={handleForgotSubmit} className="mt-4 space-y-3.5">
              <FormField
                id="forgot-identifier"
                label="Mobile Number or Email"
                value={forgotIdentifier}
                onChange={(e) => setForgotIdentifier(e.target.value)}
                placeholder="9876543210 or you@example.com"
                icon={User}
                required
              />

              {forgotStatus.text ? (
                <div
                  className={`rounded-xl p-3 text-xs font-semibold ${
                    forgotStatus.type === 'error'
                      ? 'bg-red-50 text-red-700'
                      : 'bg-emerald-50 text-emerald-800'
                  }`}
                >
                  {forgotStatus.text}
                </div>
              ) : null}

              <div className="flex gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setForgotOpen(false)}
                  className="flex-1 rounded-xl border border-amber-200 py-2.5 text-sm font-bold text-stone-700 hover:bg-amber-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={forgotLoading}
                  className="flex-1 rounded-xl bg-amber-700 py-2.5 text-sm font-extrabold text-white hover:bg-amber-800 disabled:opacity-60"
                >
                  {forgotLoading ? 'Sending...' : 'Send Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </AuthShell>
  );
}

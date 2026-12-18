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
        text: res.message || 'Password reset request sent.',
      });
    } catch (err) {
      setForgotStatus({ type: 'error', text: err.message });
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <AuthShell
      title="Sign in to your account"
      subtitle="Enter the mobile number or email you registered with."
    >
      {serverError ? (
        <div className="mb-4 rounded-lg border border-[#F2B8B5] bg-[#FDF2F2] px-3.5 py-2.5 text-xs font-medium text-[#B42318]">
          {serverError}
        </div>
      ) : null}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <FormField
          id="login-identifier"
          label="Mobile number or email"
          type="text"
          value={identifier}
          onChange={(e) => {
            setIdentifier(e.target.value);
            if (errors.identifier) setErrors((prev) => ({ ...prev, identifier: '' }));
          }}
          placeholder="9876543210 or name@example.com"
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
          autoComplete="current-password"
          required
          error={errors.password}
        />

        <div className="flex items-center justify-between pt-0.5 text-xs">
          <label className="inline-flex cursor-pointer items-center gap-2 font-medium text-[#4D3F34]">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-4 w-4 rounded border-[#CBB9A3] accent-[#9E3B16]"
            />
            Keep me signed in
          </label>

          <button
            type="button"
            onClick={() => {
              setForgotIdentifier(identifier);
              setForgotStatus({ type: '', text: '' });
              setForgotOpen(true);
            }}
            className="font-medium text-[#9E3B16] hover:underline"
          >
            Forgot password?
          </button>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="mt-2 w-full rounded-lg bg-[#9E3B16] px-4 py-3 text-sm font-semibold text-[#FFFDF9] transition hover:bg-[#843011] disabled:opacity-60"
        >
          {submitting ? 'Signing in...' : 'Sign in'}
        </button>
      </form>

      <p className="mt-6 text-sm text-[#645345]">
        New to Gharvanta?{' '}
        <Link to="/register" className="font-semibold text-[#9E3B16] hover:underline">
          Create an account
        </Link>
      </p>

      {forgotOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E1712]/50 p-4"
        >
          <div className="w-full max-w-md rounded-xl border border-[#DFD2BE] bg-[#FCF9F4] p-6 shadow-lg">
            <div className="flex items-center justify-between">
              <h2 className="font-editorial text-xl font-semibold text-[#1E1712]">
                Reset password
              </h2>
              <button
                type="button"
                onClick={() => setForgotOpen(false)}
                className="text-xs font-medium text-[#6B5A4C] hover:text-[#1E1712]"
              >
                Close
              </button>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[#645345]">
              Enter your registered mobile number or email to request a password reset.
            </p>

            <form onSubmit={handleForgotSubmit} className="mt-4 space-y-3.5">
              <FormField
                id="forgot-identifier"
                label="Mobile number or email"
                value={forgotIdentifier}
                onChange={(e) => setForgotIdentifier(e.target.value)}
                placeholder="9876543210 or name@example.com"
                required
              />

              {forgotStatus.text ? (
                <div
                  className={`rounded-lg border px-3 py-2 text-xs font-medium ${
                    forgotStatus.type === 'error'
                      ? 'border-[#F2B8B5] bg-[#FDF2F2] text-[#B42318]'
                      : 'border-[#B7DFC5] bg-[#F0FAF3] text-[#1E623A]'
                  }`}
                >
                  {forgotStatus.text}
                </div>
              ) : null}

              <div className="flex gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setForgotOpen(false)}
                  className="flex-1 rounded-lg border border-[#D8C9B5] bg-white py-2.5 text-sm font-medium text-[#3D3128] hover:bg-[#F3ECE0]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={forgotLoading}
                  className="flex-1 rounded-lg bg-[#9E3B16] py-2.5 text-sm font-semibold text-white hover:bg-[#843011] disabled:opacity-60"
                >
                  {forgotLoading ? 'Sending...' : 'Send request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </AuthShell>
  );
}

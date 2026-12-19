import { ArrowRight, Loader2, Lock, Mail } from 'lucide-react';
import { useState } from 'react';
import { authApi } from '../../api/authApi';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { validateIdentifier, validatePassword } from '../../utils/validators';
import { FormField } from './FormField';
import { GoogleAuthButton } from './GoogleAuthButton';

export function LoginForm({ onSuccess, onSwitchToRegister }) {
  const { login, savedIdentifier, rememberMePref } = useAuth();
  const { t } = useLanguage();

  const [identifier, setIdentifier] = useState(savedIdentifier || '');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(rememberMePref);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [forgotMode, setForgotMode] = useState(false);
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
      const user = await login({
        identifier: identifier.trim(),
        password,
        rememberMe,
      });
      onSuccess?.(user);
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

  if (forgotMode) {
    return (
      <form onSubmit={handleForgotSubmit} className="space-y-3.5">
        <div className="text-center">
          <h2 className="font-brand text-xl font-black text-[#1C1F1A]">{t.forgotPassword}</h2>
          <p className="mt-1 text-xs text-[#666960]">
            Enter your registered mobile number or email to request a password reset.
          </p>
        </div>

        <FormField
          id="forgot-identifier"
          label="Mobile or Email"
          icon={Mail}
          value={forgotIdentifier}
          onChange={(e) => setForgotIdentifier(e.target.value)}
          placeholder={t.loginIdentifierPlaceholder}
        />

        {forgotStatus.text ? (
          <div
            className={`rounded-xl px-3 py-2 text-xs font-semibold ${
              forgotStatus.type === 'error'
                ? 'bg-red-50 text-red-700'
                : 'bg-emerald-50 text-emerald-800'
            }`}
          >
            {forgotStatus.text}
          </div>
        ) : null}

        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={() => setForgotMode(false)}
            className="flex-1 rounded-2xl border border-[#DFDDD2] py-2.5 text-sm font-bold text-[#3C3F37]"
          >
            Back
          </button>
          <button
            type="submit"
            disabled={forgotLoading}
            className="flex-1 rounded-2xl bg-[#166534] py-2.5 text-sm font-extrabold text-white disabled:opacity-60"
          >
            {forgotLoading ? 'Sending...' : 'Send'}
          </button>
        </div>
      </form>
    );
  }

  return (
    <div>
      <div className="text-center">
        <h2 className="font-brand text-[22px] font-black text-[#1C1F1A]">
          {t.welcomeBack} <span aria-hidden="true">👋</span>
        </h2>
        <p className="mt-0.5 text-[13px] text-[#666960]">{t.loginSubtitle}</p>
      </div>

      {serverError ? (
        <div className="mt-3.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700">
          {serverError}
        </div>
      ) : null}

      <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-3">
        <FormField
          id="login-identifier"
          label="Mobile Number or Email"
          type="text"
          icon={Mail}
          value={identifier}
          onChange={(e) => {
            setIdentifier(e.target.value);
            if (errors.identifier) setErrors((prev) => ({ ...prev, identifier: '' }));
          }}
          placeholder={t.loginIdentifierPlaceholder}
          autoComplete="username"
          error={errors.identifier}
        />

        <FormField
          id="login-password"
          label="Password"
          type="password"
          icon={Lock}
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
          }}
          placeholder={t.loginPasswordPlaceholder}
          autoComplete="current-password"
          error={errors.password}
        />

        <div className="flex items-center justify-between pt-0.5 text-xs">
          <label className="inline-flex cursor-pointer items-center gap-2 font-semibold text-[#3C3F37]">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-4 w-4 rounded border-[#C8C6BC] accent-[#166534]"
            />
            {t.rememberMe}
          </label>

          <button
            type="button"
            onClick={() => {
              setForgotIdentifier(identifier);
              setForgotStatus({ type: '', text: '' });
              setForgotMode(true);
            }}
            className="font-bold text-[#166534] hover:underline"
          >
            {t.forgotPassword}
          </button>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="mt-1 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[#166534] px-5 text-[15px] font-extrabold text-white shadow-md shadow-green-950/15 transition hover:bg-[#14532D] active:scale-[0.99] disabled:opacity-60"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              {t.signingIn}
            </>
          ) : (
            <>
              {t.loginBtn}
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>

        <GoogleAuthButton
          onSuccess={onSuccess}
          onError={(msg) => setServerError(msg)}
          label="Continue with Google"
        />
      </form>

      <p className="mt-5 text-center text-[13px] text-[#4E5148]">
        {t.noAccount}{' '}
        <button
          type="button"
          onClick={onSwitchToRegister}
          className="font-extrabold text-[#166534] hover:underline"
        >
          {t.registerNow}
        </button>
      </p>
    </div>
  );
}

import { ArrowRight, ChevronDown, Globe, Loader2, Lock, Mail, X } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authApi } from '../api/authApi';
import bannerImg from '../assets/gharwanta-banner.jpg';
import { FormField } from '../components/auth/FormField';
import { BotanicalCornerLeaves, GharwantaLogo } from '../components/auth/GharwantaBrand';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { validateIdentifier, validatePassword } from '../utils/validators';

export function LoginPage() {
  const navigate = useNavigate();
  const { login, savedIdentifier, rememberMePref } = useAuth();
  const { lang, t, toggleLanguage } = useLanguage();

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
    <div className="min-h-screen bg-[#ECE9DF] sm:py-6 sm:px-4 flex justify-center">
      <div className="relative flex w-full max-w-[430px] flex-col overflow-hidden bg-[#FAF8F2] sm:rounded-[34px] sm:border sm:border-[#DFDCD0] sm:shadow-xl">
        {/* Top Header + Language Pill */}
        <div className="relative px-5 pt-4 pb-2">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => toggleLanguage()}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#DFDDD2] bg-white px-3 py-1 text-xs font-semibold text-[#2E312B] shadow-xs hover:bg-[#F5F3EC]"
            >
              <Globe className="h-3.5 w-3.5 text-[#166534]" />
              <span>{lang === 'en' ? 'English' : 'हिंदी'}</span>
              <ChevronDown className="h-3.5 w-3.5 text-[#686B62]" />
            </button>
          </div>

          <div className="mt-1">
            <GharwantaLogo />
          </div>

          <div className="mt-2.5 flex items-center justify-center gap-2.5 px-2">
            <span className="h-px flex-1 bg-[#D8D4C5]" />
            <span className="text-[11px] font-semibold tracking-wide text-[#5B5D54]">
              {t.marketplaceSubtitle}
            </span>
            <span className="h-px flex-1 bg-[#D8D4C5]" />
          </div>
        </div>

        {/* Homemade Goods Illustration Banner */}
        <div className="-mt-1 w-full overflow-hidden">
          <img
            src={bannerImg}
            alt="Homemade mango pickle jar, sprout plants, bamboo cup and woven basket supporting homemade business"
            className="h-44 w-full object-cover object-bottom"
          />
        </div>

        {/* White Overlapping Sheet */}
        <div className="-mt-5 flex flex-1 flex-col rounded-t-[28px] bg-white px-6 pt-6 shadow-[0_-6px_24px_rgba(0,0,0,0.04)]">
          <div className="text-center">
            <h1 className="font-brand text-[23px] font-black text-[#1C1F1A]">
              {t.welcomeBack} <span aria-hidden="true">👋</span>
            </h1>
            <p className="mt-0.5 text-[13px] text-[#666960]">{t.loginSubtitle}</p>
          </div>

          {serverError ? (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700">
              {serverError}
            </div>
          ) : null}

          <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-3.5">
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
                  setForgotOpen(true);
                }}
                className="font-bold text-[#166534] hover:underline"
              >
                {t.forgotPassword}
              </button>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl bg-[#166534] px-5 text-[15px] font-extrabold text-white shadow-md shadow-green-950/15 transition hover:bg-[#14532D] active:scale-[0.99] disabled:opacity-60"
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
          </form>

          <p className="mt-6 text-center text-[13px] text-[#4E5148]">
            {t.noAccount}{' '}
            <Link to="/register" className="font-extrabold text-[#166534] hover:underline">
              {t.registerNow}
            </Link>
          </p>

          <BotanicalCornerLeaves />
        </div>

        {/* Forgot Password Modal */}
        {forgotOpen ? (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
          >
            <div className="w-full max-w-[380px] rounded-3xl bg-white p-6 shadow-2xl">
              <div className="flex items-center justify-between">
                <h2 className="font-brand text-lg font-extrabold text-[#1C1F1A]">
                  {t.forgotPassword}
                </h2>
                <button
                  type="button"
                  onClick={() => setForgotOpen(false)}
                  className="rounded-lg p-1 text-[#686B62] hover:bg-[#F5F4EF]"
                  aria-label="Close"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-1 text-xs text-[#666960]">
                Enter your registered mobile number or email to request a password reset.
              </p>

              <form onSubmit={handleForgotSubmit} className="mt-4 space-y-3.5">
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

                <div className="flex gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setForgotOpen(false)}
                    className="flex-1 rounded-xl border border-[#DFDDD2] py-2.5 text-sm font-bold text-[#3C3F37]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={forgotLoading}
                    className="flex-1 rounded-xl bg-[#166534] py-2.5 text-sm font-extrabold text-white disabled:opacity-60"
                  >
                    {forgotLoading ? 'Sending...' : 'Send'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

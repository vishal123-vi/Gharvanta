import {
  ArrowRight,
  Bike,
  Check,
  ChefHat,
  ChevronLeft,
  Loader2,
  Lock,
  Mail,
  Phone,
  Store,
  User,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FormField } from '../components/auth/FormField';
import { BotanicalCornerLeaves, GharwantaLogo } from '../components/auth/GharwantaBrand';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import {
  validateConfirmPassword,
  validateEmail,
  validateFullName,
  validatePassword,
  validatePhone,
} from '../utils/validators';

const ROLE_OPTIONS = [
  { id: 'customer', icon: User },
  { id: 'seller', icon: Store },
  { id: 'delivery', icon: Bike },
  { id: 'restaurant', icon: ChefHat },
];

export function RegisterPage() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const { t } = useLanguage();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState('customer');
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [legalModal, setLegalModal] = useState(null); // 'terms' | 'privacy' | null

  const clearFieldError = (field) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const nextErrors = {
      fullName: validateFullName(fullName),
      email: validateEmail(email),
      phone: validatePhone(phone),
      password: validatePassword(password, 8),
      confirmPassword: validateConfirmPassword(password, confirmPassword),
      terms: acceptedTerms ? '' : 'Please accept the Terms & Conditions and Privacy Policy',
    };

    if (Object.values(nextErrors).some(Boolean)) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setServerError('');
    setSubmitting(true);

    try {
      await register({
        name: fullName.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        password,
        confirmPassword,
        acceptedTerms,
        role,
      });
      navigate('/welcome', { replace: true });
    } catch (err) {
      setServerError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#ECE9DF] sm:py-6 sm:px-4 flex justify-center">
      <div className="relative flex w-full max-w-[430px] flex-col overflow-hidden bg-[#FAF8F2] sm:rounded-[34px] sm:border sm:border-[#DFDCD0] sm:shadow-xl">
        {/* Top Bar */}
        <div className="flex items-start justify-between px-5 pt-4">
          <button
            type="button"
            onClick={() => navigate('/login')}
            aria-label="Back to Login"
            className="mt-1 rounded-full p-1.5 text-[#2F332C] hover:bg-black/5"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <GharwantaLogo compact />

          <Link
            to="/login"
            className="mt-2 text-[13px] font-extrabold text-[#166534] hover:underline"
          >
            {t.loginLink}
          </Link>
        </div>

        {/* Heading */}
        <div className="mt-3 px-6 text-center">
          <h1 className="font-brand text-[22px] font-black text-[#1C1F1A]">
            {t.createAccountTitle}
          </h1>
          <p className="mt-0.5 text-[12.5px] text-[#666960]">{t.createAccountSubtitle}</p>
        </div>

        {/* Form Body */}
        <div className="mt-4 flex flex-1 flex-col px-5">
          {serverError ? (
            <div className="mb-3 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700">
              {serverError}
            </div>
          ) : null}

          <form onSubmit={handleSubmit} noValidate className="space-y-2.5">
            <FormField
              id="reg-name"
              label={t.fullName}
              stacked
              icon={User}
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value);
                clearFieldError('fullName');
              }}
              placeholder={t.fullNamePlaceholder}
              autoComplete="name"
              error={errors.fullName}
            />

            <FormField
              id="reg-email"
              label={t.emailAddress}
              type="email"
              stacked
              icon={Mail}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                clearFieldError('email');
              }}
              placeholder={t.emailPlaceholder}
              autoComplete="email"
              error={errors.email}
            />

            <FormField
              id="reg-phone"
              label={t.mobileNumber}
              type="tel"
              stacked
              icon={Phone}
              prefix="+91"
              maxLength={10}
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value.replace(/\D/g, ''));
                clearFieldError('phone');
              }}
              placeholder={t.mobilePlaceholder}
              autoComplete="tel"
              error={errors.phone}
            />

            <FormField
              id="reg-password"
              label={t.password}
              type="password"
              stacked
              icon={Lock}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                clearFieldError('password');
              }}
              placeholder={t.passwordPlaceholder}
              autoComplete="new-password"
              error={errors.password}
            />

            <FormField
              id="reg-confirm-password"
              label={t.confirmPassword}
              type="password"
              stacked
              icon={Lock}
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                clearFieldError('confirmPassword');
              }}
              placeholder={t.confirmPlaceholder}
              autoComplete="new-password"
              error={errors.confirmPassword}
            />

            {/* Select Your Role */}
            <div className="pt-1.5">
              <p className="mb-2 text-[12.5px] font-extrabold text-[#1C1F1A]">
                {t.selectRole}
              </p>
              <div className="grid grid-cols-4 gap-2">
                {ROLE_OPTIONS.map((item) => {
                  const Icon = item.icon;
                  const active = role === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setRole(item.id)}
                      className={`relative flex flex-col items-center justify-center rounded-xl border px-1.5 py-2.5 text-center transition ${
                        active
                          ? 'border-2 border-[#166534] bg-[#F1F8F3] shadow-xs'
                          : 'border-[#E5E3DB] bg-white hover:bg-[#F7F6F1]'
                      }`}
                    >
                      {active ? (
                        <span className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#166534] text-white shadow-xs">
                          <Check className="h-2.5 w-2.5 stroke-[3]" />
                        </span>
                      ) : null}
                      <Icon
                        className={`h-5 w-5 ${
                          active ? 'text-[#166534]' : 'text-[#4B4E46]'
                        }`}
                      />
                      <span
                        className={`mt-1.5 whitespace-pre-line text-[10.5px] leading-tight ${
                          active
                            ? 'font-extrabold text-[#166534]'
                            : 'font-semibold text-[#4B4E46]'
                        }`}
                      >
                        {t.roles[item.id]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Terms & Privacy Checkbox */}
            <div className="pt-1">
              <label className="inline-flex cursor-pointer items-start gap-2.5 text-[12px] text-[#3B3E36]">
                <input
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(e) => {
                    setAcceptedTerms(e.target.checked);
                    clearFieldError('terms');
                  }}
                  className="mt-0.5 h-4 w-4 rounded border-[#C8C6BC] accent-[#166534]"
                />
                <span>
                  {t.agreePrefix}{' '}
                  <button
                    type="button"
                    onClick={() => setLegalModal('terms')}
                    className="font-bold text-[#166534] underline"
                  >
                    {t.terms}
                  </button>{' '}
                  {t.andWord}{' '}
                  <button
                    type="button"
                    onClick={() => setLegalModal('privacy')}
                    className="font-bold text-[#166534] underline"
                  >
                    {t.privacy}
                  </button>
                </span>
              </label>
              {errors.terms ? (
                <p className="mt-1 text-[11px] font-semibold text-red-600">
                  {errors.terms}
                </p>
              ) : null}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl bg-[#166534] px-5 text-[15px] font-extrabold text-white shadow-md shadow-green-950/15 transition hover:bg-[#14532D] active:scale-[0.99] disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {t.creatingAccount}
                </>
              ) : (
                <>
                  {t.registerBtn}
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <p className="mt-4 text-center text-[13px] text-[#4E5148]">
            {t.alreadyAccount}{' '}
            <Link to="/login" className="font-extrabold text-[#166534] hover:underline">
              {t.loginLink}
            </Link>
          </p>
        </div>

        <BotanicalCornerLeaves />

        {/* Terms / Privacy Modal */}
        {legalModal ? (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
          >
            <div className="w-full max-w-[380px] rounded-3xl bg-white p-6 shadow-2xl">
              <div className="flex items-center justify-between">
                <h2 className="font-brand text-lg font-extrabold text-[#1C1F1A]">
                  {legalModal === 'terms' ? t.terms : t.privacy}
                </h2>
                <button
                  type="button"
                  onClick={() => setLegalModal(null)}
                  className="rounded-lg p-1 text-[#686B62] hover:bg-[#F5F4EF]"
                  aria-label="Close"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-[#585B52]">
                {legalModal === 'terms'
                  ? 'Gharwanta connects customers with verified home makers, sellers, riders, and local kitchens. Please provide accurate mobile and email details for smooth order delivery.'
                  : 'Your name, mobile number, and email are securely stored for authentication and order updates. Your password is encrypted and never shared.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setAcceptedTerms(true);
                  clearFieldError('terms');
                  setLegalModal(null);
                }}
                className="mt-5 w-full rounded-xl bg-[#166534] py-2.5 text-sm font-extrabold text-white"
              >
                Accept &amp; Close
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

import {
  ArrowRight,
  Bike,
  Check,
  ChefHat,
  Loader2,
  Lock,
  Mail,
  Phone,
  Store,
  User,
} from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import {
  validateConfirmPassword,
  validateEmail,
  validateFullName,
  validatePassword,
  validatePhone,
} from '../../utils/validators';
import { FormField } from './FormField';
import { GoogleAuthButton } from './GoogleAuthButton';

const ROLE_OPTIONS = [
  { id: 'customer', icon: User },
  { id: 'seller', icon: Store },
  { id: 'delivery', icon: Bike },
  { id: 'restaurant', icon: ChefHat },
];

export function RegisterForm({ onSuccess, onSwitchToLogin }) {
  const { register } = useAuth();
  const { t } = useLanguage();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState('customer');
  const [shopName, setShopName] = useState('');
  const [vehicleType, setVehicleType] = useState('Bike');
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [legalText, setLegalText] = useState('');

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
      const user = await register({
        name: fullName.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        password,
        confirmPassword,
        acceptedTerms,
        role,
        shopName: role === 'seller' || role === 'restaurant' ? shopName.trim() : '',
        vehicleType: role === 'delivery' ? vehicleType.trim() : '',
      });
      onSuccess?.(user);
    } catch (err) {
      setServerError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="text-center">
        <h2 className="font-brand text-[21px] font-black text-[#1C1F1A]">
          {t.createAccountTitle}
        </h2>
        <p className="mt-0.5 text-[12.5px] text-[#666960]">{t.createAccountSubtitle}</p>
      </div>

      {serverError ? (
        <div className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700">
          {serverError}
        </div>
      ) : null}

      <form onSubmit={handleSubmit} noValidate className="mt-3.5 space-y-2.5">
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

        <div className="pt-1">
          <p className="mb-1.5 text-[12px] font-extrabold text-[#1C1F1A]">{t.selectRole}</p>
          <div className="grid grid-cols-4 gap-2">
            {ROLE_OPTIONS.map((item) => {
              const Icon = item.icon;
              const active = role === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setRole(item.id)}
                  className={`relative flex flex-col items-center justify-center rounded-xl border px-1 py-2 text-center transition ${
                    active
                      ? 'border-2 border-[#166534] bg-[#F1F8F3]'
                      : 'border-[#E5E3DB] bg-white hover:bg-[#F7F6F1]'
                  }`}
                >
                  {active ? (
                    <span className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#166534] text-white">
                      <Check className="h-2.5 w-2.5 stroke-[3]" />
                    </span>
                  ) : null}
                  <Icon className={`h-4 w-4 ${active ? 'text-[#166534]' : 'text-[#4B4E46]'}`} />
                  <span
                    className={`mt-1 whitespace-pre-line text-[10px] leading-tight ${
                      active ? 'font-extrabold text-[#166534]' : 'font-semibold text-[#4B4E46]'
                    }`}
                  >
                    {t.roles[item.id]}
                  </span>
                </button>
              );
            })}
          </div>

          {role === 'seller' || role === 'restaurant' ? (
            <div className="mt-2.5">
              <FormField
                id="reg-shop-name"
                label={role === 'restaurant' ? 'Kitchen / Restaurant Name' : 'Shop / Rasoi Name'}
                stacked
                icon={Store}
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
                placeholder="e.g. Maa Annapurna Rasoi"
              />
            </div>
          ) : null}

          {role === 'delivery' ? (
            <div className="mt-2.5">
              <FormField
                id="reg-vehicle"
                label="Delivery Vehicle"
                stacked
                icon={Bike}
                value={vehicleType}
                onChange={(e) => setVehicleType(e.target.value)}
                placeholder="e.g. Bike / Scooter / Cycle"
              />
            </div>
          ) : null}
        </div>

        <div className="pt-0.5">
          <label className="inline-flex cursor-pointer items-start gap-2 text-[11.5px] text-[#3B3E36]">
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
                onClick={() =>
                  setLegalText(
                    'Gharwanta connects buyers with verified local homemade creators. Provide accurate mobile & email details for order delivery.'
                  )
                }
                className="font-bold text-[#166534] underline"
              >
                {t.terms}
              </button>{' '}
              {t.andWord}{' '}
              <button
                type="button"
                onClick={() =>
                  setLegalText(
                    'Your personal information is encrypted and used only for order management and customer support.'
                  )
                }
                className="font-bold text-[#166534] underline"
              >
                {t.privacy}
              </button>
            </span>
          </label>
          {errors.terms ? (
            <p className="mt-1 text-[11px] font-semibold text-red-600">{errors.terms}</p>
          ) : null}
          {legalText ? (
            <div className="mt-1.5 rounded-xl bg-[#F5F4EF] p-2.5 text-[11px] text-[#4B5563]">
              {legalText}
            </div>
          ) : null}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[#166534] px-5 text-[15px] font-extrabold text-white shadow-md shadow-green-950/15 transition hover:bg-[#14532D] active:scale-[0.99] disabled:opacity-60"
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

        <GoogleAuthButton
          role={role}
          onSuccess={onSuccess}
          onError={(msg) => setServerError(msg)}
          label="Sign up with Google"
        />
      </form>

      <p className="mt-4 text-center text-[13px] text-[#4E5148]">
        {t.alreadyAccount}{' '}
        <button
          type="button"
          onClick={onSwitchToLogin}
          className="font-extrabold text-[#166534] hover:underline"
        >
          {t.loginLink}
        </button>
      </p>
    </div>
  );
}

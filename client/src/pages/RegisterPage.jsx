import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthShell } from '../components/auth/AuthShell';
import { FormField } from '../components/auth/FormField';
import { useAuth } from '../context/AuthContext';
import {
  validateConfirmPassword,
  validateEmail,
  validateFullName,
  validatePassword,
  validatePhone,
} from '../utils/validators';

export function RegisterPage() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);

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
      password: validatePassword(password, 6),
      confirmPassword: validateConfirmPassword(password, confirmPassword),
      terms: acceptedTerms ? '' : 'Please accept the Terms & Conditions to continue',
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
      });
      navigate('/welcome', { replace: true });
    } catch (err) {
      setServerError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Create your account"
      subtitle="Takes less than a minute — save your details for faster orders."
    >
      {serverError ? (
        <div className="mb-4 rounded-lg border border-[#F2B8B5] bg-[#FDF2F2] px-3.5 py-2.5 text-xs font-medium text-[#B42318]">
          {serverError}
        </div>
      ) : null}

      <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
        <FormField
          id="reg-name"
          label="Full name"
          type="text"
          value={fullName}
          onChange={(e) => {
            setFullName(e.target.value);
            clearFieldError('fullName');
          }}
          placeholder="Sunita Devi"
          autoComplete="name"
          required
          error={errors.fullName}
        />

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <FormField
            id="reg-phone"
            label="Mobile number"
            type="tel"
            maxLength={10}
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value.replace(/\D/g, ''));
              clearFieldError('phone');
            }}
            placeholder="10-digit number"
            autoComplete="tel"
            required
            error={errors.phone}
          />

          <FormField
            id="reg-email"
            label="Email address"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              clearFieldError('email');
            }}
            placeholder="name@example.com"
            autoComplete="email"
            required
            error={errors.email}
          />
        </div>

        <FormField
          id="reg-password"
          label="Password"
          type="password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            clearFieldError('password');
          }}
          placeholder="Create a password"
          hint="Min. 6 characters"
          autoComplete="new-password"
          required
          error={errors.password}
        />

        <FormField
          id="reg-confirm-password"
          label="Confirm password"
          type="password"
          value={confirmPassword}
          onChange={(e) => {
            setConfirmPassword(e.target.value);
            clearFieldError('confirmPassword');
          }}
          placeholder="Re-enter password"
          autoComplete="new-password"
          required
          error={errors.confirmPassword}
        />

        <div className="pt-1">
          <label className="inline-flex cursor-pointer items-start gap-2.5 text-xs text-[#4D3F34]">
            <input
              type="checkbox"
              checked={acceptedTerms}
              onChange={(e) => {
                setAcceptedTerms(e.target.checked);
                clearFieldError('terms');
              }}
              className="mt-0.5 h-4 w-4 rounded border-[#CBB9A3] accent-[#9E3B16]"
            />
            <span>
              I agree to Gharvanta&apos;s{' '}
              <button
                type="button"
                onClick={() => setTermsOpen(true)}
                className="font-semibold text-[#9E3B16] underline hover:text-[#7D2C0F]"
              >
                Terms &amp; Conditions
              </button>
            </span>
          </label>
          {errors.terms ? (
            <p className="mt-1 text-xs font-medium text-[#B42318]">{errors.terms}</p>
          ) : null}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="mt-2 w-full rounded-lg bg-[#9E3B16] px-4 py-3 text-sm font-semibold text-[#FFFDF9] transition hover:bg-[#843011] disabled:opacity-60"
        >
          {submitting ? 'Creating account...' : 'Create account'}
        </button>
      </form>

      <p className="mt-6 text-sm text-[#645345]">
        Already registered?{' '}
        <Link to="/login" className="font-semibold text-[#9E3B16] hover:underline">
          Sign in
        </Link>
      </p>

      {termsOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E1712]/50 p-4"
        >
          <div className="w-full max-w-md rounded-xl border border-[#DFD2BE] bg-[#FCF9F4] p-6 shadow-lg">
            <div className="flex items-center justify-between">
              <h2 className="font-editorial text-xl font-semibold text-[#1E1712]">
                Terms &amp; Conditions
              </h2>
              <button
                type="button"
                onClick={() => setTermsOpen(false)}
                className="text-xs font-medium text-[#6B5A4C] hover:text-[#1E1712]"
              >
                Close
              </button>
            </div>
            <div className="mt-3 space-y-2.5 text-xs leading-relaxed text-[#57473A]">
              <p>
                1. Gharvanta connects customers directly with local home makers preparing
                traditional homemade products.
              </p>
              <p>
                2. Please ensure your mobile number and email address are accurate for order
                confirmation and delivery coordination.
              </p>
              <p>
                3. Your password is encrypted before storage and never shared with third parties.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setAcceptedTerms(true);
                clearFieldError('terms');
                setTermsOpen(false);
              }}
              className="mt-5 w-full rounded-lg bg-[#9E3B16] py-2.5 text-sm font-semibold text-white hover:bg-[#843011]"
            >
              Accept &amp; Close
            </button>
          </div>
        </div>
      ) : null}
    </AuthShell>
  );
}

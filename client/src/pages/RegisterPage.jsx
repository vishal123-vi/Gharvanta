import { AlertCircle, Loader2, Lock, Mail, Phone, User, X } from 'lucide-react';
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
      title="Create Account"
      subtitle="Join Gharvanta to shop authentic homemade & handmade products."
    >
      {serverError ? (
        <div className="mb-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{serverError}</span>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
        <FormField
          id="reg-name"
          label="Full Name"
          type="text"
          value={fullName}
          onChange={(e) => {
            setFullName(e.target.value);
            clearFieldError('fullName');
          }}
          placeholder="e.g., Sunita Devi"
          icon={User}
          autoComplete="name"
          required
          error={errors.fullName}
        />

        <FormField
          id="reg-email"
          label="Email Address"
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            clearFieldError('email');
          }}
          placeholder="sunita@example.com"
          icon={Mail}
          autoComplete="email"
          required
          error={errors.email}
        />

        <FormField
          id="reg-phone"
          label="Mobile Number"
          type="tel"
          maxLength={10}
          value={phone}
          onChange={(e) => {
            setPhone(e.target.value.replace(/\D/g, ''));
            clearFieldError('phone');
          }}
          placeholder="10-digit mobile number"
          icon={Phone}
          autoComplete="tel"
          required
          error={errors.phone}
        />

        <FormField
          id="reg-password"
          label="Password"
          type="password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            clearFieldError('password');
          }}
          placeholder="Minimum 6 characters"
          icon={Lock}
          autoComplete="new-password"
          required
          error={errors.password}
        />

        <FormField
          id="reg-confirm-password"
          label="Confirm Password"
          type="password"
          value={confirmPassword}
          onChange={(e) => {
            setConfirmPassword(e.target.value);
            clearFieldError('confirmPassword');
          }}
          placeholder="Re-enter your password"
          icon={Lock}
          autoComplete="new-password"
          required
          error={errors.confirmPassword}
        />

        <div>
          <label className="inline-flex cursor-pointer items-start gap-2.5 text-xs text-stone-700">
            <input
              type="checkbox"
              checked={acceptedTerms}
              onChange={(e) => {
                setAcceptedTerms(e.target.checked);
                clearFieldError('terms');
              }}
              className="mt-0.5 h-4 w-4 rounded border-amber-300 accent-amber-700"
            />
            <span>
              I agree to the{' '}
              <button
                type="button"
                onClick={() => setTermsOpen(true)}
                className="font-bold text-amber-800 underline hover:text-amber-950"
              >
                Terms &amp; Conditions
              </button>
            </span>
          </label>
          {errors.terms ? (
            <p className="mt-1.5 flex items-center gap-1 text-xs font-semibold text-red-600">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              <span>{errors.terms}</span>
            </p>
          ) : null}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="mt-2 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-amber-700 px-4 text-sm font-extrabold text-white shadow-md shadow-amber-900/15 transition hover:bg-amber-800 active:scale-[0.99] disabled:opacity-60"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Creating Account...
            </>
          ) : (
            'Create Account'
          )}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-stone-600">
        Already have an account?{' '}
        <Link to="/login" className="font-extrabold text-amber-800 hover:underline">
          Login
        </Link>
      </p>

      {/* Terms Modal */}
      {termsOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/50 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-3xl border border-amber-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-black text-stone-900">Terms &amp; Conditions</h2>
              <button
                type="button"
                onClick={() => setTermsOpen(false)}
                className="rounded-lg p-1.5 text-stone-500 hover:bg-amber-50"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-3 space-y-2.5 text-xs leading-relaxed text-stone-600">
              <p>
                1. Gharvanta connects customers with verified local home creators and makers of
                homemade goods.
              </p>
              <p>
                2. Please provide a valid mobile number and email address for order updates and
                account recovery.
              </p>
              <p>
                3. Your credentials are encrypted and stored securely on the Gharvanta server.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setAcceptedTerms(true);
                clearFieldError('terms');
                setTermsOpen(false);
              }}
              className="mt-5 w-full rounded-xl bg-amber-700 py-2.5 text-sm font-extrabold text-white hover:bg-amber-800"
            >
              Accept &amp; Close
            </button>
          </div>
        </div>
      ) : null}
    </AuthShell>
  );
}

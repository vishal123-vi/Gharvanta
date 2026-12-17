const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[6-9]\d{9}$/;

export function validateFullName(name) {
  const trimmed = String(name || '').trim();
  if (!trimmed) return 'Full name is required';
  if (trimmed.length < 2) return 'Enter at least 2 characters';
  return '';
}

export function validateEmail(email) {
  const trimmed = String(email || '').trim();
  if (!trimmed) return 'Email address is required';
  if (!EMAIL_REGEX.test(trimmed)) return 'Enter a valid email address';
  return '';
}

export function validatePhone(phone) {
  const trimmed = String(phone || '').trim();
  if (!trimmed) return 'Mobile number is required';
  if (!PHONE_REGEX.test(trimmed)) return 'Enter a valid 10-digit Indian mobile number';
  return '';
}

export function validateIdentifier(identifier) {
  const trimmed = String(identifier || '').trim();
  if (!trimmed) return 'Mobile number or email is required';
  if (trimmed.includes('@')) {
    return EMAIL_REGEX.test(trimmed) ? '' : 'Enter a valid email address';
  }
  return PHONE_REGEX.test(trimmed) ? '' : 'Enter a valid 10-digit mobile number or email';
}

export function validatePassword(password, minLength = 6) {
  const value = String(password || '');
  if (!value) return 'Password is required';
  if (value.length < minLength) {
    return `Password must be at least ${minLength} characters`;
  }
  return '';
}

export function validateConfirmPassword(password, confirmPassword) {
  if (!confirmPassword) return 'Please confirm your password';
  if (String(password) !== String(confirmPassword)) {
    return 'Passwords do not match';
  }
  return '';
}

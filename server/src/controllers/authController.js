import bcrypt from 'bcryptjs';
import { OAuth2Client } from 'google-auth-library';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function signToken(userId, rememberMe = true) {
  return jwt.sign({ id: userId }, env.jwtSecret, {
    expiresIn: rememberMe ? env.jwtExpiresIn : '1d',
  });
}

function serializeUser(user) {
  return {
    id: user._id,
    name: user.name,
    phone: user.phone || '',
    email: user.email || '',
    authProvider: user.authProvider || 'local',
    role: user.role,
    shopName: user.shopName || '',
    shopCity: user.shopCity || '',
    avatar: user.avatar || '',
    vehicleType: user.vehicleType || '',
    isAvailableForDelivery: user.isAvailableForDelivery !== false,
    notificationsEnabled: user.notificationsEnabled !== false,
    preferredTheme: user.preferredTheme || 'light',
    savedAddresses: user.savedAddresses,
    acceptedTermsAt: user.acceptedTermsAt || null,
  };
}

const PUBLIC_ROLES = ['customer', 'seller', 'delivery', 'restaurant'];

export const register = asyncHandler(async (req, res) => {
  const {
    name,
    email,
    phone,
    password,
    confirmPassword,
    acceptedTerms,
    role,
    shopName,
    shopCity,
    vehicleType,
  } = req.body;
  if (!name || !phone || !password) {
    throw new ApiError(400, 'Full Name, mobile number, and password are required');
  }
  if (String(password).length < 6 && req.body.email !== undefined) {
    throw new ApiError(400, 'Password must be at least 6 characters');
  }
  if (String(password).length < 4) {
    throw new ApiError(400, 'Password/PIN must be at least 4 characters');
  }
  if (confirmPassword !== undefined && String(password) !== String(confirmPassword)) {
    throw new ApiError(400, 'Password and Confirm Password do not match');
  }
  if (acceptedTerms === false) {
    throw new ApiError(400, 'Please accept the Terms & Conditions to continue');
  }

  const assignedRole = PUBLIC_ROLES.includes(role) ? role : 'customer';

  const normalizedPhone = String(phone).trim();
  const normalizedEmail = email ? String(email).trim().toLowerCase() : '';

  const duplicateFilters = [{ phone: normalizedPhone }];
  if (normalizedEmail) {
    duplicateFilters.push({ email: normalizedEmail });
  }

  const existing = await User.findOne({ $or: duplicateFilters });
  if (existing) {
    if (existing.phone === normalizedPhone) {
      throw new ApiError(409, 'This mobile number is already registered. Please login.');
    }
    throw new ApiError(409, 'This email address is already registered. Please login.');
  }

  const passwordHash = await bcrypt.hash(String(password), 10);
  const userPayload = {
    name: String(name).trim(),
    phone: normalizedPhone,
    passwordHash,
    role: assignedRole,
    shopName: shopName ? String(shopName).trim() : '',
    shopCity: shopCity ? String(shopCity).trim() : '',
    vehicleType: vehicleType ? String(vehicleType).trim() : '',
    acceptedTermsAt: acceptedTerms ? new Date() : null,
  };
  if (normalizedEmail) {
    userPayload.email = normalizedEmail;
  }

  const user = await User.create(userPayload);
  const token = signToken(user._id, true);

  res.status(201).json({
    success: true,
    token,
    user: serializeUser(user),
  });
});

export const login = asyncHandler(async (req, res) => {
  const { identifier, phone, email, password, rememberMe = true } = req.body;
  const rawIdentifier = String(identifier || phone || email || '').trim();

  if (!rawIdentifier || !password) {
    throw new ApiError(400, 'Mobile number/email and password are required');
  }

  const query = rawIdentifier.includes('@')
    ? { email: rawIdentifier.toLowerCase() }
    : { phone: rawIdentifier };

  const user = await User.findOne(query).select('+passwordHash');
  if (!user || !(await user.comparePassword(String(password)))) {
    throw new ApiError(401, 'Invalid mobile number/email or password');
  }

  if (!user.isActive) {
    throw new ApiError(403, 'Your account has been disabled');
  }

  const token = signToken(user._id, Boolean(rememberMe));
  res.json({
    success: true,
    token,
    user: serializeUser(user),
  });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const rawIdentifier = String(req.body?.identifier || '').trim();
  if (!rawIdentifier) {
    throw new ApiError(400, 'Please enter your registered mobile number or email');
  }

  const isEmail = rawIdentifier.includes('@');
  if (isEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawIdentifier)) {
    throw new ApiError(400, 'Please enter a valid email address');
  }
  if (!isEmail && !/^[6-9]\d{9}$/.test(rawIdentifier)) {
    throw new ApiError(400, 'Please enter a valid 10-digit mobile number');
  }

  // Real OTP/Email reset delivery requires configured SMTP or SMS provider
  throw new ApiError(
    501,
    'Password reset OTP/Email service is not configured on this server yet.'
  );
});

export const getGoogleAuthConfig = asyncHandler(async (_req, res) => {
  res.json({
    success: true,
    enabled: Boolean(env.googleClientId),
    clientId: env.googleClientId || '',
  });
});

export const googleLogin = asyncHandler(async (req, res) => {
  if (!env.googleClientId) {
    throw new ApiError(
      501,
      'Google Sign-In is not configured on the server yet. Add GOOGLE_CLIENT_ID in server/.env.'
    );
  }

  const { credential, role } = req.body;
  if (!credential) {
    throw new ApiError(400, 'Google credential token is required');
  }

  const oauthClient = new OAuth2Client(env.googleClientId);
  let payload;
  try {
    const ticket = await oauthClient.verifyIdToken({
      idToken: credential,
      audience: env.googleClientId,
    });
    payload = ticket.getPayload();
  } catch {
    throw new ApiError(401, 'Invalid or expired Google credential');
  }

  if (!payload?.sub || !payload?.email || !payload.email_verified) {
    throw new ApiError(401, 'Google account email must be verified');
  }

  const normalizedEmail = String(payload.email).trim().toLowerCase();
  let user = await User.findOne({
    $or: [{ googleId: payload.sub }, { email: normalizedEmail }],
  });

  if (!user) {
    const assignedRole = PUBLIC_ROLES.includes(role) ? role : 'customer';
    user = await User.create({
      name: payload.name || normalizedEmail.split('@')[0],
      email: normalizedEmail,
      googleId: payload.sub,
      avatar: payload.picture || '',
      authProvider: 'google',
      role: assignedRole,
      acceptedTermsAt: new Date(),
    });
  } else {
    if (!user.isActive) {
      throw new ApiError(403, 'Your account has been disabled');
    }
    if (!user.googleId) {
      user.googleId = payload.sub;
      await user.save();
    }
  }

  const token = signToken(user._id, true);
  res.json({
    success: true,
    token,
    user: serializeUser(user),
  });
});

export const getMe = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    user: serializeUser(req.user),
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const {
    name,
    email,
    phone,
    shopName,
    shopCity,
    vehicleType,
    isAvailableForDelivery,
    notificationsEnabled,
    preferredTheme,
    avatar,
  } = req.body;

  if (name && String(name).trim().length >= 2) user.name = String(name).trim();

  if (email !== undefined) {
    const normalizedEmail = String(email).trim().toLowerCase();
    if (normalizedEmail && normalizedEmail !== user.email) {
      const taken = await User.findOne({ email: normalizedEmail, _id: { $ne: user._id } });
      if (taken) {
        throw new ApiError(409, 'Ye email kisi aur account se linked hai');
      }
      user.email = normalizedEmail;
    }
  }

  if (phone !== undefined) {
    const normalizedPhone = String(phone).trim();
    if (normalizedPhone && normalizedPhone !== user.phone) {
      const taken = await User.findOne({ phone: normalizedPhone, _id: { $ne: user._id } });
      if (taken) {
        throw new ApiError(409, 'Ye mobile number kisi aur account me registered hai');
      }
      user.phone = normalizedPhone;
    }
  }

  if (shopName !== undefined) user.shopName = String(shopName).trim();
  if (shopCity !== undefined) user.shopCity = String(shopCity).trim();
  if (vehicleType !== undefined) user.vehicleType = String(vehicleType).trim();
  if (typeof isAvailableForDelivery === 'boolean') {
    user.isAvailableForDelivery = isAvailableForDelivery;
  }
  if (typeof notificationsEnabled === 'boolean') {
    user.notificationsEnabled = notificationsEnabled;
  }
  if (preferredTheme && ['light', 'dark'].includes(preferredTheme)) {
    user.preferredTheme = preferredTheme;
  }
  if (avatar !== undefined) {
    const val = String(avatar).trim();
    if (val === '') {
      user.avatar = '';
    } else {
      const validFormat =
        /^data:image\/(png|jpeg|jpg|webp);base64,/i.test(val) ||
        /^https?:\/\//i.test(val);
      if (!validFormat) {
        throw new ApiError(400, 'Sirf PNG, JPG ya WebP image upload karein');
      }
      if (val.length > 500000) {
        throw new ApiError(400, 'Profile photo bahut badi hai (max ~350KB)');
      }
      user.avatar = val;
    }
  }

  await user.save();
  res.json({ success: true, user: serializeUser(user) });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword, confirmPassword } = req.body;
  if (!newPassword || String(newPassword).length < 6) {
    throw new ApiError(400, 'Naya password kam se kam 6 characters ka hona chahiye');
  }
  if (confirmPassword !== undefined && String(newPassword) !== String(confirmPassword)) {
    throw new ApiError(400, 'New password aur Confirm password match nahi kar rahe');
  }

  const user = await User.findById(req.user._id).select('+passwordHash');
  if (!user) {
    throw new ApiError(404, 'User nahi mila');
  }

  if (user.passwordHash) {
    if (!currentPassword || !(await user.comparePassword(String(currentPassword)))) {
      throw new ApiError(401, 'Current password galat hai');
    }
  }

  user.passwordHash = await bcrypt.hash(String(newPassword), 10);
  await user.save();

  res.json({ success: true, message: 'Password safaltapoorvak update ho gaya' });
});

export const addAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  user.savedAddresses.push(req.body);
  await user.save();

  res.status(201).json({
    success: true,
    savedAddresses: user.savedAddresses,
  });
});

export const deleteAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  user.savedAddresses = user.savedAddresses.filter(
    (addr) => String(addr._id) !== req.params.addressId
  );
  await user.save();

  res.json({
    success: true,
    savedAddresses: user.savedAddresses,
  });
});

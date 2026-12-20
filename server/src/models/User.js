import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const addressSchema = new mongoose.Schema(
  {
    label: {
      type: String,
      enum: ['Home', 'Work', 'Shop', 'Other'],
      default: 'Home',
    },
    isDefault: { type: Boolean, default: false },
    fullName: { type: String, required: true, trim: true },
    phone: {
      type: String,
      required: true,
      trim: true,
      match: [/^[6-9]\d{9}$/, 'Valid 10-digit mobile number required'],
    },
    alternatePhone: { type: String, trim: true, default: '' },
    villageOrStreet: { type: String, required: true, trim: true },
    landmark: { type: String, trim: true, default: '' },
    tehsil: { type: String, trim: true, default: '' },
    district: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    pincode: {
      type: String,
      required: true,
      trim: true,
      match: [/^\d{6}$/, 'Valid 6-digit pincode required'],
    },
  },
  { _id: true }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2 },
    phone: {
      type: String,
      required: function isPhoneRequired() {
        return this.authProvider !== 'google';
      },
      unique: true,
      sparse: true,
      trim: true,
      match: [/^[6-9]\d{9}$/, 'Valid 10-digit mobile number required'],
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      unique: true,
      sparse: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Valid email address required'],
    },
    googleId: {
      type: String,
      unique: true,
      sparse: true,
    },
    authProvider: {
      type: String,
      enum: ['local', 'google'],
      default: 'local',
    },
    passwordHash: {
      type: String,
      required: function isPasswordRequired() {
        return this.authProvider !== 'google';
      },
      select: false,
    },
    acceptedTermsAt: { type: Date, default: null },
    role: {
      type: String,
      enum: ['customer', 'seller', 'delivery', 'restaurant', 'admin'],
      default: 'customer',
    },
    shopName: { type: String, trim: true, default: '' },
    shopCity: { type: String, trim: true, default: '' },
    avatar: { type: String, default: '' },
    gender: {
      type: String,
      enum: ['', 'male', 'female', 'other'],
      default: '',
    },
    dateOfBirth: { type: String, trim: true, default: '' },
    vehicleType: { type: String, trim: true, default: '' },
    isAvailableForDelivery: { type: Boolean, default: true },
    notificationsEnabled: { type: Boolean, default: true },
    notificationPrefs: {
      orderUpdates: { type: Boolean, default: true },
      offers: { type: Boolean, default: true },
      paymentAlerts: { type: Boolean, default: true },
      channels: {
        push: { type: Boolean, default: true },
        sms: { type: Boolean, default: true },
        email: { type: Boolean, default: true },
        whatsapp: { type: Boolean, default: false },
      },
    },
    preferredLanguage: {
      type: String,
      enum: ['en', 'hi'],
      default: 'en',
    },
    preferredTheme: {
      type: String,
      enum: ['light', 'dark', 'system'],
      default: 'light',
    },
    twoFactorEnabled: { type: Boolean, default: false },
    activeSessions: [
      {
        sessionId: { type: String, required: true },
        device: { type: String, default: 'Web Browser' },
        lastActiveAt: { type: Date, default: Date.now },
      },
    ],
    savedAddresses: { type: [addressSchema], default: [] },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

/**
 * Compare plaintext password/PIN against stored bcrypt hash.
 */
userSchema.methods.comparePassword = async function comparePassword(candidatePassword) {
  if (!this.passwordHash) return false;
  return bcrypt.compare(candidatePassword, this.passwordHash);
};

export const User = mongoose.model('User', userSchema);

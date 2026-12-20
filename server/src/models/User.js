import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const addressSchema = new mongoose.Schema(
  {
    label: {
      type: String,
      enum: ['Home', 'Shop', 'Other'],
      default: 'Home',
    },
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
    vehicleType: { type: String, trim: true, default: '' },
    isAvailableForDelivery: { type: Boolean, default: true },
    notificationsEnabled: { type: Boolean, default: true },
    preferredTheme: {
      type: String,
      enum: ['light', 'dark'],
      default: 'light',
    },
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

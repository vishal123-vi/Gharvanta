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
      required: true,
      unique: true,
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
    passwordHash: { type: String, required: true, select: false },
    acceptedTermsAt: { type: Date, default: null },
    role: {
      type: String,
      enum: ['customer', 'seller', 'delivery', 'restaurant', 'admin'],
      default: 'customer',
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
  return bcrypt.compare(candidatePassword, this.passwordHash);
};

export const User = mongoose.model('User', userSchema);

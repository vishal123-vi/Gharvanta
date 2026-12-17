import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function signToken(userId) {
  return jwt.sign({ id: userId }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
}

function serializeUser(user) {
  return {
    id: user._id,
    name: user.name,
    phone: user.phone,
    role: user.role,
    savedAddresses: user.savedAddresses,
  };
}

export const register = asyncHandler(async (req, res) => {
  const { name, phone, password } = req.body;
  if (!name || !phone || !password) {
    throw new ApiError(400, 'Naam, mobile number aur password/PIN sabhi zaroori hain');
  }
  if (String(password).length < 4) {
    throw new ApiError(400, 'Password/PIN kam se kam 4 akshar ya ank ka hona chahiye');
  }

  const normalizedPhone = String(phone).trim();
  const existing = await User.findOne({ phone: normalizedPhone });
  if (existing) {
    throw new ApiError(409, 'Ye mobile number pehle se registered hai, kripya login karein');
  }

  const passwordHash = await bcrypt.hash(String(password), 10);
  const user = await User.create({
    name: String(name).trim(),
    phone: normalizedPhone,
    passwordHash,
    role: 'customer',
  });

  const token = signToken(user._id);
  res.status(201).json({
    success: true,
    token,
    user: serializeUser(user),
  });
});

export const login = asyncHandler(async (req, res) => {
  const { phone, password } = req.body;
  if (!phone || !password) {
    throw new ApiError(400, 'Mobile number aur password/PIN daalein');
  }

  const user = await User.findOne({ phone: String(phone).trim() }).select('+passwordHash');
  if (!user || !(await user.comparePassword(String(password)))) {
    throw new ApiError(401, 'Galat mobile number ya password/PIN');
  }

  if (!user.isActive) {
    throw new ApiError(403, 'Aapka account disable kar diya gaya hai');
  }

  const token = signToken(user._id);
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

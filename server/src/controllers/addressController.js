import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listAddresses = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  res.json({ success: true, addresses: user.savedAddresses || [] });
});

function normalizeAddressPayload(body = {}) {
  const payload = { ...body };
  if (!payload.villageOrStreet) {
    const combined = [payload.houseNo, payload.area].filter(Boolean).join(', ').trim();
    if (combined) payload.villageOrStreet = combined;
  }
  if (!payload.district && payload.city) {
    payload.district = String(payload.city).trim();
  }
  return payload;
}

export const createAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const payload = normalizeAddressPayload(req.body);

  if (payload.isDefault || user.savedAddresses.length === 0) {
    user.savedAddresses.forEach((a) => {
      a.isDefault = false;
    });
    payload.isDefault = true;
  }

  user.savedAddresses.push(payload);
  await user.save();

  res.status(201).json({
    success: true,
    addresses: user.savedAddresses,
    savedAddresses: user.savedAddresses,
  });
});

export const updateAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const address = user.savedAddresses.id(req.params.id);
  if (!address) {
    throw new ApiError(404, 'Address nahi mila');
  }

  const normalizedBody = normalizeAddressPayload(req.body);
  if (normalizedBody.isDefault) {
    user.savedAddresses.forEach((a) => {
      a.isDefault = false;
    });
  }

  const allowed = [
    'label',
    'isDefault',
    'fullName',
    'phone',
    'alternatePhone',
    'villageOrStreet',
    'landmark',
    'tehsil',
    'district',
    'state',
    'pincode',
  ];
  for (const key of allowed) {
    if (normalizedBody[key] !== undefined) {
      address[key] = normalizedBody[key];
    }
  }

  await user.save();
  res.json({
    success: true,
    addresses: user.savedAddresses,
    savedAddresses: user.savedAddresses,
  });
});

export const deleteAddressById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const target = user.savedAddresses.id(req.params.id);
  if (!target) {
    throw new ApiError(404, 'Address nahi mila');
  }

  const wasDefault = target.isDefault;
  user.savedAddresses = user.savedAddresses.filter(
    (a) => String(a._id) !== String(req.params.id)
  );
  if (wasDefault && user.savedAddresses.length > 0) {
    user.savedAddresses[0].isDefault = true;
  }

  await user.save();
  res.json({
    success: true,
    addresses: user.savedAddresses,
    savedAddresses: user.savedAddresses,
  });
});

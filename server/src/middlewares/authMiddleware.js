import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function extractToken(req) {
  const header = req.headers.authorization || '';
  if (header.startsWith('Bearer ')) {
    return header.slice(7).trim();
  }
  return null;
}

/**
 * Require a valid Bearer JWT and attach user document to req.user.
 */
export const protect = asyncHandler(async (req, _res, next) => {
  const token = extractToken(req);
  if (!token) {
    throw new ApiError(401, 'Kripya pehle login karein (Authorization token missing)');
  }

  const decoded = jwt.verify(token, env.jwtSecret);
  const user = await User.findById(decoded.id);
  if (!user || !user.isActive) {
    throw new ApiError(401, 'User account active nahi hai ya nahi mila');
  }

  req.user = user;
  next();
});

/**
 * Attach req.user if a valid token is provided; otherwise proceed as guest.
 */
export const optionalAuth = asyncHandler(async (req, _res, next) => {
  const token = extractToken(req);
  if (!token) {
    req.user = null;
    return next();
  }

  try {
    const decoded = jwt.verify(token, env.jwtSecret);
    const user = await User.findById(decoded.id);
    req.user = user && user.isActive ? user : null;
  } catch {
    req.user = null;
  }
  next();
});

/**
 * Restrict access to specific user roles.
 */
export function requireRoles(...roles) {
  return (req, _res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(
        new ApiError(403, `Access denied. Required role: ${roles.join(' or ')}`)
      );
    }
    return next();
  };
}

/**
 * Restrict access to admin users only.
 */
export function requireAdmin(req, _res, next) {
  return requireRoles('admin')(req, _res, next);
}

import rateLimit from 'express-rate-limit';

function createRateLimiter(limit, message) {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message },
  });
}

export const authRateLimiter = createRateLimiter(
  10,
  'Too many authentication attempts. Please try again in 15 minutes.'
);

export const orderTrackingRateLimiter = createRateLimiter(
  30,
  'Too many order tracking attempts. Please try again in 15 minutes.'
);

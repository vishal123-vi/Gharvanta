import dotenv from 'dotenv';

dotenv.config();

const nodeEnv = process.env.NODE_ENV || 'development';
const mongoUri = process.env.MONGO_URI || '';
const configuredJwtSecret = process.env.JWT_SECRET || '';
const isProduction = nodeEnv === 'production';

if (isProduction && !mongoUri) {
  throw new Error('MONGO_URI is required when NODE_ENV=production');
}

if (
  isProduction &&
  (!configuredJwtSecret ||
    configuredJwtSecret.length < 32 ||
    configuredJwtSecret === 'replace_with_a_strong_secret_key')
) {
  throw new Error('Set a unique JWT_SECRET of at least 32 characters in production');
}

const trustProxyHops = Number(process.env.TRUST_PROXY_HOPS || 0);
if (!Number.isInteger(trustProxyHops) || trustProxyHops < 0) {
  throw new Error('TRUST_PROXY_HOPS must be a non-negative integer');
}

/**
 * Validated runtime configuration loaded from environment variables.
 */
export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv,
  mongoUri,
  jwtSecret: configuredJwtSecret || 'gharvanta_dev_secret_change_in_prod',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '30d',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  googleClientId: process.env.GOOGLE_CLIENT_ID || '',
  freeDeliveryThreshold: Number(process.env.FREE_DELIVERY_THRESHOLD) || 499,
  deliveryCharge: Number(process.env.DELIVERY_CHARGE) || 40,
  trustProxyHops,
};

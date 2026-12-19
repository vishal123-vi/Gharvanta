import dotenv from 'dotenv';

dotenv.config();

/**
 * Validated runtime configuration loaded from environment variables.
 */
export const env = {
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGO_URI || '',
  jwtSecret: process.env.JWT_SECRET || 'gharvanta_dev_secret_change_in_prod',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '30d',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  googleClientId: process.env.GOOGLE_CLIENT_ID || '',
  freeDeliveryThreshold: Number(process.env.FREE_DELIVERY_THRESHOLD) || 499,
  deliveryCharge: Number(process.env.DELIVERY_CHARGE) || 40,
};

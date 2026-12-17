import { Platform } from 'react-native';

/**
 * Default backend URL:
 * - Android emulator reaches host machine localhost via 10.0.2.2
 * - Web / local reaches localhost directly
 * - Physical Android devices should set EXPO_PUBLIC_API_URL in mobile/.env
 */
const DEFAULT_API_URL =
  Platform.OS === 'android' ? 'http://10.0.2.2:5000/api' : 'http://localhost:5000/api';

export const APP_CONFIG = {
  apiBaseUrl: process.env.EXPO_PUBLIC_API_URL || DEFAULT_API_URL,
  googleAuthConfigured: Boolean(
    process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID ||
      process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID
  ),
};

import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { APP_CONFIG } from '../config/env';

export const STORAGE_KEYS = {
  token: 'gharwanta_auth_token',
  rememberMe: 'gharwanta_remember_me',
  savedIdentifier: 'gharwanta_saved_identifier',
  onboardingDone: 'gharwanta_onboarding_done',
};

export const apiClient = axios.create({
  baseURL: APP_CONFIG.apiBaseUrl,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem(STORAGE_KEYS.token);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const serverMessage = error?.response?.data?.message;
    const message =
      serverMessage ||
      (error?.code === 'ECONNABORTED'
        ? 'Request timed out. Please check your internet connection.'
        : error?.message || 'Unable to connect to Gharwanta server');
    const wrapped = new Error(message);
    wrapped.status = error?.response?.status || 0;
    return Promise.reject(wrapped);
  }
);

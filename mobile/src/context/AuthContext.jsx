import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useState } from 'react';
import { STORAGE_KEYS } from '../api/apiClient';
import { authApi } from '../api/authApi';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [savedIdentifier, setSavedIdentifier] = useState('');
  const [rememberMePref, setRememberMePref] = useState(true);
  const [hasSeenOnboarding, setHasSeenOnboarding] = useState(false);

  /**
   * Restore persisted preferences and verify any stored JWT against /api/auth/me.
   */
  const bootstrapSession = useCallback(async () => {
    const [token, rememberRaw, identifierRaw, onboardingRaw] = await Promise.all([
      AsyncStorage.getItem(STORAGE_KEYS.token),
      AsyncStorage.getItem(STORAGE_KEYS.rememberMe),
      AsyncStorage.getItem(STORAGE_KEYS.savedIdentifier),
      AsyncStorage.getItem(STORAGE_KEYS.onboardingDone),
    ]);

    const onboardingDone = onboardingRaw === 'true';
    const rememberFlag = rememberRaw !== 'false';
    setHasSeenOnboarding(onboardingDone);
    setRememberMePref(rememberFlag);
    if (identifierRaw) setSavedIdentifier(identifierRaw);

    if (!token || !rememberFlag) {
      if (token && !rememberFlag) {
        await AsyncStorage.removeItem(STORAGE_KEYS.token);
      }
      setUser(null);
      return { authenticated: false, onboardingDone };
    }

    try {
      const res = await authApi.getMe();
      setUser(res.user);
      return { authenticated: true, onboardingDone };
    } catch {
      await AsyncStorage.removeItem(STORAGE_KEYS.token);
      setUser(null);
      return { authenticated: false, onboardingDone };
    }
  }, []);

  const completeOnboarding = useCallback(async () => {
    await AsyncStorage.setItem(STORAGE_KEYS.onboardingDone, 'true');
    setHasSeenOnboarding(true);
  }, []);

  const login = useCallback(async ({ identifier, password, rememberMe }) => {
    const res = await authApi.login({ identifier, password, rememberMe });
    await AsyncStorage.setItem(STORAGE_KEYS.rememberMe, rememberMe ? 'true' : 'false');
    setRememberMePref(Boolean(rememberMe));

    if (rememberMe) {
      await AsyncStorage.setItem(STORAGE_KEYS.token, res.token);
      await AsyncStorage.setItem(STORAGE_KEYS.savedIdentifier, identifier);
      setSavedIdentifier(identifier);
    } else {
      await AsyncStorage.setItem(STORAGE_KEYS.token, res.token);
      await AsyncStorage.removeItem(STORAGE_KEYS.savedIdentifier);
      setSavedIdentifier('');
    }

    await AsyncStorage.setItem(STORAGE_KEYS.onboardingDone, 'true');
    setHasSeenOnboarding(true);
    setUser(res.user);
    return res.user;
  }, []);

  const register = useCallback(
    async ({ name, email, phone, password, confirmPassword, acceptedTerms }) => {
      const res = await authApi.register({
        name,
        email,
        phone,
        password,
        confirmPassword,
        acceptedTerms,
      });

      await AsyncStorage.multiSet([
        [STORAGE_KEYS.token, res.token],
        [STORAGE_KEYS.rememberMe, 'true'],
        [STORAGE_KEYS.savedIdentifier, phone],
        [STORAGE_KEYS.onboardingDone, 'true'],
      ]);

      setSavedIdentifier(phone);
      setRememberMePref(true);
      setHasSeenOnboarding(true);
      setUser(res.user);
      return res.user;
    },
    []
  );

  const logout = useCallback(async () => {
    await AsyncStorage.removeItem(STORAGE_KEYS.token);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        savedIdentifier,
        rememberMePref,
        hasSeenOnboarding,
        bootstrapSession,
        completeOnboarding,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

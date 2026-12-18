import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authApi } from '../api/authApi';

const TOKEN_KEY = 'gharvanta_token';
const SAVED_ID_KEY = 'gharvanta_saved_identifier';
const REMEMBER_KEY = 'gharvanta_remember_me';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [savedIdentifier, setSavedIdentifier] = useState(
    () => localStorage.getItem(SAVED_ID_KEY) || ''
  );
  const [rememberMePref, setRememberMePref] = useState(
    () => localStorage.getItem(REMEMBER_KEY) !== 'false'
  );

  const loadUser = useCallback(async () => {
    const token =
      localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY);

    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    // Mirror session token into localStorage so axiosClient interceptor finds it cleanly
    if (!localStorage.getItem(TOKEN_KEY)) {
      localStorage.setItem(TOKEN_KEY, token);
    }

    try {
      const data = await authApi.getMe();
      setUser(data.user);
    } catch {
      localStorage.removeItem(TOKEN_KEY);
      sessionStorage.removeItem(TOKEN_KEY);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const login = async ({ identifier, password, rememberMe }) => {
    const data = await authApi.login({ identifier, password, rememberMe });
    localStorage.setItem(TOKEN_KEY, data.token);
    localStorage.setItem(REMEMBER_KEY, rememberMe ? 'true' : 'false');
    setRememberMePref(Boolean(rememberMe));

    if (rememberMe) {
      localStorage.setItem(SAVED_ID_KEY, identifier);
      setSavedIdentifier(identifier);
    } else {
      sessionStorage.setItem(TOKEN_KEY, data.token);
      localStorage.removeItem(SAVED_ID_KEY);
      setSavedIdentifier('');
    }

    setUser(data.user);
    return data.user;
  };

  const register = async ({
    name,
    email,
    phone,
    password,
    confirmPassword,
    acceptedTerms,
    role,
  }) => {
    const data = await authApi.register({
      name,
      email,
      phone,
      password,
      confirmPassword,
      acceptedTerms,
      role,
    });
    localStorage.setItem(TOKEN_KEY, data.token);
    localStorage.setItem(REMEMBER_KEY, 'true');
    localStorage.setItem(SAVED_ID_KEY, phone);
    setRememberMePref(true);
    setSavedIdentifier(phone);
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        savedIdentifier,
        rememberMePref,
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

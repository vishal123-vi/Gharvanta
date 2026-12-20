import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authApi } from '../api/authApi';

const TOKEN_KEY = 'gharvanta_token';
const SAVED_ID_KEY = 'gharvanta_saved_identifier';
const REMEMBER_KEY = 'gharvanta_remember_me';

const AuthContext = createContext(null);

export function getRoleHomePath(role) {
  if (role === 'seller' || role === 'restaurant') return '/seller';
  if (role === 'delivery') return '/rider';
  return '/';
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [savedIdentifier, setSavedIdentifier] = useState(
    () => localStorage.getItem(SAVED_ID_KEY) || ''
  );
  const [rememberMePref, setRememberMePref] = useState(
    () => localStorage.getItem(REMEMBER_KEY) !== 'false'
  );
  const [authModal, setAuthModal] = useState({ open: false, mode: 'login' });

  const openAuthModal = useCallback((mode = 'login') => {
    setAuthModal({ open: true, mode });
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModal((prev) => ({ ...prev, open: false }));
  }, []);

  const loadUser = useCallback(async () => {
    const token = localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY);

    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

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
    closeAuthModal();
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
    shopName,
    vehicleType,
  }) => {
    const data = await authApi.register({
      name,
      email,
      phone,
      password,
      confirmPassword,
      acceptedTerms,
      role,
      shopName,
      vehicleType,
    });
    localStorage.setItem(TOKEN_KEY, data.token);
    localStorage.setItem(REMEMBER_KEY, 'true');
    localStorage.setItem(SAVED_ID_KEY, phone);
    setRememberMePref(true);
    setSavedIdentifier(phone);
    setUser(data.user);
    closeAuthModal();
    return data.user;
  };

  const loginWithGoogle = async ({ credential, role }) => {
    const data = await authApi.googleLogin({ credential, role });
    localStorage.setItem(TOKEN_KEY, data.token);
    localStorage.setItem(REMEMBER_KEY, 'true');
    if (data.user?.email) {
      localStorage.setItem(SAVED_ID_KEY, data.user.email);
      setSavedIdentifier(data.user.email);
    }
    setRememberMePref(true);
    setUser(data.user);
    closeAuthModal();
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
        authModal,
        openAuthModal,
        closeAuthModal,
        refreshUser: loadUser,
        login,
        register,
        loginWithGoogle,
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

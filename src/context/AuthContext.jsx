import { createContext, useContext, useMemo, useState } from 'react';
import { apiRequest, clearStoredAuth, getStoredAuth, setStoredAuth } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => getStoredAuth());

  const saveSession = (responseData) => {
    const session = {
      token: responseData.token,
      userId: responseData.userId,
      email: responseData.email,
      role: responseData.role,
    };
    setStoredAuth(session);
    setAuth(session);
    return session;
  };

  const login = async (credentials) => {
    const data = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: credentials,
      skipAuth: true,
    });
    return saveSession(data);
  };

  const register = async (payload) => {
    const data = await apiRequest('/api/auth/register', {
      method: 'POST',
      body: payload,
      skipAuth: true,
    });
    return saveSession(data);
  };

  const logout = () => {
    clearStoredAuth();
    setAuth(null);
  };

  const value = useMemo(
    () => ({
      auth,
      token: auth?.token || null,
      userId: auth?.userId ?? null,
      email: auth?.email || '',
      role: auth?.role || '',
      isAuthenticated: Boolean(auth?.token),
      login,
      register,
      logout,
    }),
    [auth]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
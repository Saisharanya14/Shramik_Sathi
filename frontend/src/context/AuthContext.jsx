import { createContext, useCallback, useEffect, useState } from 'react';
import { TOKEN_STORAGE_KEY, USER_STORAGE_KEY } from '../services/api';
import { loginUser, registerUser } from '../services/authService';
import { getMyProfile } from '../services/userService';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => sessionStorage.getItem(TOKEN_STORAGE_KEY));
  const [user, setUser] = useState(() => {
    const raw = sessionStorage.getItem(USER_STORAGE_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(Boolean(sessionStorage.getItem(TOKEN_STORAGE_KEY)));

  const clearSession = useCallback(() => {
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    sessionStorage.removeItem(USER_STORAGE_KEY);
    setToken(null);
    setUser(null);
  }, []);

  const syncUser = useCallback((nextUser) => {
    setUser(nextUser);
    if (nextUser) {
      sessionStorage.setItem(USER_STORAGE_KEY, JSON.stringify(nextUser));
    } else {
      sessionStorage.removeItem(USER_STORAGE_KEY);
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    const activeToken = sessionStorage.getItem(TOKEN_STORAGE_KEY);
    if (!activeToken) {
      setLoading(false);
      return null;
    }
    try {
      const data = await getMyProfile();
      syncUser(data.user);
      return data.user;
    } catch {
      clearSession();
      return null;
    } finally {
      setLoading(false);
    }
  }, [clearSession, syncUser]);

  // Verify stored session against backend on mount and react to 401 expiry events
  useEffect(() => {
    refreshProfile();

    const handleExpired = () => clearSession();
    window.addEventListener('shramik-auth-expired', handleExpired);
    return () => window.removeEventListener('shramik-auth-expired', handleExpired);
  }, [refreshProfile, clearSession]);

  const register = async (payload) => {
    return registerUser(payload);
  };

  const login = async (credentials) => {
    const data = await loginUser(credentials);
    sessionStorage.setItem(TOKEN_STORAGE_KEY, data.token);
    setToken(data.token);
    syncUser(data.user);
    return data.user;
  };

  const logout = useCallback(() => {
    clearSession();
  }, [clearSession]);

  const value = {
    user,
    token,
    loading,
    isAuthenticated: Boolean(token && user),
    register,
    login,
    logout,
    refreshProfile,
    setUser: syncUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

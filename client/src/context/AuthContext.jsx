import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [manualLogout, setManualLogout] = useState(false);

  const refreshUser = useCallback(async () => {
    try {
      const currentUser = await authService.getMe();
      setUser(currentUser);
      setManualLogout(false);
      return currentUser;
    } catch {
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = useCallback(async (credentials) => {
    const loggedInUser = await authService.login(credentials);
    setManualLogout(false);
    setUser(loggedInUser);
    return loggedInUser;
  }, []);

  const register = useCallback(async (payload) => {
    const createdUser = await authService.register(payload);
    setManualLogout(false);
    setUser(createdUser);
    return createdUser;
  }, []);

  const logout = useCallback(async () => {
    setManualLogout(true);
    try {
      await authService.logout();
    } finally {
      setUser(null);
    }
  }, []);

  const updateUserState = useCallback((updatedUser) => {
    setUser(updatedUser);
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      manualLogout,
      isAuthenticated: Boolean(user),
      login,
      register,
      logout,
      refreshUser,
      updateUserState,
    }),
    [user, loading, manualLogout, login, register, logout, refreshUser, updateUserState]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

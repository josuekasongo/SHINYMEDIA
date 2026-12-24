import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authApi, getStoredToken, TOKEN_STORAGE_KEY } from '../services/api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => getStoredToken());
  const [isLoading, setIsLoading] = useState(() => Boolean(getStoredToken()));

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    const handleExpired = () => clearSession();
    window.addEventListener('shiny:auth-expired', handleExpired);
    return () => window.removeEventListener('shiny:auth-expired', handleExpired);
  }, [clearSession]);

  useEffect(() => {
    let active = true;

    async function verifyToken() {
      const currentToken = getStoredToken();
      if (!currentToken) {
        if (active) {
          setUser(null);
          setIsLoading(false);
        }
        return;
      }

      try {
        const res = await authApi.me();
        if (active) {
          setUser(res.user);
        }
      } catch {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
        if (active) {
          setToken(null);
          setUser(null);
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    verifyToken();
    return () => {
      active = false;
    };
  }, []);

  const updateSession = useCallback((nextToken, nextUser) => {
    if (nextToken) {
      localStorage.setItem(TOKEN_STORAGE_KEY, nextToken);
      setToken(nextToken);
    }
    if (nextUser) {
      setUser(nextUser);
    }
  }, []);

  const login = async (email, password) => {
    const res = await authApi.login(email, password);
    updateSession(res.token, res.user);
    return res.user;
  };

  const logout = async () => {
    try {
      if (getStoredToken()) {
        await authApi.logout();
      }
    } catch {
      // Ignorer si hors-ligne
    } finally {
      clearSession();
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(user && token),
        isLoading,
        login,
        logout,
        updateSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}

import React, { createContext, useState, useEffect, useCallback } from 'react';
import authApi from '../api/authApi';
import { User } from '../types/auth';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  primaryResumeId: number | null;
  setPrimaryResumeId: (id: number | null) => void;
  login: (username: string, password: string) => Promise<void>;
  register: (username: string, password: string) => Promise<void>;
  logout: () => void;
  verifySession: () => Promise<boolean>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('access_token'));
  const [user, setUser] = useState<User | null>(() => {
    const savedUsername = localStorage.getItem('auth_username');
    return savedUsername ? { username: savedUsername } : null;
  });
  const [primaryResumeId, setPrimaryResumeIdState] = useState<number | null>(() => {
    const savedId = localStorage.getItem('primary_resume_id');
    return savedId ? parseInt(savedId, 10) : null;
  });
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const setPrimaryResumeId = useCallback((id: number | null) => {
    setPrimaryResumeIdState(id);
    if (id !== null) {
      localStorage.setItem('primary_resume_id', id.toString());
    } else {
      localStorage.removeItem('primary_resume_id');
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('auth_username');
    setToken(null);
    setUser(null);
  }, []);

  const verifySession = useCallback(async (): Promise<boolean> => {
    const storedToken = localStorage.getItem('access_token');
    if (!storedToken) {
      setIsLoading(false);
      return false;
    }

    try {
      await authApi.verifyToken();
      setIsLoading(false);
      return true;
    } catch {
      // Token invalid or expired
      logout();
      setIsLoading(false);
      return false;
    }
  }, [logout]);

  useEffect(() => {
    // Listen for global 401 unauthorized events from API client
    const handleUnauthorized = () => {
      logout();
    };

    window.addEventListener('auth:unauthorized', handleUnauthorized);
    verifySession();

    return () => {
      window.removeEventListener('auth:unauthorized', handleUnauthorized);
    };
  }, [logout, verifySession]);

  const login = async (username: string, password: string) => {
    setIsLoading(true);
    try {
      const response = await authApi.login(username, password);
      const accessToken = response.access_token;

      localStorage.setItem('access_token', accessToken);
      localStorage.setItem('auth_username', username);

      setToken(accessToken);
      setUser({ username });
      setIsLoading(false);
    } catch (error) {
      setIsLoading(false);
      throw error;
    }
  };

  const register = async (username: string, password: string) => {
    setIsLoading(true);
    try {
      await authApi.register({ username, password });
      setIsLoading(false);
    } catch (error) {
      setIsLoading(false);
      throw error;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token,
        isLoading,
        primaryResumeId,
        setPrimaryResumeId,
        login,
        register,
        logout,
        verifySession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

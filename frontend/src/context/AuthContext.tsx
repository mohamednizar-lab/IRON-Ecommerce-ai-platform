import React, { ReactNode, createContext, useContext, useEffect, useMemo, useState } from 'react';
import { AuthLoginResponse, LoginCredentials, User } from '../types';
import { authService } from '../services/authService';

interface RegisterData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phone: string;
  dateOfBirth?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<AuthLoginResponse>;
  logout: () => Promise<void>;
  register: (data: RegisterData) => Promise<boolean>;
  refreshSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const applySession = (response: AuthLoginResponse | null) => {
    setUser(response?.user ?? null);
  };

  const refreshSession = async () => {
    try {
      const response = await authService.getSession();
      applySession(response);
    } catch {
      applySession(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshSession();

    const handleUnauthorized = () => {
      applySession(null);
    };

    window.addEventListener('irona:unauthorized', handleUnauthorized);
    return () => {
      window.removeEventListener('irona:unauthorized', handleUnauthorized);
    };
  }, []);

  const login = async (credentials: LoginCredentials): Promise<AuthLoginResponse> => {
    const response = await authService.login(credentials);
    applySession(response);
    return response;
  };

  const register = async (data: RegisterData): Promise<boolean> => {
    const response = await authService.register(data);
    applySession(response);
    return true;
  };

  const logout = async () => {
    try {
      await authService.logout();
    } finally {
      applySession(null);
    }
  };

  const value = useMemo(
    () => ({
      user,
      token: null,
      isAuthenticated: !!user,
      isAdmin: user?.role === 'admin',
      isLoading,
      login,
      logout,
      register,
      refreshSession,
    }),
    [user, isLoading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

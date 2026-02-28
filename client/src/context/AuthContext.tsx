import React, { createContext, useContext, useState, useEffect } from 'react';
import type { User, AuthState } from '../types';
import { authService } from '../services/authService';

/* ---------- TYPES ---------- */

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  role: User['role'];
  phone?: string;
  company?: string;
}

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<{ user: User; token: string }>;
  register: (data: RegisterPayload) => Promise<{ user: User; token: string }>;
  logout: () => void;
  updateUser: (user: Partial<User>) => void;
}

/* ---------- CONTEXT ---------- */

const AuthContext = createContext<AuthContextType | undefined>(undefined);

/* ---------- PROVIDER ---------- */

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    token: null,
    isAuthenticated: false,
    isLoading: true
  });

  /* ---------- INIT ---------- */
  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    const userData = localStorage.getItem('user_data');

    if (token && userData) {
      try {
        const user = JSON.parse(userData);
        setAuthState({
          user,
          token,
          isAuthenticated: true,
          isLoading: false
        });
      } catch {
        authService.logout();
        setAuthState({
          user: null,
          token: null,
          isAuthenticated: false,
          isLoading: false
        });
      }
    } else {
      setAuthState(prev => ({ ...prev, isLoading: false }));
    }
  }, []);

  /* ---------- LOGIN ---------- */
  const login = async (email: string, password: string) => {
    setAuthState(prev => ({ ...prev, isLoading: true }));

    try {
      const { user, token } = await authService.login(email, password);

      setAuthState({
        user,
        token,
        isAuthenticated: true,
        isLoading: false
      });

      return { user, token };

    } catch (error) {
      setAuthState(prev => ({ ...prev, isLoading: false }));
      throw error;
    }
  };

  /* ---------- REGISTER (CORRECT & FINAL) ---------- */
  const register = async (data: RegisterPayload) => {
    setAuthState(prev => ({ ...prev, isLoading: true }));

    try {
      const result = await authService.register(data);

      if (!result.user || !result.token) {
        throw new Error('Invalid register response');
      }

      // Do NOT set isAuthenticated - user will be redirected to login
      setAuthState(prev => ({
        ...prev,
        isLoading: false
      }));

      return result;

    } catch (error) {
      setAuthState(prev => ({
        ...prev,
        isLoading: false,
        isAuthenticated: false
      }));
      throw error;
    }
  };


  /* ---------- LOGOUT ---------- */
  const logout = () => {
    authService.logout();
    setAuthState({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false
    });
  };

  /* ---------- UPDATE USER ---------- */
  const updateUser = (userData: Partial<User>) => {
    if (!authState.user) return;

    const updatedUser = { ...authState.user, ...userData };

    setAuthState(prev => ({
      ...prev,
      user: updatedUser
    }));

    localStorage.setItem('user_data', JSON.stringify(updatedUser));
  };

  return (
    <AuthContext.Provider
      value={{
        ...authState,
        login,
        register,
        logout,
        updateUser
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

/* ---------- HOOK ---------- */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

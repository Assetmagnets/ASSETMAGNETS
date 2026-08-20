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
  location?: string;
}

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<{ user: User }>;
  register: (data: RegisterPayload) => Promise<{ user: User }>;
  logout: () => Promise<void>;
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
    const initAuth = async () => {
      try {
        const user = await authService.getCurrentUser();
        setAuthState({
          user,
          token: null,
          isAuthenticated: true,
          isLoading: false
        });
      } catch {
        // Not authenticated
        authService.logout();
        setAuthState({
          user: null,
          token: null,
          isAuthenticated: false,
          isLoading: false
        });
      }
    };
    initAuth();
  }, []);

  /* ---------- SESSION HEALTH CHECK ---------- */
  // Periodically verify the session is still valid. When the JWT expires,
  // the backend returns 401 and we auto-logout to prevent stale "all zeros" state.
  useEffect(() => {
    // Only run the check if the user is authenticated
    if (!authState.isAuthenticated || authState.isLoading) return;

    const SESSION_CHECK_INTERVAL = 2 * 60 * 1000; // Check every 2 minutes

    const checkSession = async () => {
      try {
        await authService.getCurrentUser();
      } catch {
        // Session expired — auto-logout
        console.warn('Session expired. Logging out automatically.');
        await authService.logout();
        setAuthState({
          user: null,
          token: null,
          isAuthenticated: false,
          isLoading: false
        });
        // Redirect to login page
        if (window.location.pathname !== '/login') {
          window.location.href = '/login';
        }
      }
    };

    const intervalId = setInterval(checkSession, SESSION_CHECK_INTERVAL);

    // Also check on tab visibility change (user returns to a stale tab)
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        checkSession();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [authState.isAuthenticated, authState.isLoading]);

  /* ---------- LOGIN ---------- */
  const login = async (email: string, password: string) => {
    // NOTE: Do NOT set global isLoading here — LoginPage has its own local loading state.
    // Setting global isLoading causes PublicRoute to unmount LoginPage, losing error messages.

    try {
      const { user } = await authService.login(email, password);

      setAuthState({
        user,
        token: null,
        isAuthenticated: true,
        isLoading: false
      });

      return { user };

    } catch (error) {
      throw error;
    }
  };

  /* ---------- REGISTER (CORRECT & FINAL) ---------- */
  const register = async (data: RegisterPayload) => {
    // NOTE: Do NOT set global isLoading here — RegisterPage has its own local loading state.

    try {
      const result = await authService.register(data);

      if (!result.user) {
        throw new Error('Invalid register response');
      }

      return result;

    } catch (error) {
      throw error;
    }
  };


  /* ---------- LOGOUT ---------- */
  const logout = async () => {
    await authService.logout();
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

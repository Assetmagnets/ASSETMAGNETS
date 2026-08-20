import type { AxiosResponse } from 'axios';
import api from './apiClient';
import type { LoginApiResponse, User } from '../types';


/* ---------- TYPES ---------- */

export interface LoginResponse {
  user: User;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  role: User['role'];
  phone?: string;
  company?: string;
  location?: string;
}

export interface RegisterResponse {
  user: User;
}

/* ---------- SERVICE ---------- */

export const authService = {
  /* ---------- LOGIN ---------- */
  login: async (email: string, password: string): Promise<LoginResponse> => {
    try {
      const response: AxiosResponse<LoginApiResponse> =
        await api.post('/auth/login', { email, password });

      // ✅ THIS MATCHES YOUR POSTMAN RESPONSE
      const { user } = response.data.data;

      if (!user) {
        throw new Error('Invalid login response');
      }

      localStorage.setItem('user_data', JSON.stringify(user));

      return { user };

    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Login failed';
      throw new Error(errorMessage);
    }
  },



  /* ---------- REGISTER ---------- */
  register: async (data: RegisterPayload): Promise<RegisterResponse> => {
    try {
      const response: AxiosResponse<any> =
        await api.post('/auth/register', data);

      // Extract from nested data structure (same as login)
      const responseData = response.data.data || response.data;
      const { user } = responseData;

      if (!user) {
        throw new Error('Invalid registration response');
      }

      // Do NOT save to localStorage - user will be redirected to login page
      // and needs to log in manually

      return { user };

    } catch (error: any) {
      // Extract error message from response if available
      const errorMessage = error.response?.data?.message || error.message || 'Registration failed';
      throw new Error(errorMessage);
    }
  },

  getCurrentUser: async (): Promise<User> => {
    try {
      const response: AxiosResponse<any> = await api.get('/auth/me');
      
      // Extract the actual user object from response.data.data
      const user = response.data?.data || response.data;
      
      // Update local cache
      if (user) {
         localStorage.setItem('user_data', JSON.stringify(user));
      }

      return user;

    } catch (error: any) {
      // If it's a 401 (token expired/invalid), do NOT fall back to cache — propagate the error
      // so that the session health check can detect it and trigger logout.
      if (error?.response?.status === 401 || error?.message?.includes('401')) {
        localStorage.removeItem('user_data');
        throw new Error('Session expired');
      }

      // For network errors only, try the cache as a graceful fallback
      const userData = localStorage.getItem('user_data');
      if (!userData) {
        throw new Error('User not found');
      }
      return JSON.parse(userData);
    }
  },

  /* ---------- LOGOUT ---------- */
  logout: async (): Promise<void> => {
    try {
      await api.post('/auth/logout');
    } catch (e) {
      console.error('Logout failed:', e);
    }
    localStorage.removeItem('user_data');
  },

  /* ---------- TOKEN HELPERS ---------- */
  isAuthenticated: (): boolean => {
    return !!localStorage.getItem('user_data');
  }
};

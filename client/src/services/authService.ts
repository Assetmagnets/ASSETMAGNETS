import type { AxiosResponse } from 'axios';
import api from './apiClient';
import type { LoginApiResponse, User } from '../types';


/* ---------- TYPES ---------- */

export interface LoginResponse {
  user: User;
  token: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  role: User['role'];
  phone?: string;
  company?: string;
}

export interface RegisterResponse {
  user: User;
  token: string;
}

/* ---------- SERVICE ---------- */

export const authService = {
  /* ---------- LOGIN ---------- */
  login: async (email: string, password: string): Promise<LoginResponse> => {
    try {
      const response: AxiosResponse<LoginApiResponse> =
        await api.post('/auth/login', { email, password });

      // ✅ THIS MATCHES YOUR POSTMAN RESPONSE
      const { user, token } = response.data.data;

      if (!user || !token) {
        throw new Error('Invalid login response');
      }

      localStorage.setItem('auth_token', token);
      localStorage.setItem('user_data', JSON.stringify(user));

      return { user, token };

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
      const { user, token } = responseData;

      if (!user || !token) {
        throw new Error('Invalid registration response');
      }

      // Do NOT save to localStorage - user will be redirected to login page
      // and needs to log in manually

      return { user, token };

    } catch (error: any) {
      // Extract error message from response if available
      const errorMessage = error.response?.data?.message || error.message || 'Registration failed';
      throw new Error(errorMessage);
    }
  },

  /* ---------- CURRENT USER ---------- */
  getCurrentUser: async (): Promise<User> => {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      throw new Error('Not authenticated');
    }

    try {
      const response: AxiosResponse<User> = await api.get('/auth/me', {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      return response.data;

    } catch {
      const userData = localStorage.getItem('user_data');
      if (!userData) {
        throw new Error('User not found');
      }
      return JSON.parse(userData);
    }
  },

  /* ---------- LOGOUT ---------- */
  logout: (): void => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user_data');
  },

  /* ---------- TOKEN HELPERS ---------- */
  isAuthenticated: (): boolean => {
    return !!localStorage.getItem('auth_token');
  },

  getToken: (): string | null => {
    return localStorage.getItem('auth_token');
  }
};

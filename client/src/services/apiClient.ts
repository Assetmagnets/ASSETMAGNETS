import axios from 'axios';
import type { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import type { ApiResponse } from '../types';
import { API_BASE_URL } from '../config';

// Create axios instance
const apiClient: AxiosInstance = axios.create({
  baseURL: '/api',  // Works with Vite proxy in dev and Vercel rewrites in production
  timeout: 10000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});


// Request interceptor to add CSRF header if needed in the future
apiClient.interceptors.request.use(
  (config) => {
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid — redirect to login only if not already there
      // AND if the request was not for /auth/me (which checks auth status on startup)
      const isLoginPage = window.location.pathname === '/login';
      const isAuthCheck = error.config?.url?.includes('/auth/me');
      
      if (!isLoginPage && !isAuthCheck) {
        localStorage.removeItem('user_data');
        window.location.href = '/login';
      }

      // For auth checks, preserve the original error so getCurrentUser can detect 401
      if (isAuthCheck) {
        return Promise.reject(error);
      }
    }

    // Handle network errors
    if (!error.response) {
      console.error('Network error:', error.message);
      return Promise.reject(new Error('Network error. Please check your connection.'));
    }

    // Handle validation errors (Zod) — extract the first specific field error
    const resData = error.response?.data;
    if (resData?.errors && Array.isArray(resData.errors) && resData.errors.length > 0) {
      const firstError = resData.errors[0];
      const fieldMessage = firstError.message || 'Validation error';
      return Promise.reject(new Error(fieldMessage));
    }

    // Handle API errors — extract readable message
    const message = resData?.message || resData?.error || 'An error occurred';
    return Promise.reject(new Error(message));
  }
);

// Generic API methods
export const api = {
  get: async <T>(url: string, config?: AxiosRequestConfig): Promise<T> => {
    const response = await apiClient.get<T>(url, config);
    return response.data;
  },

  post: async <T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> => {
    const response = await apiClient.post<T>(url, data, config);
    return response.data;
  },

  put: async <T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> => {
    const response = await apiClient.put<T>(url, data, config);
    return response.data;
  },

  patch: async <T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> => {
    const response = await apiClient.patch<T>(url, data, config);
    return response.data;
  },

  delete: async <T>(url: string, config?: AxiosRequestConfig): Promise<T> => {
    const response = await apiClient.delete<T>(url, config);
    return response.data;
  },

  // File upload method
  upload: async <T>(url: string, formData: FormData, onProgress?: (progress: number) => void): Promise<T> => {
    const response = await apiClient.post<T>(url, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(progress);
        }
      },
    });
    return response.data;
  },
};

export default apiClient;

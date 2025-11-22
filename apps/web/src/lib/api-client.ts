import axios from 'axios';
import type { ApiResponse } from '@my-store/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export const apiClient = axios.create({
  baseURL: API_URL,
  withCredentials: true, // Include cookies in requests
  headers: {
    'Content-Type': 'application/json',
  },
});

// Response interceptor to handle API response format
apiClient.interceptors.response.use(
  (response) => {
    // If response is in our ApiResponse format, return it
    if (response.data && typeof response.data === 'object' && 'ok' in response.data) {
      return response;
    }
    
    // Otherwise, wrap it in our format
    return {
      ...response,
      data: {
        ok: true,
        data: response.data,
      } as ApiResponse,
    };
  },
  (error) => {
    // Handle API errors
    if (error.response?.data?.error) {
      // API returned an error in our format
      throw new Error(error.response.data.error.message || 'An error occurred');
    }
    
    // Handle network errors or other issues
    if (error.response?.status === 401) {
      // Unauthorized - redirect to login
      if (typeof window !== 'undefined' && !window.location.pathname.startsWith('/sign-in')) {
        window.location.href = '/sign-in';
      }
      throw new Error('Please sign in to continue');
    }
    
    throw new Error(error.response?.data?.message || error.message || 'An error occurred');
  }
);

// Request interceptor to add auth token from cookies if needed
apiClient.interceptors.request.use(
  (config) => {
    // Cookies are automatically included due to withCredentials: true
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

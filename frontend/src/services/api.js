import axios from 'axios';

const rawBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const trimmedBaseUrl = rawBaseUrl.replace(/\/+$/, '');
// Ensure baseURL always ends with /api (whether VITE_API_URL includes /api or just the domain)
const API_BASE_URL = trimmedBaseUrl.endsWith('/api')
  ? trimmedBaseUrl
  : `${trimmedBaseUrl}/api`;

if (import.meta.env.PROD && !import.meta.env.VITE_API_URL) {
  console.error(
    'VITE_API_URL is not configured for production. Falling back to http://localhost:5000/api.'
  );
}

// Storage keys (sessionStorage limits token persistence to the active browser tab)
export const TOKEN_STORAGE_KEY = 'shramik_saathi_token';
export const USER_STORAGE_KEY = 'shramik_saathi_user';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

// Request interceptor: attach Bearer JWT from sessionStorage (never put tokens in URLs)
api.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem(TOKEN_STORAGE_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: normalize errors and handle expired/invalid sessions globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const requestUrl = error.config?.url || '';
      // Avoid clearing storage on failed login attempts
      if (!requestUrl.includes('/auth/login')) {
        sessionStorage.removeItem(TOKEN_STORAGE_KEY);
        sessionStorage.removeItem(USER_STORAGE_KEY);
        window.dispatchEvent(new Event('shramik-auth-expired'));
      }
    }
    return Promise.reject(error);
  }
);

/**
 * Extracts a human-readable error message from Axios error responses.
 *
 * @param {unknown} error
 * @param {string} fallback
 * @returns {string}
 */
export const getApiErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  const data = error?.response?.data;
  if (data?.errors && Array.isArray(data.errors) && data.errors.length > 0) {
    const first = data.errors[0];
    return typeof first === 'string' ? first : first.message || data.message || fallback;
  }
  return data?.message || error?.message || fallback;
};

export default api;

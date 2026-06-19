/**
 * utils/api.js — Pre-configured Axios instance.
 * Automatically attaches the JWT token to every request.
 */

import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || '/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// ── Request interceptor: attach token ────────────────────
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('it_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Endpoints where a 401 means "wrong PIN" — NOT an expired/invalid session —
// so the global interceptor must not log the user out for these.
const PIN_ENDPOINTS = ['/owner/verify-pin', '/owner/change-pin'];

// ── Response interceptor: surface error messages ─────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.error ||
      error.message ||
      'An unexpected error occurred.';
    error.displayMessage = message;

    const requestUrl = error.config?.url || '';
    const isPinEndpoint = PIN_ENDPOINTS.some((path) => requestUrl.includes(path));

    // Auto-redirect on 401 (token expired/invalid) — but not for PIN checks,
    // where a 401 just means "incorrect PIN" and the JWT is still valid.
    if (error.response?.status === 401 && !isPinEndpoint) {
      localStorage.removeItem('it_token');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }

    return Promise.reject(error);
  }
);

export default api;

/**
 * context/AuthContext.js
 * Provides authentication state (user, token) to the entire app.
 * Persists token in localStorage and validates it on mount.
 */

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../utils/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('it_token'));
  const [loading, setLoading] = useState(true);
  // Tracks whether owner has entered their PIN this session
  const [ownerPinVerified, setOwnerPinVerified] = useState(false);

  // ── Validate stored token on first load ──────────────
  useEffect(() => {
    const validateToken = async () => {
      if (!token) { setLoading(false); return; }
      try {
        const { data } = await api.get('/auth/me');
        setUser(data.user);
      } catch {
        // Token invalid or expired — clear it
        localStorage.removeItem('it_token');
        setToken(null);
      } finally {
        setLoading(false);
      }
    };
    validateToken();
  }, [token]);

  const login = useCallback((userData, authToken) => {
    localStorage.setItem('it_token', authToken);
    setToken(authToken);
    setUser(userData);
    setOwnerPinVerified(false);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('it_token');
    setToken(null);
    setUser(null);
    setOwnerPinVerified(false);
  }, []);

  const confirmOwnerPin = useCallback(() => {
    setOwnerPinVerified(true);
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout, ownerPinVerified, confirmOwnerPin }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};

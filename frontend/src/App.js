/**
 * App.js — Root component with routing.
 * Route guards enforce role-based access.
 */

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';

import LoginPage from './pages/LoginPage';
import WorkerPortal from './pages/WorkerPortal';
import OwnerPinPage from './pages/OwnerPinPage';
import OwnerPortal from './pages/OwnerPortal';
import LoadingSpinner from './components/shared/LoadingSpinner';

// ── Route guards ─────────────────────────────────────────
const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <LoadingSpinner fullPage />;
  if (!user) return <Navigate to="/login" replace />;
  return children;
};

const OwnerRoute = ({ children }) => {
  const { user, loading, ownerPinVerified } = useAuth();
  if (loading) return <LoadingSpinner fullPage />;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'owner') return <Navigate to="/worker" replace />;
  if (!ownerPinVerified) return <Navigate to="/owner-pin" replace />;
  return children;
};

// ── App with contexts ─────────────────────────────────────
const AppRoutes = () => {
  const { user, loading } = useAuth();

  if (loading) return <LoadingSpinner fullPage />;

  return (
    <Routes>
      <Route
        path="/login"
        element={user ? <Navigate to={user.role === 'owner' ? '/owner-pin' : '/worker'} replace /> : <LoginPage />}
      />
      <Route
        path="/worker"
        element={
          <PrivateRoute>
            <WorkerPortal />
          </PrivateRoute>
        }
      />
      <Route
        path="/owner-pin"
        element={
          <PrivateRoute>
            {user?.role !== 'owner'
              ? <Navigate to="/worker" replace />
              : <OwnerPinPage />
            }
          </PrivateRoute>
        }
      />
      <Route
        path="/owner/*"
        element={
          <OwnerRoute>
            <OwnerPortal />
          </OwnerRoute>
        }
      />
      <Route
        path="/"
        element={
          user
            ? <Navigate to={user.role === 'owner' ? '/owner-pin' : '/worker'} replace />
            : <Navigate to="/login" replace />
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <BrowserRouter basename={process.env.PUBLIC_URL}>
          <AppRoutes />
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              className: 'toast-base',
              style: {
                background: 'var(--color-surface)',
                color: 'var(--color-text)',
                border: '1px solid var(--color-border)',
                boxShadow: 'var(--shadow-md)',
              },
            }}
          />
        </BrowserRouter>
      </ThemeProvider>
    </AuthProvider>
  );
}

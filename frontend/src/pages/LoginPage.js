/**
 * pages/LoginPage.js
 * Handles both sign-in and registration for worker/owner accounts.
 */

import React, { useState } from 'react';
import { Mail, Lock, User, Package } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import Input from '../components/shared/Input';
import Button from '../components/shared/Button';
import Card from '../components/shared/Card';

export default function LoginPage() {
  const { login } = useAuth();
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState({});

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const validate = () => {
    const errs = {};
    if (mode === 'register' && !form.name.trim()) errs.name = 'Name is required';
    if (!form.email.trim()) errs.email = 'Email is required';
    if (!form.password) errs.password = 'Password is required';
    if (mode === 'register' && form.password.length < 8)
      errs.password = 'Password must be at least 8 characters';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/register';
      const payload =
        mode === 'login'
          ? { email: form.email, password: form.password }
          : { name: form.name, email: form.email, password: form.password };

      const { data } = await api.post(endpoint, payload);
      login(data.user, data.token);
      toast.success(`Welcome${data.user.name ? `, ${data.user.name}` : ''}!`);
    } catch (err) {
      toast.error(err.displayMessage || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--color-bg)',
        padding: '24px',
      }}
    >
      <div style={{ width: '100%', maxWidth: '420px' }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 56,
              height: 56,
              background: 'var(--color-accent)',
              borderRadius: 'var(--radius-lg)',
              marginBottom: '16px',
            }}
          >
            <Package size={28} color="#18181b" />
          </div>
          <h1
            style={{
              fontSize: '24px',
              fontWeight: 700,
              color: 'var(--color-text)',
              letterSpacing: '-0.5px',
            }}
          >
            Inventory Tracker
          </h1>
          <p style={{ fontSize: '14px', color: 'var(--color-text-2)', marginTop: '4px' }}>
            Boutique store management
          </p>
        </div>

        <Card>
          {/* Tabs */}
          <div
            style={{
              display: 'flex',
              background: 'var(--color-bg-2)',
              borderRadius: 'var(--radius-md)',
              padding: '4px',
              marginBottom: '24px',
            }}
          >
            {['login', 'register'].map((m) => (
              <button
                key={m}
                onClick={() => { setMode(m); setErrors({}); }}
                style={{
                  flex: 1,
                  padding: '8px',
                  fontSize: '14px',
                  fontWeight: 600,
                  border: 'none',
                  borderRadius: 'var(--radius-sm)',
                  cursor: 'pointer',
                  transition: 'all var(--transition)',
                  background: mode === m ? 'var(--color-surface)' : 'transparent',
                  color: mode === m ? 'var(--color-text)' : 'var(--color-text-3)',
                  boxShadow: mode === m ? 'var(--shadow-sm)' : 'none',
                }}
              >
                {m === 'login' ? 'Sign In' : 'Create Account'}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {mode === 'register' && (
              <Input
                label="Full Name"
                placeholder="Your name"
                value={form.name}
                onChange={update('name')}
                error={errors.name}
                icon={User}
                autoComplete="name"
              />
            )}
            <Input
              label="Email"
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={update('email')}
              error={errors.email}
              icon={Mail}
              autoComplete="email"
            />
            <Input
              label="Password"
              type="password"
              placeholder={mode === 'register' ? 'Min. 8 characters' : '••••••••'}
              value={form.password}
              onChange={update('password')}
              error={errors.password}
              icon={Lock}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            />

            <Button type="submit" fullWidth loading={loading} style={{ marginTop: '8px' }}>
              {mode === 'login' ? 'Sign In' : 'Create Account'}
            </Button>
          </form>

          {mode === 'login' && (
            <p
              style={{
                fontSize: '12px',
                color: 'var(--color-text-3)',
                textAlign: 'center',
                marginTop: '20px',
              }}
            >
              Demo: owner@demo.com / password123
            </p>
          )}
        </Card>
      </div>
    </div>
  );
}

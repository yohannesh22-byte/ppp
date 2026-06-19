/**
 * pages/OwnerPinPage.js
 * 6-digit PIN entry to access the owner portal.
 * Acts as a second factor after the email/password login.
 */

import React, { useState, useRef, useEffect } from 'react';
import { ShieldCheck, LogOut } from 'lucide-react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import Button from '../components/shared/Button';
import Card from '../components/shared/Card';

export default function OwnerPinPage() {
  const { logout, confirmOwnerPin } = useAuth();
  const navigate = useNavigate();
  const [pin, setPin] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const inputRefs = useRef([]);

  // Auto-focus first input on mount
  useEffect(() => { inputRefs.current[0]?.focus(); }, []);

  const handleChange = (index, value) => {
    if (!/^\d?$/.test(value)) return; // digits only
    const next = [...pin];
    next[index] = value;
    setPin(next);
    setError('');

    // Auto-advance
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    // Auto-submit when all filled
    if (value && index === 5 && next.every((d) => d !== '')) {
      verifyPin(next.join(''));
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !pin[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (pasted.length === 6) {
      setPin(pasted.split(''));
      verifyPin(pasted);
    }
    e.preventDefault();
  };

  const verifyPin = async (pinValue) => {
    setLoading(true);
    setError('');
    try {
      await api.post('/owner/verify-pin', { pin: pinValue });
      confirmOwnerPin();
      navigate('/owner');
    } catch (err) {
      setError(err.displayMessage || 'Incorrect PIN');
      setPin(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
      toast.error('Incorrect PIN');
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
      <div style={{ width: '100%', maxWidth: '380px' }}>
        {/* Icon */}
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
            <ShieldCheck size={28} color="#18181b" />
          </div>
          <h1 style={{ fontSize: '22px', fontWeight: 700, letterSpacing: '-0.3px' }}>
            Owner Portal
          </h1>
          <p style={{ fontSize: '14px', color: 'var(--color-text-2)', marginTop: '4px' }}>
            Enter your 6-digit PIN to continue
          </p>
        </div>

        <Card>
          {/* PIN inputs */}
          <div
            style={{
              display: 'flex',
              gap: '10px',
              justifyContent: 'center',
              marginBottom: '8px',
            }}
          >
            {pin.map((digit, i) => (
              <input
                key={i}
                ref={(el) => (inputRefs.current[i] = el)}
                type="password"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(i, e.target.value)}
                onKeyDown={(e) => handleKeyDown(i, e)}
                onPaste={handlePaste}
                style={{
                  width: 44,
                  height: 52,
                  textAlign: 'center',
                  fontSize: '20px',
                  fontWeight: 700,
                  fontFamily: "'JetBrains Mono', monospace",
                  background: 'var(--color-bg-2)',
                  border: `2px solid ${
                    error
                      ? 'var(--color-danger)'
                      : digit
                      ? 'var(--color-accent)'
                      : 'var(--color-border)'
                  }`,
                  borderRadius: 'var(--radius-md)',
                  color: 'var(--color-text)',
                  outline: 'none',
                  transition: 'border-color var(--transition)',
                }}
              />
            ))}
          </div>

          {error && (
            <p
              style={{
                fontSize: '13px',
                color: 'var(--color-danger)',
                textAlign: 'center',
                marginBottom: '16px',
              }}
            >
              {error}
            </p>
          )}

          <Button
            fullWidth
            loading={loading}
            disabled={pin.some((d) => d === '')}
            onClick={() => verifyPin(pin.join(''))}
            style={{ marginTop: '16px' }}
          >
            Unlock Portal
          </Button>

          <Button
            variant="ghost"
            fullWidth
            onClick={logout}
            style={{ marginTop: '8px', color: 'var(--color-text-3)' }}
          >
            <LogOut size={14} />
            Sign out
          </Button>

          <p
            style={{
              fontSize: '12px',
              color: 'var(--color-text-3)',
              textAlign: 'center',
              marginTop: '16px',
            }}
          >
            Demo PIN: 123456
          </p>
        </Card>
      </div>
    </div>
  );
}

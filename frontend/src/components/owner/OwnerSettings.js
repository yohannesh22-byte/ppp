/**
 * components/owner/OwnerSettings.js
 * Owner can change PIN, notification email, store name, and theme.
 */

import React, { useState, useEffect } from 'react';
import { Moon, Sun, Mail, Shield, Store } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../utils/api';
import { useTheme } from '../../context/ThemeContext';
import Card from '../shared/Card';
import Button from '../shared/Button';
import Input from '../shared/Input';
import LoadingSpinner from '../shared/LoadingSpinner';

// ── Section wrapper ───────────────────────────────────────
const Section = ({ title, description, icon: Icon, children }) => (
  <Card style={{ marginBottom: '20px' }}>
    <div style={{ display: 'flex', gap: '12px', marginBottom: '20px' }}>
      <div
        style={{
          width: 36,
          height: 36,
          background: 'var(--color-accent-light)',
          borderRadius: 'var(--radius-md)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <Icon size={16} color="var(--color-accent)" />
      </div>
      <div>
        <h2 style={{ fontSize: '15px', fontWeight: 700 }}>{title}</h2>
        <p style={{ fontSize: '13px', color: 'var(--color-text-3)', marginTop: '2px' }}>{description}</p>
      </div>
    </div>
    {children}
  </Card>
);

export default function OwnerSettings() {
  const { theme, applyTheme } = useTheme();
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);

  // General form
  const [general, setGeneral] = useState({ storeName: '', notificationEmail: '' });
  const [savingGeneral, setSavingGeneral] = useState(false);

  // PIN form
  const [pinForm, setPinForm] = useState({ currentPin: '', newPin: '', confirmPin: '' });
  const [savingPin, setSavingPin] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get('/owner/settings');
        setSettings(data.settings);
        setGeneral({
          storeName: data.settings.storeName || '',
          notificationEmail: data.settings.notificationEmail || '',
        });
      } catch {
        toast.error('Failed to load settings');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const saveGeneral = async (e) => {
    e.preventDefault();
    setSavingGeneral(true);
    try {
      await api.patch('/owner/settings', general);
      toast.success('Settings saved');
    } catch (err) {
      toast.error(err.displayMessage || 'Save failed');
    } finally {
      setSavingGeneral(false);
    }
  };

  const saveTheme = async (newTheme) => {
    applyTheme(newTheme);
    try {
      await api.patch('/owner/settings', { theme: newTheme });
    } catch {
      // Theme is applied locally regardless
    }
  };

  const changePin = async (e) => {
    e.preventDefault();
    if (pinForm.newPin !== pinForm.confirmPin) {
      toast.error('New PINs do not match');
      return;
    }
    if (!/^\d{6}$/.test(pinForm.newPin)) {
      toast.error('PIN must be exactly 6 digits');
      return;
    }
    setSavingPin(true);
    try {
      await api.patch('/owner/change-pin', {
        currentPin: pinForm.currentPin,
        newPin: pinForm.newPin,
      });
      toast.success('PIN changed successfully');
      setPinForm({ currentPin: '', newPin: '', confirmPin: '' });
    } catch (err) {
      toast.error(err.displayMessage || 'PIN change failed');
    } finally {
      setSavingPin(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div style={{ maxWidth: '600px' }}>
      <h1 style={{ fontSize: '22px', fontWeight: 700, marginBottom: '24px' }}>Settings</h1>

      {/* General */}
      <Section title="Store Details" description="Your store name and notification email." icon={Store}>
        <form onSubmit={saveGeneral} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <Input
            label="Store Name"
            value={general.storeName}
            onChange={(e) => setGeneral((g) => ({ ...g, storeName: e.target.value }))}
            placeholder="My Boutique"
          />
          <Input
            label="Notification Email"
            type="email"
            value={general.notificationEmail}
            onChange={(e) => setGeneral((g) => ({ ...g, notificationEmail: e.target.value }))}
            placeholder="owner@yourdomain.com"
            icon={Mail}
            hint="Scan alerts will be sent to this address"
          />
          <Button type="submit" loading={savingGeneral} style={{ alignSelf: 'flex-start' }}>
            Save Details
          </Button>
        </form>
      </Section>

      {/* Theme */}
      <Section title="Appearance" description="Toggle between light and dark mode." icon={theme === 'dark' ? Moon : Sun}>
        <div style={{ display: 'flex', gap: '10px' }}>
          {['light', 'dark'].map((t) => (
            <button
              key={t}
              onClick={() => saveTheme(t)}
              style={{
                flex: 1,
                padding: '12px',
                borderRadius: 'var(--radius-md)',
                border: `2px solid ${theme === t ? 'var(--color-accent)' : 'var(--color-border)'}`,
                background: theme === t ? 'var(--color-accent-light)' : 'var(--color-bg-2)',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '8px',
                transition: 'all var(--transition)',
              }}
            >
              {t === 'light' ? <Sun size={18} color={theme === 'light' ? 'var(--color-accent)' : 'var(--color-text-3)'} /> : <Moon size={18} color={theme === 'dark' ? 'var(--color-accent)' : 'var(--color-text-3)'} />}
              <span
                style={{
                  fontSize: '13px',
                  fontWeight: 600,
                  color: theme === t ? 'var(--color-accent)' : 'var(--color-text-3)',
                  textTransform: 'capitalize',
                }}
              >
                {t}
              </span>
            </button>
          ))}
        </div>
      </Section>

      {/* Change PIN */}
      <Section title="Owner PIN" description="Change your 6-digit portal access PIN." icon={Shield}>
        <form onSubmit={changePin} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <Input
            label="Current PIN"
            type="password"
            inputMode="numeric"
            maxLength={6}
            value={pinForm.currentPin}
            onChange={(e) => setPinForm((p) => ({ ...p, currentPin: e.target.value.replace(/\D/g, '').slice(0, 6) }))}
            placeholder="Current 6-digit PIN"
          />
          <Input
            label="New PIN"
            type="password"
            inputMode="numeric"
            maxLength={6}
            value={pinForm.newPin}
            onChange={(e) => setPinForm((p) => ({ ...p, newPin: e.target.value.replace(/\D/g, '').slice(0, 6) }))}
            placeholder="New 6-digit PIN"
          />
          <Input
            label="Confirm New PIN"
            type="password"
            inputMode="numeric"
            maxLength={6}
            value={pinForm.confirmPin}
            onChange={(e) => setPinForm((p) => ({ ...p, confirmPin: e.target.value.replace(/\D/g, '').slice(0, 6) }))}
            placeholder="Re-enter new PIN"
          />
          <Button
            type="submit"
            loading={savingPin}
            disabled={!pinForm.currentPin || !pinForm.newPin || !pinForm.confirmPin}
            style={{ alignSelf: 'flex-start' }}
          >
            Change PIN
          </Button>
        </form>
      </Section>
    </div>
  );
}

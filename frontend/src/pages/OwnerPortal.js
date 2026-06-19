/**
 * pages/OwnerPortal.js
 * Full owner dashboard with navigation:
 * - Dashboard (overview + today's sales)
 * - Inventory management
 * - Scan history
 * - Settings
 */

import React, { useState } from 'react';
import { Routes, Route, Navigate, NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Package, ScanLine, Settings, LogOut, ChevronRight, Menu, X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import OwnerDashboard from '../components/owner/OwnerDashboard';
import InventoryManager from '../components/owner/InventoryManager';
import ScanHistoryView from '../components/owner/ScanHistoryView';
import OwnerSettings from '../components/owner/OwnerSettings';

const NAV_ITEMS = [
  { path: '/owner', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { path: '/owner/inventory', label: 'Inventory', icon: Package },
  { path: '/owner/scans', label: 'Scan History', icon: ScanLine },
  { path: '/owner/settings', label: 'Settings', icon: Settings },
];

export default function OwnerPortal() {
  const { user, logout } = useAuth();
  const { theme } = useTheme();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const Sidebar = ({ mobile = false }) => (
    <aside
      style={{
        width: mobile ? '100%' : 240,
        background: 'var(--color-surface)',
        borderRight: '1px solid var(--color-border)',
        display: 'flex',
        flexDirection: 'column',
        height: mobile ? 'auto' : '100vh',
        position: mobile ? 'relative' : 'sticky',
        top: 0,
        flexShrink: 0,
      }}
    >
      {/* Logo */}
      <div
        style={{
          padding: '20px 20px 16px',
          borderBottom: '1px solid var(--color-border)',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
        }}
      >
        <div
          style={{
            width: 32,
            height: 32,
            background: 'var(--color-accent)',
            borderRadius: 'var(--radius-md)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <Package size={16} color="#18181b" />
        </div>
        <div>
          <div style={{ fontSize: '13px', fontWeight: 700, lineHeight: 1.2 }}>
            Inventory Tracker
          </div>
          <div style={{ fontSize: '11px', color: 'var(--color-text-3)' }}>Owner Portal</div>
        </div>
      </div>

      {/* Navigation */}
      <nav style={{ flex: 1, padding: '12px 8px' }}>
        {NAV_ITEMS.map(({ path, label, icon: Icon, end }) => (
          <NavLink
            key={path}
            to={path}
            end={end}
            onClick={() => setMobileOpen(false)}
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '10px 12px',
              borderRadius: 'var(--radius-md)',
              marginBottom: '2px',
              fontSize: '14px',
              fontWeight: isActive ? 600 : 400,
              color: isActive ? 'var(--color-accent)' : 'var(--color-text-2)',
              background: isActive ? 'var(--color-accent-light)' : 'transparent',
              textDecoration: 'none',
              transition: 'all var(--transition)',
            })}
          >
            <Icon size={16} />
            {label}
            <ChevronRight size={12} style={{ marginLeft: 'auto', opacity: 0.4 }} />
          </NavLink>
        ))}
      </nav>

      {/* User info + logout */}
      <div
        style={{
          padding: '12px 8px',
          borderTop: '1px solid var(--color-border)',
        }}
      >
        <div
          style={{
            padding: '10px 12px',
            background: 'var(--color-bg-2)',
            borderRadius: 'var(--radius-md)',
            marginBottom: '8px',
          }}
        >
          <div style={{ fontSize: '13px', fontWeight: 600 }}>{user?.name}</div>
          <div style={{ fontSize: '11px', color: 'var(--color-text-3)' }}>{user?.email}</div>
        </div>
        <button
          onClick={handleLogout}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            width: '100%',
            padding: '8px 12px',
            fontSize: '13px',
            color: 'var(--color-text-3)',
            background: 'none',
            border: 'none',
            borderRadius: 'var(--radius-md)',
            cursor: 'pointer',
            transition: 'color var(--transition)',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--color-danger)')}
          onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--color-text-3)')}
        >
          <LogOut size={14} />
          Sign out
        </button>
      </div>
    </aside>
  );

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--color-bg)' }}>
      {/* Responsive layout */}
      <div
        style={{
          display: 'flex',
          minHeight: '100vh',
          width: '100%',
        }}
      >
        {/* Sidebar (hidden on mobile via media) */}
        <div
          style={{
            display: 'flex',
            flexShrink: 0,
          }}
          className="sidebar-wrapper"
        >
          <Sidebar />
        </div>

        {/* Main content */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          {/* Mobile header */}
          <div
            style={{
              display: 'none',
              padding: '12px 16px',
              background: 'var(--color-surface)',
              borderBottom: '1px solid var(--color-border)',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
            className="mobile-header"
          >
            <span style={{ fontWeight: 700, fontSize: '14px' }}>Owner Portal</span>
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text)' }}
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>

          {/* Content area */}
          <div style={{ flex: 1, padding: '28px 24px', overflowY: 'auto' }}>
            <Routes>
              <Route index element={<OwnerDashboard />} />
              <Route path="inventory" element={<InventoryManager />} />
              <Route path="scans" element={<ScanHistoryView />} />
              <Route path="settings" element={<OwnerSettings />} />
              <Route path="*" element={<Navigate to="/owner" replace />} />
            </Routes>
          </div>
        </div>
      </div>

      {/* Responsive styles */}
      <style>{`
        @media (max-width: 768px) {
          .sidebar-wrapper { display: none !important; }
          .mobile-header { display: flex !important; }
        }
      `}</style>
    </div>
  );
}

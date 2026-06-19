/**
 * components/owner/OwnerDashboard.js
 * Overview cards: total items, out-of-stock, low-stock, today's revenue.
 * Also lists out-of-stock and low-stock items for quick action.
 */

import React, { useState, useEffect } from 'react';
import { Package, AlertTriangle, XCircle, TrendingUp, RefreshCw } from 'lucide-react';
import api from '../../utils/api';
import Card from '../shared/Card';
import StatusBadge from '../shared/StatusBadge';
import LoadingSpinner from '../shared/LoadingSpinner';

const StatCard = ({ icon: Icon, label, value, color, bg }) => (
  <Card style={{ flex: 1, minWidth: '160px' }}>
    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
      <div>
        <p style={{ fontSize: '12px', color: 'var(--color-text-3)', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          {label}
        </p>
        <p style={{ fontSize: '28px', fontWeight: 700, color: 'var(--color-text)', marginTop: '4px', lineHeight: 1 }}>
          {value}
        </p>
      </div>
      <div
        style={{
          width: 40,
          height: 40,
          borderRadius: 'var(--radius-md)',
          background: bg || 'var(--color-bg-2)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <Icon size={18} color={color || 'var(--color-text-2)'} />
      </div>
    </div>
  </Card>
);

export default function OwnerDashboard() {
  const [stats, setStats] = useState(null);
  const [sales, setSales] = useState(null);
  const [alertItems, setAlertItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const [statsRes, salesRes, outRes, lowRes] = await Promise.all([
        api.get('/inventory/stats/summary'),
        api.get('/scan/today-sales'),
        api.get('/inventory?status=out_of_stock&limit=20'),
        api.get('/inventory?status=low_stock&limit=20'),
      ]);

      setStats(statsRes.data);
      setSales(salesRes.data);
      setAlertItems([
        ...outRes.data.items.map((i) => ({ ...i, alertType: 'out_of_stock' })),
        ...lowRes.data.items.map((i) => ({ ...i, alertType: 'low_stock' })),
      ]);
    } catch {
      setError('Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  if (loading) return <LoadingSpinner />;
  if (error) return <p style={{ color: 'var(--color-danger)' }}>{error}</p>;

  return (
    <div>
      {/* Page header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '24px',
        }}
      >
        <div>
          <h1 style={{ fontSize: '22px', fontWeight: 700, letterSpacing: '-0.3px' }}>Dashboard</h1>
          <p style={{ fontSize: '13px', color: 'var(--color-text-3)', marginTop: '2px' }}>
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <button
          onClick={fetchData}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '8px 12px',
            fontSize: '13px',
            color: 'var(--color-text-2)',
            background: 'var(--color-bg-2)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-md)',
            cursor: 'pointer',
          }}
        >
          <RefreshCw size={13} /> Refresh
        </button>
      </div>

      {/* Stat cards */}
      <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', marginBottom: '28px' }}>
        <StatCard
          icon={Package}
          label="Total Items"
          value={stats?.totalItems ?? '—'}
          color="var(--color-info)"
          bg="var(--color-info-bg)"
        />
        <StatCard
          icon={XCircle}
          label="Out of Stock"
          value={stats?.outOfStock ?? '—'}
          color="var(--color-danger)"
          bg="var(--color-danger-bg)"
        />
        <StatCard
          icon={AlertTriangle}
          label="Low Stock"
          value={stats?.lowStock ?? '—'}
          color="var(--color-warning)"
          bg="var(--color-warning-bg)"
        />
        <StatCard
          icon={TrendingUp}
          label="Today's Revenue"
          value={`$${Number(sales?.totalRevenue || 0).toFixed(2)}`}
          color="var(--color-success)"
          bg="var(--color-success-bg)"
        />
      </div>

      {/* Today's scan count */}
      {sales && (
        <p style={{ fontSize: '13px', color: 'var(--color-text-3)', marginBottom: '24px' }}>
          {sales.totalScans} item{sales.totalScans !== 1 ? 's' : ''} checked out today
        </p>
      )}

      {/* Alert items */}
      {alertItems.length > 0 && (
        <Card>
          <h2
            style={{
              fontSize: '13px',
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              color: 'var(--color-text-2)',
              marginBottom: '16px',
            }}
          >
            Needs Attention
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {alertItems.map((item) => (
              <div
                key={item._id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 12px',
                  background: 'var(--color-bg-2)',
                  borderRadius: 'var(--radius-md)',
                  gap: '12px',
                }}
              >
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: '14px',
                      fontWeight: 500,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {item.name}
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--color-text-3)', fontFamily: 'monospace' }}>
                    {item.sku} · {item.quantity} left
                  </div>
                </div>
                <StatusBadge status={item.alertType} />
              </div>
            ))}
          </div>
        </Card>
      )}

      {alertItems.length === 0 && (
        <Card>
          <div style={{ textAlign: 'center', padding: '24px', color: 'var(--color-text-3)' }}>
            <Package size={32} style={{ margin: '0 auto 12px', opacity: 0.3 }} />
            <p style={{ fontSize: '14px' }}>All items are well stocked — great job!</p>
          </div>
        </Card>
      )}
    </div>
  );
}

import React from 'react';

const config = {
  in_stock:     { label: 'In Stock',     bg: 'var(--color-success-bg)', color: 'var(--color-success)' },
  low_stock:    { label: 'Low Stock',    bg: 'var(--color-warning-bg)', color: 'var(--color-warning)' },
  out_of_stock: { label: 'Out of Stock', bg: 'var(--color-danger-bg)',  color: 'var(--color-danger)'  },
};

export default function StatusBadge({ status }) {
  const c = config[status] || config.in_stock;
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '3px 10px',
        borderRadius: 'var(--radius-full)',
        fontSize: '12px',
        fontWeight: 600,
        background: c.bg,
        color: c.color,
        letterSpacing: '0.02em',
      }}
    >
      {c.label}
    </span>
  );
}

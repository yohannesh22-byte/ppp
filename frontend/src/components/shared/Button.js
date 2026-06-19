import React from 'react';

const base = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '8px',
  fontFamily: 'inherit',
  fontWeight: 600,
  fontSize: '14px',
  borderRadius: 'var(--radius-md)',
  border: 'none',
  cursor: 'pointer',
  transition: 'background var(--transition), opacity var(--transition), transform var(--transition)',
  outline: 'none',
  whiteSpace: 'nowrap',
};

const variants = {
  primary: {
    background: 'var(--color-accent)',
    color: '#18181b',
  },
  secondary: {
    background: 'var(--color-bg-2)',
    color: 'var(--color-text)',
    border: '1px solid var(--color-border)',
  },
  danger: {
    background: 'var(--color-danger)',
    color: '#ffffff',
  },
  ghost: {
    background: 'transparent',
    color: 'var(--color-text-2)',
  },
};

const sizes = {
  sm: { padding: '6px 12px', fontSize: '13px' },
  md: { padding: '10px 20px', fontSize: '14px' },
  lg: { padding: '14px 28px', fontSize: '15px' },
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  fullWidth = false,
  onClick,
  type = 'button',
  style = {},
  ...props
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      style={{
        ...base,
        ...variants[variant],
        ...sizes[size],
        ...(fullWidth && { width: '100%' }),
        ...(disabled || loading ? { opacity: 0.55, cursor: 'not-allowed' } : {}),
        ...style,
      }}
      {...props}
    >
      {loading ? (
        <>
          <span
            style={{
              width: 14,
              height: 14,
              border: '2px solid currentColor',
              borderTopColor: 'transparent',
              borderRadius: '50%',
              display: 'inline-block',
              animation: 'spin 0.6s linear infinite',
            }}
          />
          Loading…
        </>
      ) : (
        children
      )}
    </button>
  );
}

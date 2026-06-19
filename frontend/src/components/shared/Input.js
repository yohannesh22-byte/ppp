import React from 'react';

export default function Input({
  label,
  error,
  hint,
  icon: Icon,
  style = {},
  containerStyle = {},
  ...props
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', ...containerStyle }}>
      {label && (
        <label
          style={{
            fontSize: '13px',
            fontWeight: 500,
            color: 'var(--color-text-2)',
            letterSpacing: '0.01em',
          }}
        >
          {label}
        </label>
      )}
      <div style={{ position: 'relative' }}>
        {Icon && (
          <Icon
            size={16}
            style={{
              position: 'absolute',
              left: 12,
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--color-text-3)',
              pointerEvents: 'none',
            }}
          />
        )}
        <input
          style={{
            width: '100%',
            padding: Icon ? '10px 12px 10px 38px' : '10px 12px',
            fontSize: '14px',
            background: 'var(--color-bg-2)',
            border: `1px solid ${error ? 'var(--color-danger)' : 'var(--color-border)'}`,
            borderRadius: 'var(--radius-md)',
            color: 'var(--color-text)',
            outline: 'none',
            transition: 'border-color var(--transition)',
            ...style,
          }}
          onFocus={(e) => {
            e.target.style.borderColor = error
              ? 'var(--color-danger)'
              : 'var(--color-accent)';
          }}
          onBlur={(e) => {
            e.target.style.borderColor = error
              ? 'var(--color-danger)'
              : 'var(--color-border)';
          }}
          {...props}
        />
      </div>
      {error && (
        <p style={{ fontSize: '12px', color: 'var(--color-danger)', margin: 0 }}>{error}</p>
      )}
      {hint && !error && (
        <p style={{ fontSize: '12px', color: 'var(--color-text-3)', margin: 0 }}>{hint}</p>
      )}
    </div>
  );
}

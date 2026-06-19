import React from 'react';

const styles = {
  fullPage: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100vh',
    background: 'var(--color-bg)',
  },
  inline: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '24px',
  },
  spinner: {
    width: 32,
    height: 32,
    border: '3px solid var(--color-border)',
    borderTop: '3px solid var(--color-accent)',
    borderRadius: '50%',
    animation: 'spin 0.7s linear infinite',
  },
};

// Keyframe injection (avoids styled-components dependency)
if (!document.getElementById('spinner-keyframes')) {
  const style = document.createElement('style');
  style.id = 'spinner-keyframes';
  style.textContent = '@keyframes spin { to { transform: rotate(360deg); } }';
  document.head.appendChild(style);
}

export default function LoadingSpinner({ fullPage = false, size = 32 }) {
  return (
    <div style={fullPage ? styles.fullPage : styles.inline}>
      <div
        style={{
          ...styles.spinner,
          width: size,
          height: size,
        }}
        role="status"
        aria-label="Loading"
      />
    </div>
  );
}

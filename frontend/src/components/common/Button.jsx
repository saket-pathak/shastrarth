import React from 'react';

export default function Button({ children, onClick, type = 'button', variant = 'primary', className = '', disabled = false }) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`btn btn-${variant} ${className}`}
      style={disabled ? { opacity: 0.5, cursor: 'not-allowed' } : {}}
    >
      {children}
    </button>
  );
}

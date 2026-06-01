import React from 'react';

export default function Input({ type = 'text', placeholder, value, onChange, label, id, className = '', required = false }) {
  return (
    <div style={{ marginBottom: '16px', width: '100%' }}>
      {label && (
        <label 
          htmlFor={id} 
          style={{ display: 'block', marginBottom: '6px', fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: 500 }}
        >
          {label}
        </label>
      )}
      <input
        id={id}
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        required={required}
        className={`input-field ${className}`}
      />
    </div>
  );
}

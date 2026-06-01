import React from 'react';

export default function Avatar({ username, size = 40 }) {
  const initial = username ? username.charAt(0).toUpperCase() : '?';
  
  const colors = ['#6366f1', '#0ea5e9', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6'];
  const index = username ? username.charCodeAt(0) % colors.length : 0;
  const bgColor = colors[index];

  return (
    <div style={{
      width: `${size}px`,
      height: `${size}px`,
      borderRadius: '50%',
      backgroundColor: bgColor,
      color: '#fff',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontWeight: 'bold',
      fontSize: `${size * 0.4}px`,
      boxShadow: '0 2px 8px rgba(0,0,0,0.2)'
    }}>
      {initial}
    </div>
  );
}

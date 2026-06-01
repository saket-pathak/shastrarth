import React from 'react';

export default function StatCard({ label, value, icon: Icon, color = 'var(--color-primary)' }) {
  return (
    <div className="glass-card" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px', flex: 1 }}>
      <div style={{
        width: '48px', height: '48px', borderRadius: '12px',
        backgroundColor: `${color}15`, color: color,
        display: 'flex', alignItems: 'center', justifyContent: 'center'
      }}>
        {Icon && <Icon size={24} />}
      </div>
      <div>
        <span style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600 }}>{label}</span>
        <h4 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'white' }}>{value}</h4>
      </div>
    </div>
  );
}

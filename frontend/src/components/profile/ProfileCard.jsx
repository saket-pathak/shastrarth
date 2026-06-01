import React from 'react';
import Avatar from '../common/Avatar';

export default function ProfileCard({ user }) {
  return (
    <div className="glass-card" style={{ padding: '30px', textAlign: 'center', marginBottom: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px' }}>
        <Avatar username={user ? user.username : 'User'} size={80} />
      </div>
      <h3 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '4px', color: 'white' }}>
        {user ? user.username : 'Guest User'}
      </h3>
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '16px' }}>
        {user ? user.email : 'guest@shastrarth.com'}
      </p>
      
      <div style={{
        display: 'inline-flex', alignItems: 'center', gap: '8px',
        padding: '6px 16px', borderRadius: '20px', backgroundColor: 'rgba(99, 102, 241, 0.15)',
        color: '#818cf8', fontWeight: 700, fontSize: '0.85rem'
      }}>
        Rank: Logic Knight (Level 4)
      </div>
    </div>
  );
}

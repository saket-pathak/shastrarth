import React from 'react';
import Avatar from '../common/Avatar';

export default function PeerCard({ peer }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: '12px',
      padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--glass-border)',
      background: 'rgba(255,255,255,0.01)'
    }}>
      <Avatar username={peer.username} size={32} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <h4 style={{ fontSize: '0.85rem', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {peer.username}
        </h4>
        <span style={{ 
          fontSize: '0.75rem', 
          color: peer.stance === 'pro' ? 'var(--color-success)' : peer.stance === 'con' ? 'var(--color-danger)' : 'var(--text-muted)'
        }}>
          {peer.stance ? peer.stance.toUpperCase() : 'SPECTATOR'}
        </span>
      </div>
      <div style={{
        width: '8px', height: '8px', borderRadius: '50%',
        backgroundColor: 'var(--color-success)'
      }} />
    </div>
  );
}

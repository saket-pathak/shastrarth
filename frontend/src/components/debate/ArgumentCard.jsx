import React, { useState } from 'react';
import { ThumbsUp, ThumbsDown, ShieldCheck } from 'lucide-react';
import Avatar from '../common/Avatar';

export default function ArgumentCard({ arg }) {
  const [votes, setVotes] = useState(Math.floor(Math.random() * 12) + 2);
  const [voted, setVoted] = useState(null); // 'up' or 'down' or null

  const isPro = arg.stance === 'pro';

  const handleVote = (type) => {
    if (voted === type) {
      setVotes(prev => type === 'up' ? prev - 1 : prev + 1);
      setVoted(null);
    } else {
      if (voted !== null) {
        setVotes(prev => type === 'up' ? prev + 2 : prev - 2);
      } else {
        setVotes(prev => type === 'up' ? prev + 1 : prev - 1);
      }
      setVoted(type);
    }
  };

  return (
    <div className="glass-card" style={{
      padding: '16px', display: 'flex', gap: '16px',
      borderLeft: `4px solid ${isPro ? 'var(--color-success)' : 'var(--color-danger)'}`,
      marginBottom: '16px'
    }}>
      <Avatar username={arg.username || 'User'} size={40} />

      <div style={{ flex: 1 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>{arg.username || 'User'}</span>
            <span style={{
              fontSize: '0.75rem', fontWeight: 700, padding: '2px 8px', borderRadius: '4px',
              backgroundColor: isPro ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
              color: isPro ? 'var(--color-success)' : 'var(--color-danger)',
              textTransform: 'uppercase'
            }}>
              {arg.stance}
            </span>
          </div>

          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Just now
          </span>
        </div>

        <p style={{ color: 'var(--text-primary)', fontSize: '0.95rem', lineHeight: 1.5, marginBottom: '16px' }}>
          {arg.content}
        </p>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <button 
              onClick={() => handleVote('up')}
              style={{
                background: 'none', border: 'none', cursor: 'pointer',
                color: voted === 'up' ? 'var(--color-primary)' : 'var(--text-secondary)',
                display: 'flex', alignItems: 'center', gap: '4px', padding: '6px'
              }}
            >
              <ThumbsUp size={16} />
            </button>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', minWidth: '20px', textAlign: 'center' }}>
              {votes}
            </span>
            <button 
              onClick={() => handleVote('down')}
              style={{
                background: 'none', border: 'none', cursor: 'pointer',
                color: voted === 'down' ? 'var(--color-danger)' : 'var(--text-secondary)',
                display: 'flex', alignItems: 'center', gap: '4px', padding: '6px'
              }}
            >
              <ThumbsDown size={16} />
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--color-accent)', fontSize: '0.8rem', fontWeight: 600 }}>
            <ShieldCheck size={14} />
            Fact Checked
          </div>
        </div>
      </div>
    </div>
  );
}

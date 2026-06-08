import React, { useState } from 'react';
import { ThumbsUp, ThumbsDown, ShieldCheck } from 'lucide-react';
import Avatar from '../common/Avatar';

export default function ArgumentCard({ arg }) {
  const [votes, setVotes] = useState(Math.floor(Math.random() * 12) + 2);
  const [voted, setVoted] = useState(null); // 'up' or 'down' or null

  const isPro = arg.stance === 'pro';

  if (arg.isTyping) {
    return (
      <div className={`glass-card ${isPro ? 'pro-bubble' : 'con-bubble'}`} style={{
        padding: '20px', display: 'flex', gap: '16px',
        marginBottom: '16px', borderRadius: '12px',
        opacity: 0.85
      }}>
        <style dangerouslySetInnerHTML={{__html: `
          @keyframes pulse-dot {
            0% { opacity: .3; transform: scale(0.9); }
            50% { opacity: 1; transform: scale(1.1); }
            100% { opacity: .3; transform: scale(0.9); }
          }
        `}} />
        <div style={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center'
        }}>
          <Avatar username={arg.username || 'User'} size={42} />
          <div style={{
            position: 'absolute',
            bottom: '-3px',
            width: '10px',
            height: '10px',
            borderRadius: '50%',
            backgroundColor: isPro ? 'var(--color-success)' : 'var(--color-danger)',
            border: '2px solid var(--bg-primary)'
          }} />
        </div>

        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-primary)' }}>{arg.username || 'User'}</span>
              <span style={{
                fontSize: '0.7rem', fontWeight: 800, padding: '2px 8px', borderRadius: '6px',
                backgroundColor: isPro ? 'rgba(16, 185, 129, 0.08)' : 'rgba(248, 113, 113, 0.08)',
                color: isPro ? 'var(--color-accent)' : 'var(--color-danger)',
                border: `1px solid ${isPro ? 'rgba(16, 185, 129, 0.2)' : 'rgba(248, 113, 113, 0.2)'}`,
                textTransform: 'uppercase',
                letterSpacing: '0.5px'
              }}>
                {arg.stance === 'pro' ? 'Support' : 'Oppose'}
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', height: '24px' }}>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginRight: '4px' }}>Thinking</span>
            <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'var(--color-accent)', animation: 'pulse-dot 1.4s infinite' }} />
            <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'var(--color-accent)', animation: 'pulse-dot 1.4s infinite 0.2s' }} />
            <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'var(--color-accent)', animation: 'pulse-dot 1.4s infinite 0.4s' }} />
          </div>
        </div>
      </div>
    );
  }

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
    <div className={`glass-card ${isPro ? 'pro-bubble' : 'con-bubble'}`} style={{
      padding: '20px', display: 'flex', gap: '16px',
      marginBottom: '16px', borderRadius: '12px'
    }}>
      <div style={{
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center'
      }}>
        <Avatar username={arg.username || 'User'} size={42} />
        <div style={{
          position: 'absolute',
          bottom: '-3px',
          width: '10px',
          height: '10px',
          borderRadius: '50%',
          backgroundColor: isPro ? 'var(--color-success)' : 'var(--color-danger)',
          border: '2px solid var(--bg-primary)'
        }} />
      </div>

      <div style={{ flex: 1 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-primary)' }}>{arg.username || 'User'}</span>
            <span style={{
              fontSize: '0.7rem', fontWeight: 800, padding: '2px 8px', borderRadius: '6px',
              backgroundColor: isPro ? 'rgba(16, 185, 129, 0.08)' : 'rgba(248, 113, 113, 0.08)',
              color: isPro ? 'var(--color-accent)' : 'var(--color-danger)',
              border: `1px solid ${isPro ? 'rgba(16, 185, 129, 0.2)' : 'rgba(248, 113, 113, 0.2)'}`,
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}>
              {arg.stance === 'pro' ? 'Support' : 'Oppose'}
            </span>
          </div>

          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Just now
          </span>
        </div>

        <p style={{ color: 'var(--text-primary)', fontSize: '0.95rem', lineHeight: 1.55, marginBottom: '16px', fontWeight: 400 }}>
          {arg.content}
        </p>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <button 
              onClick={() => handleVote('up')}
              style={{
                background: 'none', border: 'none', cursor: 'pointer',
                color: voted === 'up' ? 'var(--color-primary)' : 'var(--text-secondary)',
                display: 'flex', alignItems: 'center', gap: '4px', padding: '6px',
                transition: 'all 0.2s', borderRadius: '6px'
              }}
              onMouseEnter={(e) => {
                if (voted !== 'up') e.currentTarget.style.color = 'var(--text-primary)';
                e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.03)';
              }}
              onMouseLeave={(e) => {
                if (voted !== 'up') e.currentTarget.style.color = 'var(--text-secondary)';
                e.currentTarget.style.backgroundColor = 'transparent';
              }}
            >
              <ThumbsUp size={15} />
            </button>
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: voted ? 'var(--text-primary)' : 'var(--text-secondary)', minWidth: '20px', textAlign: 'center' }}>
              {votes}
            </span>
            <button 
              onClick={() => handleVote('down')}
              style={{
                background: 'none', border: 'none', cursor: 'pointer',
                color: voted === 'down' ? 'var(--color-danger)' : 'var(--text-secondary)',
                display: 'flex', alignItems: 'center', gap: '4px', padding: '6px',
                transition: 'all 0.2s', borderRadius: '6px'
              }}
              onMouseEnter={(e) => {
                if (voted !== 'down') e.currentTarget.style.color = 'var(--text-primary)';
                e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.03)';
              }}
              onMouseLeave={(e) => {
                if (voted !== 'down') e.currentTarget.style.color = 'var(--text-secondary)';
                e.currentTarget.style.backgroundColor = 'transparent';
              }}
            >
              <ThumbsDown size={15} />
            </button>
          </div>

          <div style={{ 
            display: 'flex', alignItems: 'center', gap: '6px', 
            color: 'var(--color-accent)', 
            backgroundColor: 'rgba(52, 211, 153, 0.05)',
            border: '1px solid rgba(52, 211, 153, 0.15)',
            padding: '4px 10px', borderRadius: '20px',
            fontSize: '0.75rem', fontWeight: 700,
            letterSpacing: '0.2px'
          }}>
            <ShieldCheck size={13} style={{ fill: 'rgba(52, 211, 153, 0.1)' }} />
            Fact Checked
          </div>
        </div>
      </div>
    </div>
  );
}

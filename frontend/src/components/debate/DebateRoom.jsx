import React, { useState } from 'react';
import ArgumentCard from './ArgumentCard';
import PeerCard from './PeerCard';
import Timer from './Timer';
import Button from '../common/Button';
import { Send, Users, Sparkles } from 'lucide-react';

export default function DebateRoom({ debate, user }) {
  const [argumentsList, setArgumentsList] = useState([
    { id: 1, debate_id: 1, content: "Artificial Intelligence offers custom pacing and continuous access to educational aids, improving overall student learning rates.", stance: "pro", username: "Saket" },
    { id: 2, debate_id: 1, content: "However, AI can create a digital divide and replace critical student-teacher interpersonal dialogue, which is crucial for emotional development.", stance: "con", username: "DebaterBob" },
    { id: 3, debate_id: 1, content: "AI can be utilized as a tool alongside traditional teaching methods, rather than a replacement, maximizing benefits while mitigating drawbacks.", stance: "pro", username: "Lovelace" }
  ]);

  const [newArg, setNewArg] = useState('');
  const [stance, setStance] = useState('pro');

  const handleSend = (e) => {
    e.preventDefault();
    if (!newArg.trim()) return;

    const argObj = {
      id: argumentsList.length + 1,
      debate_id: debate.id,
      content: newArg,
      stance: stance,
      username: user ? user.username : 'Anonymous'
    };

    setArgumentsList(prev => [...prev, argObj]);
    setNewArg('');
  };

  const peers = [
    { username: 'Saket', stance: 'pro' },
    { username: 'DebaterBob', stance: 'con' },
    { username: 'Lovelace', stance: 'pro' },
    { username: 'Turing', stance: 'con' }
  ];

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '30px', alignItems: 'start' }} className="fade-in">
      <div>
        {/* Header Panel */}
        <div className="glass-card" style={{ 
          padding: '32px', marginBottom: '28px', borderRadius: '16px',
          background: 'radial-gradient(circle at top right, rgba(16, 185, 129, 0.08), transparent 70%), var(--glass-bg)',
          border: '1px solid rgba(16, 185, 129, 0.18)'
        }}>
          <h2 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '12px', letterSpacing: '-0.5px' }}>{debate.title}</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.6 }}>
            {debate.description}
          </p>
        </div>

        {/* Arguments list */}
        <div style={{ marginBottom: '28px' }}>
          <h3 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: '18px', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>Dialogue Stream</span>
            <span style={{ fontSize: '0.75rem', fontWeight: 600, padding: '2px 8px', borderRadius: '12px', backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }}>
              {argumentsList.length} arguments
            </span>
          </h3>
          
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {argumentsList.map((arg) => (
              <ArgumentCard key={arg.id} arg={arg} />
            ))}
          </div>
        </div>

        {/* Input box */}
        <form onSubmit={handleSend} className="glass-card" style={{ padding: '24px', borderRadius: '16px', border: '1px solid var(--glass-border)' }}>
          <div style={{ display: 'flex', gap: '14px', marginBottom: '18px' }}>
            <button
              type="button"
              onClick={() => setStance('pro')}
              style={{
                flex: 1, padding: '12px', borderRadius: '8px', border: '1px solid', cursor: 'pointer',
                backgroundColor: stance === 'pro' ? 'var(--color-success)' : 'rgba(16, 185, 129, 0.04)',
                borderColor: stance === 'pro' ? 'rgba(52, 211, 153, 0.4)' : 'rgba(16, 185, 129, 0.15)',
                color: stance === 'pro' ? '#030604' : 'var(--color-success)',
                fontWeight: 800, transition: 'all 0.25s ease', textTransform: 'uppercase', fontSize: '0.8rem',
                letterSpacing: '0.5px',
                boxShadow: stance === 'pro' ? '0 4px 12px rgba(16, 185, 129, 0.2)' : 'none'
              }}
              onMouseEnter={(e) => {
                if (stance !== 'pro') {
                  e.currentTarget.style.backgroundColor = 'rgba(16, 185, 129, 0.08)';
                  e.currentTarget.style.borderColor = 'rgba(16, 185, 129, 0.25)';
                }
              }}
              onMouseLeave={(e) => {
                if (stance !== 'pro') {
                  e.currentTarget.style.backgroundColor = 'rgba(16, 185, 129, 0.04)';
                  e.currentTarget.style.borderColor = 'rgba(16, 185, 129, 0.15)';
                }
              }}
            >
              Support (Pro)
            </button>
            <button
              type="button"
              onClick={() => setStance('con')}
              style={{
                flex: 1, padding: '12px', borderRadius: '8px', border: '1px solid', cursor: 'pointer',
                backgroundColor: stance === 'con' ? 'var(--color-danger)' : 'rgba(248, 113, 113, 0.04)',
                borderColor: stance === 'con' ? 'rgba(248, 113, 113, 0.4)' : 'rgba(248, 113, 113, 0.15)',
                color: stance === 'con' ? '#030604' : 'var(--color-danger)',
                fontWeight: 800, transition: 'all 0.25s ease', textTransform: 'uppercase', fontSize: '0.8rem',
                letterSpacing: '0.5px',
                boxShadow: stance === 'con' ? '0 4px 12px rgba(248, 113, 113, 0.2)' : 'none'
              }}
              onMouseEnter={(e) => {
                if (stance !== 'con') {
                  e.currentTarget.style.backgroundColor = 'rgba(248, 113, 113, 0.08)';
                  e.currentTarget.style.borderColor = 'rgba(248, 113, 113, 0.25)';
                }
              }}
              onMouseLeave={(e) => {
                if (stance !== 'con') {
                  e.currentTarget.style.backgroundColor = 'rgba(248, 113, 113, 0.04)';
                  e.currentTarget.style.borderColor = 'rgba(248, 113, 113, 0.15)';
                }
              }}
            >
              Oppose (Con)
            </button>
          </div>

          <div style={{ display: 'flex', gap: '14px' }}>
            <textarea
              value={newArg}
              onChange={(e) => setNewArg(e.target.value)}
              placeholder={`State your logical argument as ${stance.toUpperCase()}...`}
              style={{
                flex: 1, padding: '14px 18px', background: 'rgba(7, 11, 8, 0.6)',
                border: '1px solid var(--glass-border)', borderRadius: '8px',
                color: 'white', fontSize: '0.95rem', fontFamily: 'inherit',
                resize: 'none', height: '65px', outline: 'none',
                transition: 'all 0.25s ease'
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = stance === 'pro' ? 'var(--color-success)' : 'var(--color-danger)';
                e.currentTarget.style.boxShadow = stance === 'pro' ? '0 0 15px rgba(16, 185, 129, 0.15)' : '0 0 15px rgba(248, 113, 113, 0.15)';
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = 'var(--glass-border)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            />
            <Button type="submit" style={{ width: '65px', height: '65px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Send size={20} />
            </Button>
          </div>
        </form>
      </div>

      {/* Sidebar options */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        <Timer initialSeconds={60} />

        <div className="glass-card" style={{ padding: '24px', borderRadius: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '18px' }}>
            <Users size={18} color="var(--color-accent)" />
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Debaters Online</h3>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {peers.map((peer, idx) => (
              <PeerCard key={idx} peer={peer} />
            ))}
          </div>
        </div>

        <div className="glass-card" style={{ 
          padding: '24px', borderRadius: '16px',
          background: 'radial-gradient(circle at bottom right, rgba(16, 185, 129, 0.08), transparent 75%), var(--glass-bg)',
          border: '1px solid rgba(16, 185, 129, 0.25)',
          boxShadow: '0 0 20px rgba(16, 185, 129, 0.06)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px', color: 'var(--color-accent)' }}>
            <Sparkles size={16} style={{ fill: 'rgba(52, 211, 153, 0.2)' }} />
            <h4 style={{ fontWeight: 800, fontSize: '0.95rem', letterSpacing: '0.2px' }}>AI Moderator Insights</h4>
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
            "Logical fallacy alert: ensure arguments have empirical support and avoid general ad hominems."
          </p>
        </div>
      </div>
    </div>
  );
}

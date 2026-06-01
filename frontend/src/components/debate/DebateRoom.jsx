import React, { useState } from 'react';
import ArgumentCard from './ArgumentCard';
import PeerCard from './PeerCard';
import Timer from './Timer';
import Button from '../common/Button';
import { Send, Users, ShieldAlert, Sparkles } from 'lucide-react';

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
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '30px', alignItems: 'start' }} className="fade-in">
      <div>
        <div className="glass-card" style={{ padding: '30px', marginBottom: '24px' }}>
          <h2 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '8px' }}>{debate.title}</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.5 }}>
            {debate.description}
          </p>
        </div>

        <div style={{ marginBottom: '24px' }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '16px' }}>Arguments</h3>
          
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {argumentsList.map((arg) => (
              <ArgumentCard key={arg.id} arg={arg} />
            ))}
          </div>
        </div>

        {/* Input box */}
        <form onSubmit={handleSend} className="glass-card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
            <button
              type="button"
              onClick={() => setStance('pro')}
              style={{
                flex: 1, padding: '10px', borderRadius: '6px', border: 'none', cursor: 'pointer',
                backgroundColor: stance === 'pro' ? 'var(--color-success)' : 'rgba(16, 185, 129, 0.1)',
                color: stance === 'pro' ? 'white' : 'var(--color-success)',
                fontWeight: 700, transition: 'all 0.2s', textTransform: 'uppercase', fontSize: '0.85rem'
              }}
            >
              Support (Pro)
            </button>
            <button
              type="button"
              onClick={() => setStance('con')}
              style={{
                flex: 1, padding: '10px', borderRadius: '6px', border: 'none', cursor: 'pointer',
                backgroundColor: stance === 'con' ? 'var(--color-danger)' : 'rgba(239, 68, 68, 0.1)',
                color: stance === 'con' ? 'white' : 'var(--color-danger)',
                fontWeight: 700, transition: 'all 0.2s', textTransform: 'uppercase', fontSize: '0.85rem'
              }}
            >
              Oppose (Con)
            </button>
          </div>

          <div style={{ display: 'flex', gap: '12px' }}>
            <textarea
              value={newArg}
              onChange={(e) => setNewArg(e.target.value)}
              placeholder={`State your logical argument as ${stance.toUpperCase()}...`}
              style={{
                flex: 1, padding: '12px 16px', background: 'rgba(0,0,0,0.2)',
                border: '1px solid var(--glass-border)', borderRadius: '8px',
                color: 'white', fontSize: '0.95rem', fontFamily: 'inherit',
                resize: 'none', height: '60px'
              }}
            />
            <Button type="submit" style={{ width: '60px', height: '60px', borderRadius: '8px' }}>
              <Send size={20} />
            </Button>
          </div>
        </form>
      </div>

      {/* Sidebar options */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <Timer initialSeconds={60} />

        <div className="glass-card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <Users size={18} color="var(--color-accent)" />
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Debaters Online</h3>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {peers.map((peer, idx) => (
              <PeerCard key={idx} peer={peer} />
            ))}
          </div>
        </div>

        <div className="glass-card" style={{ padding: '20px', background: 'radial-gradient(circle at bottom right, rgba(16, 185, 129, 0.08), transparent)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px', color: 'var(--color-primary)' }}>
            <Sparkles size={16} />
            <h4 style={{ fontWeight: 700 }}>AI Moderator Insights</h4>
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
            "Logical fallacy alert: ensure arguments have empirical support and avoid general ad hominems."
          </p>
        </div>
      </div>
    </div>
  );
}

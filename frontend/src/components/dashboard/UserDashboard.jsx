import React from 'react';
import StatCard from '../profile/StatCard';
import { Award, Trophy, Shield } from 'lucide-react';

export default function UserDashboard({ user }) {
  const userStats = [
    { label: 'My Debates', value: '2 Joined', icon: Shield, color: 'var(--color-primary)' },
    { label: 'Cognitive Score', value: '840 pts', icon: Trophy, color: 'var(--color-warning)' },
    { label: 'Debate Win Rate', value: '62.5%', icon: Award, color: 'var(--color-success)' }
  ];

  return (
    <div className="fade-in">
      <h2 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '4px', color: 'white' }}>
        Welcome Back, {user ? user.username : 'Debater'}!
      </h2>
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '24px' }}>
        Here is a summary of your personal debating performance.
      </p>

      <div style={{ display: 'flex', gap: '20px', marginBottom: '24px', flexWrap: 'wrap' }}>
        {userStats.map((stat, idx) => (
          <StatCard key={idx} {...stat} />
        ))}
      </div>

      <div className="glass-card" style={{ padding: '24px' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '16px', color: 'white' }}>My Active Debate Rooms</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ padding: '12px', background: 'rgba(0,0,0,0.15)', border: '1px solid var(--glass-border)', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h4 style={{ fontSize: '0.95rem', fontWeight: 600, color: 'white' }}>AI vs Humans in Education</h4>
              <span style={{ fontSize: '0.8rem', color: 'var(--color-success)', fontWeight: 600 }}>Active (Stance: PRO)</span>
            </div>
            <button className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.85rem' }}>Resume</button>
          </div>
          <div style={{ padding: '12px', background: 'rgba(0,0,0,0.15)', border: '1px solid var(--glass-border)', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h4 style={{ fontSize: '0.95rem', fontWeight: 600, color: 'white' }}>Decentralization of Social Networks</h4>
              <span style={{ fontSize: '0.8rem', color: 'var(--color-danger)', fontWeight: 600 }}>Active (Stance: CON)</span>
            </div>
            <button className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.85rem' }}>Resume</button>
          </div>
        </div>
      </div>
    </div>
  );
}

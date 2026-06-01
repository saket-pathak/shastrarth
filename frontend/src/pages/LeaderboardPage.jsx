import React from 'react';
import Avatar from '../components/common/Avatar';
import { Trophy, Medal } from 'lucide-react';

export default function LeaderboardPage() {
  const leaders = [
    { rank: 1, name: 'Socrates', points: 3450, badge: 'Grand Master' },
    { rank: 2, name: 'Hypatia', points: 3120, badge: 'Grand Master' },
    { rank: 3, name: 'Aegis', points: 2980, badge: 'Logic Knight' },
    { rank: 4, name: 'Saket', points: 2840, badge: 'Logic Knight' },
    { rank: 5, name: 'Ada', points: 2650, badge: 'Logic Knight' },
  ];

  return (
    <div className="fade-in" style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
        <Trophy size={36} color="var(--color-warning)" />
        <div>
          <h2 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'white' }}>Cognitive Leaderboard</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>Top debaters ranked by logic, clarity, and community consensus.</p>
        </div>
      </div>

      <div className="glass-card" style={{ padding: '20px' }}>
        <div style={{ display: 'flex', padding: '12px 16px', borderBottom: '1px solid var(--glass-border)', Gaps: '20px', fontWeight: 700, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          <span style={{ width: '60px' }}>Rank</span>
          <span style={{ flex: 1 }}>User</span>
          <span style={{ width: '150px' }}>Tier</span>
          <span style={{ width: '100px', textAlign: 'right' }}>Reputation</span>
        </div>

        <div>
          {leaders.map((leader) => (
            <div 
              key={leader.rank} 
              style={{ 
                display: 'flex', alignItems: 'center', padding: '16px', 
                borderBottom: '1px solid var(--glass-border)', transition: 'background 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.02)'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
            >
              <span style={{ width: '60px', fontWeight: 800, fontSize: '1.1rem', color: leader.rank <= 3 ? 'var(--color-warning)' : 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                {leader.rank <= 3 ? <Medal size={16} /> : null}
                {leader.rank}
              </span>
              
              <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '12px' }}>
                <Avatar username={leader.name} size={32} />
                <span style={{ fontWeight: 600, color: 'white' }}>{leader.name}</span>
              </div>

              <span style={{ width: '150px', fontSize: '0.85rem', color: 'var(--color-accent)', fontWeight: 600 }}>
                {leader.badge}
              </span>

              <span style={{ width: '100px', textAlign: 'right', fontWeight: 800, color: 'white' }}>
                {leader.points} pts
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

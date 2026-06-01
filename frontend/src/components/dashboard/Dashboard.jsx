import React from 'react';
import StatCard from '../profile/StatCard';
import TopicCard from '../home/TopicCard';
import { MessageSquare, Users, Trophy, Zap, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Dashboard({ debates }) {
  const stats = [
    { label: 'Active Debates', value: debates.length, icon: MessageSquare, color: 'var(--color-primary)' },
    { label: 'Platform Users', value: '4,102', icon: Users, color: 'var(--color-accent)' },
    { label: 'Reputation Goal', value: '2,500', icon: Trophy, color: 'var(--color-warning)' },
    { label: 'Real-time Rooms', value: '8 Live', icon: Zap, color: 'var(--color-success)' }
  ];

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h2 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'white' }}>Platform Dashboard</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>Overview of Shastrarth platform activity, stats, and rooms.</p>
        </div>
      </div>

      {/* Stats grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginBottom: '32px' }}>
        {stats.map((stat, idx) => (
          <StatCard key={idx} {...stat} />
        ))}
      </div>

      {/* Main dashboard content */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '30px', alignItems: 'start' }}>
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'white' }}>Active Debate Rooms</h3>
            <Link to="/topics" style={{ color: 'var(--color-primary)', fontSize: '0.9rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
              View all
              <ArrowRight size={16} />
            </Link>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            {debates.slice(0, 4).map((debate) => (
              <TopicCard key={debate.id} debate={debate} />
            ))}
          </div>
        </div>

        {/* Cognitive feed / news */}
        <div className="glass-card" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '16px', color: 'white' }}>Cognitive Feed</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ borderBottom: '1px solid var(--glass-border)', paddingBottom: '12px' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--color-accent)', fontWeight: 700 }}>FACT CHECK ALER</span>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-primary)', marginTop: '4px', lineHeight: 1.4 }}>
                "Claim regarding Fusion Energy timeline verified by MIT research database."
              </p>
            </div>
            <div style={{ borderBottom: '1px solid var(--glass-border)', paddingBottom: '12px' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--color-warning)', fontWeight: 700 }}>NEW TOPIC</span>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-primary)', marginTop: '4px', lineHeight: 1.4 }}>
                "Is Decentralized Finance ready to replace centralized retail banking?"
              </p>
            </div>
            <div>
              <span style={{ fontSize: '0.75rem', color: 'var(--color-success)', fontWeight: 700 }}>LEADERBOARD UPDATE</span>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-primary)', marginTop: '4px', lineHeight: 1.4 }}>
                "User 'Aegis' climbs to 1st place in Philosophy category."
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

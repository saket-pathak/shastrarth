import React from 'react';
import { Link } from 'react-router-dom';
import { MessageSquare, Users, TrendingUp } from 'lucide-react';
import Button from '../common/Button';

export default function TopicCard({ debate }) {
  return (
    <div className="glass-card" style={{
      padding: '24px', display: 'flex', flexDirection: 'column',
      justifyContent: 'space-between', minHeight: '200px', transition: 'transform 0.2s'
    }}
    onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-4px)'}
    onMouseLeave={(e) => e.currentTarget.style.transform = 'none'}
    >
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <span style={{
            fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase',
            color: 'var(--color-accent)', tracking: '1px'
          }}>
            Technology
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
            <TrendingUp size={14} />
            Active
          </div>
        </div>

        <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '8px', lineHeight: 1.4 }}>
          {debate.title}
        </h3>

        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '20px', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {debate.description || "No description provided. Click details to read more and participate."}
        </p>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--glass-border)', paddingTop: '16px' }}>
        <div style={{ display: 'flex', gap: '16px', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Users size={16} />
            {Math.floor(Math.random() * 20) + 5}
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <MessageSquare size={16} />
            {Math.floor(Math.random() * 40) + 8}
          </span>
        </div>

        <Link to={`/debates/${debate.id}`} className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.85rem' }}>
          Join Room
        </Link>
      </div>
    </div>
  );
}

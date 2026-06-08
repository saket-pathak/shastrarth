import React from 'react';
import { Link } from 'react-router-dom';
import { Flame, MessageSquare } from 'lucide-react';

export default function TrendingTopics() {
  const trends = [
    { id: 1, title: 'AI vs Humans in Creativity', count: 184 },
    { id: 2, title: 'Universal Basic Income Pros/Cons', count: 142 },
    { id: 3, title: 'Is Space Exploration worth it?', count: 98 }
  ];

  return (
    <div className="glass-card" style={{ padding: '20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
        <Flame size={20} color="var(--color-warning)" />
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Trending Today</h3>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {trends.map((trend) => (
          <Link 
            key={trend.id} 
            to={`/debates/${trend.id}`} 
            style={{ 
              display: 'block', padding: '10px 14px', borderRadius: '8px', 
              transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)', border: '1px solid transparent',
              background: 'rgba(255,255,255,0.01)'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(16, 185, 129, 0.04)';
              e.currentTarget.style.borderColor = 'rgba(16, 185, 129, 0.15)';
              e.currentTarget.style.paddingLeft = '18px';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.01)';
              e.currentTarget.style.borderColor = 'transparent';
              e.currentTarget.style.paddingLeft = '14px';
            }}
          >
            <h4 style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: '6px', lineHeight: 1.3 }}>
              {trend.title}
            </h4>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-muted)', fontSize: '0.75rem' }}>
              <MessageSquare size={12} />
              {trend.count} arguments
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

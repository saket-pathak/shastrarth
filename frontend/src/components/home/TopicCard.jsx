import React from 'react';
import { Link } from 'react-router-dom';
import { MessageSquare, Users, Bookmark } from 'lucide-react';
import useDebate from '../../hooks/useDebate';

const getCategory = (title = '') => {
  const t = title.toLowerCase();
  if (t.includes('ai') || t.includes('tech') || t.includes('algorithm') || t.includes('computer') || t.includes('digital')) {
    return { name: 'Technology', color: '#34d399', bg: 'rgba(52, 211, 153, 0.1)' };
  }
  if (t.includes('moral') || t.includes('ethic') || t.includes('should') || t.includes('right') || t.includes('justice')) {
    return { name: 'Ethics', color: '#10b981', bg: 'rgba(16, 185, 129, 0.1)' };
  }
  if (t.includes('mind') || t.includes('exist') || t.includes('free will') || t.includes('truth') || t.includes('socrates')) {
    return { name: 'Philosophy', color: '#a7f3d0', bg: 'rgba(167, 243, 208, 0.08)' };
  }
  if (t.includes('money') || t.includes('market') || t.includes('finance') || t.includes('tax') || t.includes('economic')) {
    return { name: 'Economics', color: '#fbbf24', bg: 'rgba(251, 191, 36, 0.08)' };
  }
  return { name: 'Society', color: '#f4f6f5', bg: 'rgba(244, 246, 245, 0.08)' };
};

export default function TopicCard({ debate }) {
  const { watchLaterIds, toggleWatchLater } = useDebate();
  const cat = getCategory(debate.title);
  const isBookmarked = watchLaterIds.includes(Number(debate.id));
  
  return (
    <div className="glass-card" style={{
      padding: '26px', display: 'flex', flexDirection: 'column',
      justifyContent: 'space-between', minHeight: '220px',
      transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1), box-shadow 0.3s cubic-bezier(0.4, 0, 0.2, 1), border-color 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      border: '1px solid var(--glass-border)',
      cursor: 'pointer'
    }}
    onMouseEnter={(e) => {
      e.currentTarget.style.transform = 'translateY(-6px)';
      e.currentTarget.style.boxShadow = '0 12px 32px rgba(0, 0, 0, 0.5), 0 0 20px rgba(16, 185, 129, 0.12)';
      e.currentTarget.style.borderColor = 'rgba(52, 211, 153, 0.35)';
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.transform = 'none';
      e.currentTarget.style.boxShadow = 'var(--shadow-glass)';
      e.currentTarget.style.borderColor = 'var(--glass-border)';
    }}
    >
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <span style={{
            fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase',
            color: cat.color, backgroundColor: cat.bg, padding: '4px 10px', borderRadius: '12px',
            border: `1px solid rgba(255, 255, 255, 0.03)`, letterSpacing: '0.5px'
          }}>
            {cat.name}
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                toggleWatchLater(debate.id);
              }}
              style={{
                background: 'none', border: 'none', cursor: 'pointer',
                color: isBookmarked ? 'var(--color-accent)' : 'var(--text-muted)',
                padding: '4px', display: 'flex', alignItems: 'center',
                transition: 'all 0.2s', borderRadius: '4px'
              }}
              onMouseEnter={(e) => e.currentTarget.style.color = 'var(--color-accent)'}
              onMouseLeave={(e) => e.currentTarget.style.color = isBookmarked ? 'var(--color-accent)' : 'var(--text-muted)'}
              title={isBookmarked ? "Remove from Watch Later" : "Watch Later"}
            >
              <Bookmark size={16} style={{ fill: isBookmarked ? 'var(--color-accent)' : 'none' }} />
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)', fontSize: '0.8rem', fontWeight: 600 }}>
              <div className="pulse-green" style={{
                width: '6px', height: '6px', borderRadius: '50%',
                backgroundColor: 'var(--color-success)'
              }} />
              Active
            </div>
          </div>
        </div>

        <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '10px', lineHeight: 1.35, color: 'var(--text-primary)' }}>
          {debate.title}
        </h3>

        <p style={{ 
          color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '24px', 
          lineHeight: 1.5, display: '-webkit-box', WebkitLineClamp: 2, 
          WebkitBoxOrient: 'vertical', overflow: 'hidden' 
        }}>
          {debate.description || "No description provided. Click details to read more and participate."}
        </p>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--glass-border)', paddingTop: '16px' }}>
        <div style={{ display: 'flex', gap: '16px', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Users size={15} style={{ color: 'var(--text-muted)' }} />
            {Math.floor(Math.random() * 20) + 5} active
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <MessageSquare size={15} style={{ color: 'var(--text-muted)' }} />
            {Math.floor(Math.random() * 40) + 8} ideas
          </span>
        </div>

        <Link to={`/debates/${debate.id}`} className="btn btn-secondary" style={{ padding: '8px 16px', fontSize: '0.85rem', borderRadius: '6px' }}>
          Join Room
        </Link>
      </div>
    </div>
  );
}

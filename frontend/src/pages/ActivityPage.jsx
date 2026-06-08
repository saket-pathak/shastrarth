import React from 'react';
import useDebate from '../hooks/useDebate';
import TopicCard from '../components/home/TopicCard';
import { Bookmark, Compass } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function ActivityPage() {
  const { debates, watchLaterIds } = useDebate();

  const savedDebates = debates.filter(d => watchLaterIds.includes(Number(d.id)));

  return (
    <div className="fade-in">
      {/* Header card with forest glow */}
      <div className="glass-card" style={{
        padding: '50px 40px',
        marginBottom: '30px',
        position: 'relative',
        overflow: 'hidden',
        background: 'radial-gradient(circle at top right, rgba(16, 185, 129, 0.12), transparent 60%)',
        border: '1px solid rgba(16, 185, 129, 0.18)',
        borderRadius: '16px'
      }}>
        {/* Decorative Glow */}
        <div style={{
          position: 'absolute', top: '-10%', right: '10%', width: '150px', height: '150px',
          borderRadius: '50%', background: 'radial-gradient(circle, rgba(52, 211, 153, 0.1) 0%, transparent 70%)',
          filter: 'blur(30px)', pointerEvents: 'none'
        }} />

        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '6px 16px',
            borderRadius: '30px',
            backgroundColor: 'rgba(16, 185, 129, 0.08)',
            border: '1px solid rgba(16, 185, 129, 0.25)',
            color: '#34d399',
            fontWeight: 600,
            fontSize: '0.85rem',
            marginBottom: '20px'
          }}>
            <Bookmark size={14} style={{ fill: '#34d399' }} />
            Saved Content
          </div>
          
          <h1 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '12px', letterSpacing: '-0.5px' }}>
            Your <span className="gradient-text-animated">Activity</span>
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem', maxWidth: '600px', margin: '0 auto', lineHeight: 1.5 }}>
            Keep track of all the debates, discussions, and forums you've saved to watch or participate in later.
          </p>
        </div>
      </div>

      {/* Main List */}
      <div style={{ marginTop: '30px' }}>
        {savedDebates.length === 0 ? (
          <div className="glass-card" style={{
            padding: '60px 40px',
            textAlign: 'center',
            borderRadius: '16px',
            border: '1px dashed var(--glass-border)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '16px'
          }}>
            <div style={{
              backgroundColor: 'rgba(16, 185, 129, 0.05)',
              padding: '16px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--text-muted)'
            }}>
              <Bookmark size={32} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '6px' }}>Your list is empty</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', maxWidth: '400px', margin: '0 auto' }}>
                You haven't marked any debates to watch later yet. Explore active rooms and save ones that interest you.
              </p>
            </div>
            <Link to="/topics" className="btn btn-primary" style={{ marginTop: '10px' }}>
              <Compass size={18} />
              Browse Debate Rooms
            </Link>
          </div>
        ) : (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ fontSize: '1.3rem', fontWeight: 800, color: 'white' }}>Watch Later ({savedDebates.length})</h2>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '24px' }}>
              {savedDebates.map(debate => (
                <TopicCard key={debate.id} debate={debate} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

import React, { useState } from 'react';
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
  const { playlists, createPlaylist, toggleDebateInPlaylist } = useDebate();
  const [showPlaylists, setShowPlaylists] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState('');

  const cat = getCategory(debate.title);
  const isBookmarked = playlists.some(p => p.debateIds.includes(Number(debate.id)));
  
  return (
    <div className="glass-card" style={{
      padding: '26px', display: 'flex', flexDirection: 'column',
      justifyContent: 'space-between', minHeight: '220px',
      transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1), box-shadow 0.3s cubic-bezier(0.4, 0, 0.2, 1), border-color 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      border: '1px solid var(--glass-border)',
      cursor: 'pointer',
      position: 'relative'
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
      {showPlaylists && (
        <div 
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setShowPlaylists(false);
          }}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 998,
            cursor: 'default'
          }}
        />
      )}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <span style={{
            fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase',
            color: cat.color, backgroundColor: cat.bg, padding: '4px 10px', borderRadius: '12px',
            border: `1px solid rgba(255, 255, 255, 0.03)`, letterSpacing: '0.5px'
          }}>
            {cat.name}
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', position: 'relative' }}>
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setShowPlaylists(!showPlaylists);
              }}
              style={{
                background: 'none', border: 'none', cursor: 'pointer',
                color: isBookmarked ? 'var(--color-accent)' : 'var(--text-muted)',
                padding: '4px', display: 'flex', alignItems: 'center',
                transition: 'all 0.2s', borderRadius: '4px',
                position: 'relative',
                zIndex: 999
              }}
              onMouseEnter={(e) => e.currentTarget.style.color = 'var(--color-accent)'}
              onMouseLeave={(e) => e.currentTarget.style.color = isBookmarked ? 'var(--color-accent)' : 'var(--text-muted)'}
              title="Save to Playlist"
            >
              <Bookmark size={16} style={{ fill: isBookmarked ? 'var(--color-accent)' : 'none' }} />
            </button>

            {showPlaylists && (
              <div 
                onClick={(e) => {
                  e.stopPropagation();
                  e.preventDefault();
                }}
                style={{
                  position: 'absolute',
                  top: '100%',
                  right: 0,
                  marginTop: '8px',
                  width: '220px',
                  backgroundColor: 'rgba(7, 11, 8, 0.95)',
                  backdropFilter: 'blur(16px)',
                  WebkitBackdropFilter: 'blur(16px)',
                  border: '1px solid var(--glass-border)',
                  borderRadius: '8px',
                  padding: '12px',
                  boxShadow: 'var(--shadow-lg), 0 0 15px rgba(16, 185, 129, 0.1)',
                  zIndex: 999,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px',
                  cursor: 'default'
                }}
              >
                <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '6px' }}>
                  Save to Playlist
                </div>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '120px', overflowY: 'auto', paddingRight: '4px' }}>
                  {playlists.map(playlist => {
                    const checked = playlist.debateIds.includes(Number(debate.id));
                    return (
                      <label 
                        key={playlist.id} 
                        style={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          gap: '8px', 
                          fontSize: '0.85rem', 
                          color: 'var(--text-primary)', 
                          cursor: 'pointer',
                          userSelect: 'none'
                        }}
                      >
                        <input 
                          type="checkbox" 
                          checked={checked}
                          onChange={() => toggleDebateInPlaylist(playlist.id, debate.id)}
                          style={{
                            accentColor: 'var(--color-primary)',
                            width: '14px',
                            height: '14px',
                            cursor: 'pointer'
                          }}
                        />
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {playlist.name}
                        </span>
                      </label>
                    );
                  })}
                </div>
                
                <form 
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newPlaylistName.trim()) return;
                    const created = createPlaylist(newPlaylistName);
                    if (created) {
                      toggleDebateInPlaylist(created.id, debate.id);
                      setNewPlaylistName('');
                    }
                  }}
                  style={{ 
                    display: 'flex', 
                    gap: '6px', 
                    borderTop: '1px solid rgba(255,255,255,0.06)', 
                    paddingTop: '8px',
                    marginTop: '2px'
                  }}
                >
                  <input 
                    type="text" 
                    placeholder="New playlist..." 
                    value={newPlaylistName}
                    onChange={(e) => setNewPlaylistName(e.target.value)}
                    onClick={(e) => e.stopPropagation()}
                    style={{
                      flex: 1,
                      padding: '4px 8px',
                      fontSize: '0.75rem',
                      background: 'rgba(255,255,255,0.03)',
                      border: '1px solid var(--glass-border)',
                      borderRadius: '4px',
                      color: 'var(--text-primary)',
                      outline: 'none'
                    }}
                  />
                  <button 
                    type="submit"
                    style={{
                      padding: '4px 8px',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      background: 'var(--color-primary)',
                      color: '#030604',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer'
                    }}
                  >
                    Create
                  </button>
                </form>
              </div>
            )}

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

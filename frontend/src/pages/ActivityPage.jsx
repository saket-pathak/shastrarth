import React, { useState } from 'react';
import useDebate from '../hooks/useDebate';
import TopicCard from '../components/home/TopicCard';
import { Bookmark, Compass, Trash2, Plus, List } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function ActivityPage() {
  const { debates, playlists, createPlaylist, deletePlaylist } = useDebate();
  const [selectedPlaylistId, setSelectedPlaylistId] = useState('watch-later');
  const [newPlaylistName, setNewPlaylistName] = useState('');

  const activePlaylist = playlists.find(p => p.id === selectedPlaylistId) || playlists[0] || { id: 'watch-later', name: 'Watch Later', debateIds: [] };
  const savedDebates = debates.filter(d => activePlaylist.debateIds.includes(Number(d.id)));

  const handleCreatePlaylist = (e) => {
    e.preventDefault();
    if (!newPlaylistName.trim()) return;
    const created = createPlaylist(newPlaylistName);
    if (created) {
      setSelectedPlaylistId(created.id);
      setNewPlaylistName('');
    }
  };

  const handleDeletePlaylist = (e, id) => {
    e.preventDefault();
    e.stopPropagation();
    deletePlaylist(id);
    if (selectedPlaylistId === id) {
      setSelectedPlaylistId('watch-later');
    }
  };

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

      {/* Two-Column Layout */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '30px',
        marginTop: '30px',
        alignItems: 'start'
      }}>
        {/* Left Column: Playlist List */}
        <div className="glass-card" style={{
          flex: '0 0 280px',
          minWidth: '280px',
          padding: '20px',
          borderRadius: '12px',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px'
        }}>
          <h2 style={{
            fontSize: '0.75rem',
            fontWeight: 800,
            textTransform: 'uppercase',
            color: 'var(--text-muted)',
            letterSpacing: '1px',
            borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
            paddingBottom: '8px'
          }}>
            My Playlists
          </h2>

          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '6px',
            maxHeight: '300px',
            overflowY: 'auto'
          }}>
            {playlists.map(p => {
              const isActive = p.id === activePlaylist.id;
              const count = p.debateIds.length;
              return (
                <div
                  key={p.id}
                  onClick={() => setSelectedPlaylistId(p.id)}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    backgroundColor: isActive ? 'rgba(16, 185, 129, 0.08)' : 'transparent',
                    borderLeft: isActive ? '3px solid var(--color-primary)' : '3px solid transparent',
                    color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                    transition: 'all 0.2s',
                    userSelect: 'none'
                  }}
                  onMouseEnter={(e) => {
                    if (!isActive) e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.02)';
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive) e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', overflow: 'hidden' }}>
                    <List size={15} style={{ color: isActive ? 'var(--color-primary)' : 'var(--text-muted)', flexShrink: 0 }} />
                    <span style={{
                      fontSize: '0.9rem',
                      fontWeight: isActive ? 600 : 500,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap'
                    }}>
                      {p.name}
                    </span>
                  </div>
                  
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                    <span style={{
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      color: isActive ? 'var(--color-accent)' : 'var(--text-muted)',
                      backgroundColor: isActive ? 'rgba(52, 211, 153, 0.1)' : 'rgba(255,255,255,0.03)',
                      padding: '2px 6px',
                      borderRadius: '10px'
                    }}>
                      {count}
                    </span>
                    {p.id !== 'watch-later' && (
                      <button
                        onClick={(e) => handleDeletePlaylist(e, p.id)}
                        style={{
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          color: 'var(--text-muted)',
                          padding: '2px',
                          display: 'flex',
                          alignItems: 'center',
                          borderRadius: '4px',
                          transition: 'color 0.2s'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.color = 'var(--color-danger)'}
                        onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-muted)'}
                        title="Delete playlist"
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <form
            onSubmit={handleCreatePlaylist}
            style={{
              display: 'flex',
              gap: '6px',
              borderTop: '1px solid rgba(255, 255, 255, 0.05)',
              paddingTop: '12px',
              marginTop: '6px'
            }}
          >
            <input
              type="text"
              placeholder="Create playlist..."
              value={newPlaylistName}
              onChange={(e) => setNewPlaylistName(e.target.value)}
              style={{
                flex: 1,
                padding: '8px 12px',
                fontSize: '0.8rem',
                backgroundColor: 'rgba(7, 11, 8, 0.4)',
                border: '1px solid var(--glass-border)',
                borderRadius: '6px',
                color: 'var(--text-primary)',
                outline: 'none',
                transition: 'border-color 0.2s'
              }}
              onFocus={(e) => e.target.style.borderColor = 'var(--color-primary)'}
              onBlur={(e) => e.target.style.borderColor = 'var(--glass-border)'}
            />
            <button
              type="submit"
              style={{
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                border: '1px solid var(--glass-border)',
                color: 'var(--color-accent)',
                borderRadius: '6px',
                width: '32px',
                height: '32px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--color-primary)';
                e.currentTarget.style.color = '#030604';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(16, 185, 129, 0.1)';
                e.currentTarget.style.color = 'var(--color-accent)';
              }}
              title="Create Playlist"
            >
              <Plus size={16} />
            </button>
          </form>
        </div>

        {/* Right Column: Debates in Playlist */}
        <div style={{
          flex: 1,
          minWidth: '300px'
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '20px',
            borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
            paddingBottom: '12px'
          }}>
            <div>
              <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'white', marginBottom: '4px' }}>
                {activePlaylist.name}
              </h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                {savedDebates.length} {savedDebates.length === 1 ? 'debate' : 'debates'} saved
              </p>
            </div>
          </div>

          {savedDebates.length === 0 ? (
            <div className="glass-card" style={{
              padding: '60px 40px',
              textAlign: 'center',
              borderRadius: '12px',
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
                <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '6px' }}>This playlist is empty</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', maxWidth: '400px', margin: '0 auto' }}>
                  Add debates to this playlist by clicking the bookmark icon on any debate card in the dashboard or browse room lists.
                </p>
              </div>
              <Link to="/topics" className="btn btn-primary" style={{ marginTop: '10px' }}>
                <Compass size={18} />
                Browse Debate Rooms
              </Link>
            </div>
          ) : (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
              gap: '24px'
            }}>
              {savedDebates.map(debate => (
                <TopicCard key={debate.id} debate={debate} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

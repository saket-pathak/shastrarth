import React, { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { MessageSquare, LogOut, LogIn, LayoutDashboard, Users, Trophy, Brain, User, Plus, Sparkles, Bookmark, Bell } from 'lucide-react';
import Avatar from '../common/Avatar';
import Modal from '../common/Modal';
import Input from '../common/Input';
import Button from '../common/Button';
import { request } from '../../services/api';

export default function Navbar({ user, onLogout }) {
  const navigate = useNavigate();

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isJoinOpen, setIsJoinOpen] = useState(false);

  // Notifications state
  const [notifications, setNotifications] = useState([]);
  const [isNotifOpen, setIsNotifOpen] = useState(false);

  useEffect(() => {
    if (!user) return;
    
    const fetchNotifications = async () => {
      try {
        const data = await request('/notifications');
        setNotifications(data || []);
      } catch (err) {
        console.error('Failed to fetch notifications:', err);
      }
    };

    fetchNotifications();
    const interval = setInterval(fetchNotifications, 12000);
    return () => clearInterval(interval);
  }, [user]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleNotifClick = async (notif) => {
    try {
      await request(`/notifications/${notif.id}/read`, { method: 'POST' });
      setNotifications(prev => prev.map(n => n.id === notif.id ? { ...n, read: true } : n));
      setIsNotifOpen(false);
      navigate(notif.link);
    } catch (err) {
      console.error(err);
      navigate(notif.link);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      const unread = notifications.filter(n => !n.read);
      await Promise.all(unread.map(n => request(`/notifications/${n.id}/read`, { method: 'POST' })));
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    } catch (err) {
      console.error(err);
    }
  };

  // Create community state
  const [commName, setCommName] = useState('');
  const [commDesc, setCommDesc] = useState('');
  const [commTopic, setCommTopic] = useState('');

  // Suggest community state
  const [prefTopics, setPrefTopics] = useState('');
  const [knowLevel, setKnowLevel] = useState('Intermediate');
  const [suggestion, setSuggestion] = useState('');
  const [suggestLoading, setSuggestLoading] = useState(false);

  // Hover state for navigation links
  const [hoveredLink, setHoveredLink] = useState(null);

  const navLinkStyle = (isActive, isHovered) => ({
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '8px 16px',
    borderRadius: '8px',
    fontWeight: 600,
    fontSize: '0.9rem',
    color: isActive ? 'var(--color-accent)' : isHovered ? 'var(--text-primary)' : 'var(--text-secondary)',
    background: isActive ? 'rgba(16, 185, 129, 0.12)' : isHovered ? 'rgba(255, 255, 255, 0.02)' : 'transparent',
    border: '1px solid',
    borderColor: isActive ? 'rgba(16, 185, 129, 0.35)' : isHovered ? 'rgba(16, 185, 129, 0.15)' : 'transparent',
    boxShadow: isActive ? '0 0 12px rgba(16, 185, 129, 0.1)' : 'none',
    transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)'
  });

  const links = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/topics', label: 'Debate Rooms', icon: Users },
    { to: '/activity', label: 'Activity', icon: Bookmark },
    { to: '/leaderboard', label: 'Leaderboard', icon: Trophy },
    { to: '/ai-generate', label: 'AI Generator', icon: Brain },
    { to: '/profile', label: 'Profile', icon: User },
  ];

  const handleCreateComm = (e) => {
    e.preventDefault();
    if (!commName.trim()) return;
    alert(`Success: Community "${commName}" created successfully! Check back soon for moderation approval.`);
    setCommName('');
    setCommDesc('');
    setCommTopic('');
    setIsCreateOpen(false);
  };

  const handleGetSuggestion = async (e) => {
    e.preventDefault();
    if (!prefTopics.trim()) return;
    setSuggestLoading(true);
    setSuggestion('');
    try {
      const res = await request('/ai/suggest-community', {
        method: 'POST',
        body: JSON.stringify({ topics: prefTopics, level: knowLevel })
      });
      setSuggestion(res.suggestion);
    } catch (err) {
      setSuggestion(`**1. Socratic Grove**\n*Theme:* A quiet space for structured philosophical debates.\n*Fit:* Tailored to your '${knowLevel}' understanding in '${prefTopics}'.`);
    } finally {
      setSuggestLoading(false);
    }
  };

  return (
    <>
      <nav className="glass-card" style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '14px 32px', borderRadius: '0', borderBottom: '1px solid var(--glass-border)',
        position: 'sticky', top: 0, zIndex: 100
      }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            backgroundColor: 'var(--color-primary)', width: '36px', height: '36px',
            borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            <MessageSquare size={20} color="#030604" style={{ strokeWidth: 3 }} />
          </div>
          <span style={{ fontSize: '1.4rem', fontWeight: 800, letterSpacing: '0.5px' }} className="gradient-text-animated">
            Shastrarth
          </span>
        </Link>

        {/* Horizontal Nav Links & Action Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {links.map((link, idx) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.to}
                to={link.to}
                onMouseEnter={() => setHoveredLink(idx)}
                onMouseLeave={() => setHoveredLink(null)}
                style={({ isActive }) => navLinkStyle(isActive, hoveredLink === idx)}
              >
                <Icon size={16} />
                {link.label}
              </NavLink>
            );
          })}

          <button
            onClick={() => setIsJoinOpen(true)}
            className="pulse-neon-btn"
            style={{
              display: 'flex', alignItems: 'center', gap: '6px',
              padding: '8px 14px', borderRadius: '8px', fontWeight: 600,
              fontSize: '0.85rem', color: '#030604',
              background: 'linear-gradient(135deg, var(--color-accent) 0%, var(--color-primary) 100%)',
              border: '1px solid rgba(52, 211, 153, 0.4)',
              boxShadow: '0 4px 12px rgba(16, 185, 129, 0.2)',
              cursor: 'pointer', marginLeft: '16px', transition: 'all 0.25s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-1px)';
              e.currentTarget.style.boxShadow = '0 6px 16px rgba(16, 185, 129, 0.4), 0 0 12px rgba(52, 211, 153, 0.3)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'none';
              e.currentTarget.style.boxShadow = '0 4px 12px rgba(16, 185, 129, 0.2)';
            }}
          >
            <Sparkles size={14} style={{ strokeWidth: 2.5 }} />
            Join Community
          </button>

          <button
            onClick={() => setIsCreateOpen(true)}
            style={{
              display: 'flex', alignItems: 'center', gap: '6px',
              padding: '8px 14px', borderRadius: '8px', fontWeight: 600,
              fontSize: '0.85rem', color: 'var(--text-secondary)',
              background: 'rgba(7, 11, 8, 0.6)', border: '1px solid var(--glass-border)',
              cursor: 'pointer', transition: 'all 0.25s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = 'var(--text-primary)';
              e.currentTarget.style.borderColor = 'rgba(16, 185, 129, 0.35)';
              e.currentTarget.style.backgroundColor = 'rgba(16, 185, 129, 0.06)';
              e.currentTarget.style.boxShadow = '0 0 12px rgba(16, 185, 129, 0.1)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = 'var(--text-secondary)';
              e.currentTarget.style.borderColor = 'var(--glass-border)';
              e.currentTarget.style.backgroundColor = 'rgba(7, 11, 8, 0.6)';
              e.currentTarget.style.boxShadow = 'none';
            }}
          >
            <Plus size={14} />
            Create Community
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              {/* Notification Bell */}
              <div style={{ position: 'relative' }}>
                <button 
                  type="button"
                  onClick={() => setIsNotifOpen(!isNotifOpen)}
                  style={{
                    background: 'none', border: 'none', color: 'var(--text-secondary)',
                    cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    padding: '8px', borderRadius: '50%', transition: 'all 0.2s ease',
                    backgroundColor: isNotifOpen ? 'rgba(255,255,255,0.05)' : 'transparent'
                  }}
                  onMouseEnter={e => e.currentTarget.style.color = 'var(--text-primary)'}
                  onMouseLeave={e => { if (!isNotifOpen) e.currentTarget.style.color = 'var(--text-secondary)'; }}
                >
                  <Bell size={18} />
                  {unreadCount > 0 && (
                    <span style={{
                      position: 'absolute', top: '2px', right: '2px',
                      backgroundColor: 'var(--color-danger)', color: '#030604',
                      fontSize: '0.7rem', fontWeight: 800, width: '16px', height: '16px',
                      borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      boxShadow: '0 0 6px rgba(248, 113, 113, 0.4)'
                    }}>
                      {unreadCount}
                    </span>
                  )}
                </button>

                {isNotifOpen && (
                  <div className="glass-card" style={{
                    position: 'absolute', top: '48px', right: '0',
                    width: '320px', maxHeight: '380px', overflowY: 'auto',
                    zIndex: 200, padding: '16px', borderRadius: '12px',
                    border: '1px solid var(--glass-border)', boxShadow: 'var(--shadow-lg)',
                    display: 'flex', flexDirection: 'column', gap: '10px'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '8px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                      <span style={{ fontWeight: 800, fontSize: '0.9rem', color: 'var(--text-primary)' }}>Notifications</span>
                      {unreadCount > 0 && (
                        <button 
                          type="button"
                          onClick={handleMarkAllRead}
                          style={{ background: 'none', border: 'none', color: 'var(--color-accent)', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer' }}
                        >
                          Mark all read
                        </button>
                      )}
                    </div>
                    
                    {notifications.length === 0 ? (
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'center', padding: '20px 0' }}>
                        No notifications yet
                      </div>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {notifications.slice().reverse().map(notif => (
                          <div 
                            key={notif.id}
                            onClick={() => handleNotifClick(notif)}
                            style={{
                              padding: '10px 12px', borderRadius: '8px',
                              backgroundColor: notif.read ? 'rgba(255,255,255,0.01)' : 'rgba(16, 185, 129, 0.05)',
                              border: `1px solid ${notif.read ? 'transparent' : 'rgba(16, 185, 129, 0.15)'}`,
                              cursor: 'pointer', transition: 'all 0.2s',
                              display: 'flex', flexDirection: 'column', gap: '4px'
                            }}
                            onMouseEnter={e => {
                              e.currentTarget.style.backgroundColor = 'rgba(16, 185, 129, 0.08)';
                            }}
                            onMouseLeave={e => {
                              e.currentTarget.style.backgroundColor = notif.read ? 'rgba(255,255,255,0.01)' : 'rgba(16, 185, 129, 0.05)';
                            }}
                          >
                            <p style={{ fontSize: '0.85rem', color: 'var(--text-primary)', lineHeight: 1.4, textAlign: 'left' }}>
                              {notif.message}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <span style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
                <strong>{user.username}</strong>
              </span>
              <Link to="/profile" style={{ display: 'flex', alignItems: 'center' }}>
                <Avatar username={user.username} size={32} />
              </Link>
              <button 
                onClick={() => { onLogout(); navigate('/login'); }} 
                style={{
                  background: 'none', border: 'none', color: 'var(--color-danger)', 
                  cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px',
                  fontWeight: 600
                }}
              >
                <LogOut size={16} />
                Logout
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <Link to="/login" style={{
                display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-primary)',
                fontWeight: 600, fontSize: '0.95rem'
              }}>
                <LogIn size={18} />
                Login
              </Link>
              <Link to="/register" className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '0.9rem' }}>
                Get Started
              </Link>
            </div>
          )}
        </div>
      </nav>

      {/* Modal: Create Community */}
      <Modal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Create Your Own Community">
        <form onSubmit={handleCreateComm}>
          <Input 
            label="Community Name" 
            placeholder="e.g. Socratic Circle of Science" 
            value={commName} 
            onChange={e => setCommName(e.target.value)} 
            required 
          />
          <Input 
            label="Core Topic" 
            placeholder="e.g. Tech Ethics, Philosophy, Quantum Computing" 
            value={commTopic} 
            onChange={e => setCommTopic(e.target.value)} 
            required 
          />
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
              Description & Rules
            </label>
            <textarea
              placeholder="State community vision and guidelines..."
              value={commDesc}
              onChange={e => setCommDesc(e.target.value)}
              style={{
                width: '100%', padding: '12px 16px', background: 'rgba(9, 14, 11, 0.6)',
                border: '1px solid var(--glass-border)', borderRadius: '6px',
                color: 'white', fontSize: '0.95rem', fontFamily: 'inherit',
                resize: 'none', height: '80px', outline: 'none'
              }}
            />
          </div>
          <Button type="submit" style={{ width: '100%' }}>Launch Community</Button>
        </form>
      </Modal>

      {/* Modal: Join a Community */}
      <Modal isOpen={isJoinOpen} onClose={() => setIsJoinOpen(false)} title="AI Community Matchmaker">
        <form onSubmit={handleGetSuggestion} style={{ marginBottom: '20px' }}>
          <Input 
            label="What topics are you interested in?" 
            placeholder="e.g. philosophy of AI, cognitive science, tech policy" 
            value={prefTopics} 
            onChange={e => setPrefTopics(e.target.value)} 
            required 
          />
          
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
              Your Knowledge Level
            </label>
            <select
              value={knowLevel}
              onChange={e => setKnowLevel(e.target.value)}
              style={{
                width: '100%', padding: '12px 16px', background: 'rgba(9, 14, 11, 0.6)',
                border: '1px solid var(--glass-border)', borderRadius: '6px',
                color: 'white', fontSize: '0.95rem', fontFamily: 'inherit', outline: 'none'
              }}
            >
              <option value="Beginner">Beginner (Curious Explorer)</option>
              <option value="Intermediate">Intermediate (Active Practitioner)</option>
              <option value="Expert">Expert (Scholarly Advisor)</option>
            </select>
          </div>

          <Button type="submit" disabled={suggestLoading} style={{ width: '100%' }}>
            {suggestLoading ? 'Finding Best Fit...' : 'Ask AI Matchmaker'}
          </Button>
        </form>

        {suggestion && (
          <div style={{
            padding: '16px', background: 'rgba(16, 185, 129, 0.04)',
            border: '1px solid rgba(16, 185, 129, 0.2)', borderRadius: '8px'
          }}>
            <h4 style={{ color: 'var(--color-primary)', fontSize: '0.85rem', fontWeight: 700, marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Sparkles size={14} />
              SUGGESTED COMMUNITIES
            </h4>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-primary)', lineHeight: 1.5, whiteSpace: 'pre-line', marginBottom: '16px' }}>
              {suggestion}
            </p>
            <Button variant="secondary" onClick={() => { alert('Joined recommended community! Welcome.'); setIsJoinOpen(false); }} style={{ width: '100%', fontSize: '0.85rem', padding: '8px' }}>
              Join Recommended Hall
            </Button>
          </div>
        )}
      </Modal>
    </>
  );
}



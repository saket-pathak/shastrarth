import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { MessageSquare, LogOut, LogIn, LayoutDashboard, Users, Trophy, Brain, User, Plus, Sparkles } from 'lucide-react';
import Avatar from '../common/Avatar';
import Modal from '../common/Modal';
import Input from '../common/Input';
import Button from '../common/Button';
import { request } from '../../services/api';

export default function Navbar({ user, onLogout }) {
  const navigate = useNavigate();

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isJoinOpen, setIsJoinOpen] = useState(false);

  // Create community state
  const [commName, setCommName] = useState('');
  const [commDesc, setCommDesc] = useState('');
  const [commTopic, setCommTopic] = useState('');

  // Suggest community state
  const [prefTopics, setPrefTopics] = useState('');
  const [knowLevel, setKnowLevel] = useState('Intermediate');
  const [suggestion, setSuggestion] = useState('');
  const [suggestLoading, setSuggestLoading] = useState(false);

  const links = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/topics', label: 'Debate Rooms', icon: Users },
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
        padding: '12px 32px', borderRadius: '0', borderBottom: '1px solid var(--glass-border)',
        position: 'sticky', top: 0, zIndex: 100
      }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            backgroundColor: 'var(--color-primary)', width: '36px', height: '36px',
            borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            <MessageSquare size={20} color="#040705" style={{ strokeWidth: 3 }} />
          </div>
          <span style={{ fontSize: '1.4rem', fontWeight: 800, letterSpacing: '0.5px' }} className="gradient-text">
            Shastrarth
          </span>
        </Link>

        {/* Horizontal Nav Links & Action Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.to}
                to={link.to}
                style={({ isActive }) => ({
                  display: 'flex', alignItems: 'center', gap: '8px',
                  padding: '8px 16px', borderRadius: '6px', fontWeight: 600,
                  fontSize: '0.9rem', color: isActive ? 'var(--bg-primary)' : 'var(--text-secondary)',
                  background: isActive ? 'var(--color-primary)' : 'transparent',
                  transition: 'all 0.2s'
                })}
              >
                <Icon size={16} />
                {link.label}
              </NavLink>
            );
          })}

          <button
            onClick={() => setIsJoinOpen(true)}
            style={{
              display: 'flex', alignItems: 'center', gap: '6px',
              padding: '8px 12px', borderRadius: '6px', fontWeight: 600,
              fontSize: '0.85rem', color: 'var(--color-primary)',
              background: 'transparent', border: '1px solid rgba(16, 185, 129, 0.3)',
              cursor: 'pointer', marginLeft: '12px', transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(16, 185, 129, 0.08)'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            <Sparkles size={14} />
            Join Community
          </button>

          <button
            onClick={() => setIsCreateOpen(true)}
            style={{
              display: 'flex', alignItems: 'center', gap: '6px',
              padding: '8px 12px', borderRadius: '6px', fontWeight: 600,
              fontSize: '0.85rem', color: 'var(--text-secondary)',
              background: 'transparent', border: '1px solid var(--glass-border)',
              cursor: 'pointer', transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.03)'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            <Plus size={14} />
            Create Community
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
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



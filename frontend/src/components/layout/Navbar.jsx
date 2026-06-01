import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { MessageSquare, LogOut, LogIn, LayoutDashboard, Users, Trophy, Brain, User } from 'lucide-react';
import Avatar from '../common/Avatar';

export default function Navbar({ user, onLogout }) {
  const navigate = useNavigate();

  const links = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/topics', label: 'Debate Rooms', icon: Users },
    { to: '/leaderboard', label: 'Leaderboard', icon: Trophy },
    { to: '/ai-generate', label: 'AI Generator', icon: Brain },
    { to: '/profile', label: 'Profile', icon: User },
  ];

  return (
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

      {/* Horizontal Nav Links */}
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
  );
}


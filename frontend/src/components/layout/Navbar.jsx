import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MessageSquare, LogOut, LogIn, User } from 'lucide-react';
import Avatar from '../common/Avatar';

export default function Navbar({ user, onLogout }) {
  const navigate = useNavigate();

  return (
    <nav className="glass-card" style={{
      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      padding: '16px 32px', borderRadius: '0', borderBottom: '1px solid var(--glass-border)',
      position: 'sticky', top: 0, zIndex: 100
    }}>
      <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <div style={{
          backgroundColor: 'var(--color-primary)', width: '36px', height: '36px',
          borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <MessageSquare size={20} color="white" />
        </div>
        <span style={{ fontSize: '1.4rem', fontWeight: 800, letterSpacing: '0.5px' }} className="gradient-text">
          Shastrarth
        </span>
      </Link>

      <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
        {user ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
              Welcome, <strong>{user.username}</strong>
            </span>
            <Link to="/profile" style={{ display: 'flex', alignItems: 'center' }}>
              <Avatar username={user.username} size={36} />
            </Link>
            <button 
              onClick={() => { onLogout(); navigate('/login'); }} 
              style={{
                background: 'none', border: 'none', color: 'var(--color-danger)', 
                cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px',
                fontWeight: 600
              }}
            >
              <LogOut size={18} />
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

import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, Trophy, Brain, User, Settings } from 'lucide-react';

export default function Sidebar() {
  const links = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/topics', label: 'Debate Rooms', icon: Users },
    { to: '/leaderboard', label: 'Leaderboard', icon: Trophy },
    { to: '/ai-generate', label: 'AI Generator', icon: Brain },
    { to: '/profile', label: 'Profile', icon: User },
  ];

  return (
    <aside className="glass-card" style={{
      width: '260px', height: 'calc(100vh - 69px)', borderRadius: '0',
      borderTop: 'none', borderLeft: 'none', borderBottom: 'none',
      padding: '24px 16px', display: 'flex', flexDirection: 'column', gap: '8px'
    }}>
      {links.map((link) => {
        const Icon = link.icon;
        return (
          <NavLink
            key={link.to}
            to={link.to}
            style={({ isActive }) => ({
              display: 'flex', alignItems: 'center', gap: '12px',
              padding: '12px 16px', borderRadius: '8px', fontWeight: 600,
              fontSize: '0.95rem', color: isActive ? 'white' : 'var(--text-secondary)',
              background: isActive ? 'linear-gradient(135deg, var(--color-primary) 0%, var(--color-primary-hover) 100%)' : 'transparent',
              transition: 'all 0.2s'
            })}
          >
            <Icon size={20} />
            {link.label}
          </NavLink>
        );
      })}
    </aside>
  );
}

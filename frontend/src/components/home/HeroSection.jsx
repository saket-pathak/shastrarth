import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ArrowRight } from 'lucide-react';

export default function HeroSection() {
  return (
    <div className="glass-card" style={{
      padding: '60px 40px', textAlign: 'center', marginBottom: '40px',
      position: 'relative', overflow: 'hidden', background: 'radial-gradient(circle at top right, rgba(99, 102, 241, 0.15), transparent)'
    }}>
      <div style={{
        display: 'inline-flex', alignItems: 'center', gap: '8px',
        padding: '6px 12px', borderRadius: '20px', backgroundColor: 'rgba(99, 102, 241, 0.15)',
        color: '#818cf8', fontWeight: 600, fontSize: '0.85rem', marginBottom: '24px'
      }}>
        <Sparkles size={14} />
        AI-Powered Debate Platform
      </div>

      <h1 style={{ fontSize: '3rem', fontWeight: 800, lineHeight: 1.2, marginBottom: '16px' }}>
        Where Ideas <span className="gradient-text">Compete</span> &<br />Knowledge Wins
      </h1>

      <p style={{
        fontSize: '1.15rem', color: 'var(--text-secondary)', maxWidth: '600px',
        margin: '0 auto 32px auto', lineHeight: 1.6
      }}>
        Engage in structured, logic-driven debates. Challenge AI agents, fact-check arguments in real-time, and climb the cognitive leaderboard.
      </p>

      <div style={{ display: 'flex', justifyContent: 'center', gap: '16px' }}>
        <Link to="/topics" className="btn btn-primary" style={{ padding: '12px 24px' }}>
          Explore Debate Rooms
          <ArrowRight size={18} />
        </Link>
        <Link to="/ai-generate" className="btn btn-secondary" style={{ padding: '12px 24px' }}>
          Try AI Debater
        </Link>
      </div>
    </div>
  );
}

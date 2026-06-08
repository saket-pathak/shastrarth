import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ArrowRight } from 'lucide-react';

export default function HeroSection() {
  return (
    <div className="glass-card" style={{
      padding: '80px 40px', textAlign: 'center', marginBottom: '40px',
      position: 'relative', overflow: 'hidden',
      background: 'radial-gradient(circle at 80% 20%, rgba(16, 185, 129, 0.15), transparent 60%), radial-gradient(circle at 20% 80%, rgba(52, 211, 153, 0.05), transparent 50%)',
      border: '1px solid rgba(16, 185, 129, 0.18)'
    }}>
      {/* Decorative Glow Elements */}
      <div style={{
        position: 'absolute', top: '10%', right: '15%', width: '150px', height: '150px',
        borderRadius: '50%', background: 'radial-gradient(circle, rgba(52, 211, 153, 0.1) 0%, transparent 70%)',
        filter: 'blur(30px)', zIndex: 0, pointerEvents: 'none'
      }} />
      <div style={{
        position: 'absolute', bottom: '10%', left: '10%', width: '200px', height: '200px',
        borderRadius: '50%', background: 'radial-gradient(circle, rgba(16, 185, 129, 0.08) 0%, transparent 70%)',
        filter: 'blur(45px)', zIndex: 0, pointerEvents: 'none'
      }} />

      {/* Hero Content Wrapper */}
      <div style={{ position: 'relative', zIndex: 1 }}>
        <div className="float-element" style={{
          display: 'inline-flex', alignItems: 'center', gap: '8px',
          padding: '6px 16px', borderRadius: '30px', 
          backgroundColor: 'rgba(16, 185, 129, 0.08)',
          border: '1px solid rgba(16, 185, 129, 0.25)',
          color: '#34d399', fontWeight: 600, fontSize: '0.85rem', marginBottom: '28px',
          boxShadow: '0 0 15px rgba(16, 185, 129, 0.08)',
          letterSpacing: '0.5px'
        }}>
          <Sparkles size={14} style={{ fill: '#34d399' }} />
          AI-Powered Debate Platform
        </div>

        <h1 style={{ 
          fontSize: '3.5rem', fontWeight: 800, lineHeight: 1.15, marginBottom: '20px',
          letterSpacing: '-0.5px'
        }}>
          Where Ideas <span className="gradient-text-animated" style={{ textShadow: '0 0 40px rgba(16, 185, 129, 0.25)' }}>Compete</span> &<br />Knowledge Wins
        </h1>

        <p style={{
          fontSize: '1.2rem', color: 'var(--text-secondary)', maxWidth: '640px',
          margin: '0 auto 36px auto', lineHeight: 1.65, fontWeight: 400
        }}>
          Engage in structured, logic-driven debates. Challenge AI agents, fact-check arguments in real-time, and climb the cognitive leaderboard.
        </p>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', alignItems: 'center' }}>
          <Link to="/topics" className="btn btn-primary" style={{ padding: '12px 28px', borderRadius: '8px' }}>
            Explore Debate Rooms
            <ArrowRight size={18} />
          </Link>
          <Link to="/ai-generate" className="btn btn-secondary" style={{ padding: '12px 28px', borderRadius: '8px' }}>
            Try AI Debater
          </Link>
        </div>
      </div>
    </div>
  );
}

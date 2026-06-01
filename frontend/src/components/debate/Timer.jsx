import React, { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';

export default function Timer({ initialSeconds = 60, onTimeUp }) {
  const [seconds, setSeconds] = useState(initialSeconds);

  useEffect(() => {
    if (seconds <= 0) {
      if (onTimeUp) onTimeUp();
      return;
    }

    const timer = setInterval(() => {
      setSeconds(prev => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [seconds, onTimeUp]);

  const formatTime = (secs) => {
    const mins = Math.floor(secs / 60);
    const remaining = secs % 60;
    return `${mins}:${remaining < 10 ? '0' : ''}${remaining}`;
  };

  const percentage = (seconds / initialSeconds) * 100;
  const timerColor = seconds < 15 ? 'var(--color-danger)' : 'var(--color-accent)';

  return (
    <div className="glass-card" style={{ padding: '16px', display: 'flex', alignItems: 'center', gap: '16px' }}>
      <div style={{
        position: 'relative', width: '50px', height: '50px',
        borderRadius: '50%', background: `conic-gradient(${timerColor} ${percentage}%, var(--bg-tertiary) 0)`
      }}>
        <div style={{
          position: 'absolute', top: '4px', left: '4px', right: '4px', bottom: '4px',
          backgroundColor: 'var(--bg-secondary)', borderRadius: '50%',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontWeight: 700, fontSize: '0.85rem'
        }}>
          {seconds}s
        </div>
      </div>
      
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
          <Clock size={16} />
          Speak Time Left
        </div>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          Keep arguments concise and logical.
        </span>
      </div>
    </div>
  );
}

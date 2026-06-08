import React, { useState } from 'react';
import ArgumentCard from './ArgumentCard';
import PeerCard from './PeerCard';
import Timer from './Timer';
import Button from '../common/Button';
import Modal from '../common/Modal';
import { Send, Users, Sparkles } from 'lucide-react';
import { request } from '../../services/api';
import { DonutChart, RadarChart } from '../common/Charts';


export default function DebateRoom({ debate, user }) {
  const [argumentsList, setArgumentsList] = useState([
    { id: 1, debate_id: 1, content: "Artificial Intelligence offers custom pacing and continuous access to educational aids, improving overall student learning rates.", stance: "pro", username: "Saket" },
    { id: 2, debate_id: 1, content: "However, AI can create a digital divide and replace critical student-teacher interpersonal dialogue, which is crucial for emotional development.", stance: "con", username: "DebaterBob" },
    { id: 3, debate_id: 1, content: "AI can be utilized as a tool alongside traditional teaching methods, rather than a replacement, maximizing benefits while mitigating drawbacks.", stance: "pro", username: "Lovelace" }
  ]);

  const [newArg, setNewArg] = useState('');
  const [stance, setStance] = useState('pro');

  // AI Referee state
  const [scoringResult, setScoringResult] = useState(null);
  const [scoringLoading, setScoringLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [scoringError, setScoringError] = useState('');

  const handleSend = (e) => {
    e.preventDefault();
    if (!newArg.trim()) return;

    const argObj = {
      id: argumentsList.length + 1,
      debate_id: debate.id,
      content: newArg,
      stance: stance,
      username: user ? user.username : 'Anonymous'
    };

    setArgumentsList(prev => [...prev, argObj]);
    setNewArg('');
  };

  const triggerAiScore = async () => {
    const proArgs = argumentsList.filter(a => a.stance === 'pro');
    const conArgs = argumentsList.filter(a => a.stance === 'con');

    if (proArgs.length === 0 || conArgs.length === 0) {
      setScoringError('Need at least one argument from both sides (Pro and Con) before the AI Referee can judge the debate.');
      setScoringResult(null);
      setIsModalOpen(true);
      return;
    }

    setScoringError('');
    setScoringLoading(true);
    try {
      const argument_a = proArgs.map(a => `${a.username}: ${a.content}`).join('\n\n');
      const argument_b = conArgs.map(a => `${a.username}: ${a.content}`).join('\n\n');

      const res = await request('/ai/evaluate', {
        method: 'POST',
        body: JSON.stringify({ argument_a, argument_b })
      });
      setScoringResult(res.evaluation);
      setIsModalOpen(true);
    } catch (err) {
      setScoringError('Failed to fetch the scorecard from the AI Referee. Please try again.');
      setScoringResult(null);
      setIsModalOpen(true);
    } finally {
      setScoringLoading(false);
    }
  };

  const peers = [
    { username: 'Saket', stance: 'pro' },
    { username: 'DebaterBob', stance: 'con' },
    { username: 'Lovelace', stance: 'pro' },
    { username: 'Turing', stance: 'con' }
  ];

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '30px', alignItems: 'start' }} className="fade-in">
      <div>
        {/* Header Panel */}
        <div className="glass-card" style={{ 
          padding: '32px', marginBottom: '28px', borderRadius: '16px',
          background: 'radial-gradient(circle at top right, rgba(16, 185, 129, 0.08), transparent 70%), var(--glass-bg)',
          border: '1px solid rgba(16, 185, 129, 0.18)'
        }}>
          <h2 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '12px', letterSpacing: '-0.5px' }}>{debate.title}</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.6 }}>
            {debate.description}
          </p>
        </div>

        {/* Arguments list */}
        <div style={{ marginBottom: '28px' }}>
          <h3 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: '18px', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>Dialogue Stream</span>
            <span style={{ fontSize: '0.75rem', fontWeight: 600, padding: '2px 8px', borderRadius: '12px', backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }}>
              {argumentsList.length} arguments
            </span>
          </h3>
          
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {argumentsList.map((arg) => (
              <ArgumentCard key={arg.id} arg={arg} />
            ))}
          </div>
        </div>

        {/* Input box */}
        <form onSubmit={handleSend} className="glass-card" style={{ padding: '24px', borderRadius: '16px', border: '1px solid var(--glass-border)' }}>
          <div style={{ display: 'flex', gap: '14px', marginBottom: '18px' }}>
            <button
              type="button"
              onClick={() => setStance('pro')}
              style={{
                flex: 1, padding: '12px', borderRadius: '8px', border: '1px solid', cursor: 'pointer',
                backgroundColor: stance === 'pro' ? 'var(--color-success)' : 'rgba(16, 185, 129, 0.04)',
                borderColor: stance === 'pro' ? 'rgba(52, 211, 153, 0.4)' : 'rgba(16, 185, 129, 0.15)',
                color: stance === 'pro' ? '#030604' : 'var(--color-success)',
                fontWeight: 800, transition: 'all 0.25s ease', textTransform: 'uppercase', fontSize: '0.8rem',
                letterSpacing: '0.5px',
                boxShadow: stance === 'pro' ? '0 4px 12px rgba(16, 185, 129, 0.2)' : 'none'
              }}
              onMouseEnter={(e) => {
                if (stance !== 'pro') {
                  e.currentTarget.style.backgroundColor = 'rgba(16, 185, 129, 0.08)';
                  e.currentTarget.style.borderColor = 'rgba(16, 185, 129, 0.25)';
                }
              }}
              onMouseLeave={(e) => {
                if (stance !== 'pro') {
                  e.currentTarget.style.backgroundColor = 'rgba(16, 185, 129, 0.04)';
                  e.currentTarget.style.borderColor = 'rgba(16, 185, 129, 0.15)';
                }
              }}
            >
              Support (Pro)
            </button>
            <button
              type="button"
              onClick={() => setStance('con')}
              style={{
                flex: 1, padding: '12px', borderRadius: '8px', border: '1px solid', cursor: 'pointer',
                backgroundColor: stance === 'con' ? 'var(--color-danger)' : 'rgba(248, 113, 113, 0.04)',
                borderColor: stance === 'con' ? 'rgba(248, 113, 113, 0.4)' : 'rgba(248, 113, 113, 0.15)',
                color: stance === 'con' ? '#030604' : 'var(--color-danger)',
                fontWeight: 800, transition: 'all 0.25s ease', textTransform: 'uppercase', fontSize: '0.8rem',
                letterSpacing: '0.5px',
                boxShadow: stance === 'con' ? '0 4px 12px rgba(248, 113, 113, 0.2)' : 'none'
              }}
              onMouseEnter={(e) => {
                if (stance !== 'con') {
                  e.currentTarget.style.backgroundColor = 'rgba(248, 113, 113, 0.08)';
                  e.currentTarget.style.borderColor = 'rgba(248, 113, 113, 0.25)';
                }
              }}
              onMouseLeave={(e) => {
                if (stance !== 'con') {
                  e.currentTarget.style.backgroundColor = 'rgba(248, 113, 113, 0.04)';
                  e.currentTarget.style.borderColor = 'rgba(248, 113, 113, 0.15)';
                }
              }}
            >
              Oppose (Con)
            </button>
          </div>

          <div style={{ display: 'flex', gap: '14px' }}>
            <textarea
              value={newArg}
              onChange={(e) => setNewArg(e.target.value)}
              placeholder={`State your logical argument as ${stance.toUpperCase()}...`}
              style={{
                flex: 1, padding: '14px 18px', background: 'rgba(7, 11, 8, 0.6)',
                border: '1px solid var(--glass-border)', borderRadius: '8px',
                color: 'white', fontSize: '0.95rem', fontFamily: 'inherit',
                resize: 'none', height: '65px', outline: 'none',
                transition: 'all 0.25s ease'
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = stance === 'pro' ? 'var(--color-success)' : 'var(--color-danger)';
                e.currentTarget.style.boxShadow = stance === 'pro' ? '0 0 15px rgba(16, 185, 129, 0.15)' : '0 0 15px rgba(248, 113, 113, 0.15)';
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = 'var(--glass-border)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            />
            <Button type="submit" style={{ width: '65px', height: '65px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Send size={20} />
            </Button>
          </div>
        </form>
      </div>

      {/* Sidebar options */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        <Timer initialSeconds={60} />

        <div className="glass-card" style={{ padding: '24px', borderRadius: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '18px' }}>
            <Users size={18} color="var(--color-accent)" />
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Debaters Online</h3>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {peers.map((peer, idx) => (
              <PeerCard key={idx} peer={peer} />
            ))}
          </div>
        </div>

        {/* AI Referee Scoreboard Trigger */}
        <div className="glass-card" style={{ 
          padding: '24px', borderRadius: '16px',
          background: 'radial-gradient(circle at bottom right, rgba(16, 185, 129, 0.08), transparent 75%), var(--glass-bg)',
          border: '1px solid rgba(16, 185, 129, 0.25)',
          boxShadow: '0 0 20px rgba(16, 185, 129, 0.06)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px', color: 'var(--color-accent)' }}>
            <Sparkles size={16} style={{ fill: 'rgba(52, 211, 153, 0.2)' }} />
            <h4 style={{ fontWeight: 800, fontSize: '0.95rem', letterSpacing: '0.2px' }}>AI Referee</h4>
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.55, marginBottom: '16px' }}>
            Get a live evaluation and scorecard of the ongoing debate dialogue stream.
          </p>
          <Button 
            onClick={triggerAiScore} 
            disabled={scoringLoading} 
            style={{ width: '100%', fontSize: '0.85rem', padding: '8px 16px' }}
          >
            {scoringLoading ? 'Judging...' : 'Evaluate & Score'}
          </Button>
        </div>

        <div className="glass-card" style={{ 
          padding: '24px', borderRadius: '16px',
          background: 'var(--glass-bg)',
          border: '1px solid var(--glass-border)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px', color: 'var(--text-secondary)' }}>
            <Sparkles size={16} />
            <h4 style={{ fontWeight: 800, fontSize: '0.95rem', letterSpacing: '0.2px' }}>AI Moderator Insights</h4>
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.55 }}>
            "Logical fallacy alert: ensure arguments have empirical support and avoid general ad hominems."
          </p>
        </div>
      </div>

      {/* Scorecard Modal */}
      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title={scoringError ? "AI Referee Message" : "AI Debate Scorecard"}
      >
        {scoringError ? (
          <div style={{ color: 'var(--color-danger)', fontSize: '0.95rem', lineHeight: 1.6, textAlign: 'center', padding: '10px 0' }}>
            {scoringError}
          </div>
        ) : scoringResult ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Winner Banner */}
            <div style={{
              padding: '12px',
              borderRadius: '8px',
              textAlign: 'center',
              fontWeight: 800,
              fontSize: '1rem',
              textTransform: 'uppercase',
              backgroundColor: 
                scoringResult.winner === 'pro' 
                  ? 'rgba(16, 185, 129, 0.15)' 
                  : scoringResult.winner === 'con' 
                    ? 'rgba(248, 113, 113, 0.15)' 
                    : 'rgba(251, 191, 36, 0.15)',
              border: 
                scoringResult.winner === 'pro' 
                  ? '1px solid rgba(16, 185, 129, 0.3)' 
                  : scoringResult.winner === 'con' 
                    ? '1px solid rgba(248, 113, 113, 0.3)' 
                    : '1px solid rgba(251, 191, 36, 0.3)',
              color: 
                scoringResult.winner === 'pro' 
                  ? 'var(--color-success)' 
                  : scoringResult.winner === 'con' 
                    ? 'var(--color-danger)' 
                    : 'var(--color-warning)'
            }}>
              {scoringResult.winner === 'pro' && '🏆 Pro Side Wins!'}
              {scoringResult.winner === 'con' && '🏆 Con Side Wins!'}
              {scoringResult.winner === 'tie' && '🤝 It\'s a Tie!'}
            </div>

            {/* Total score comparison */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 20px' }}>
              <div style={{ textAlign: 'center' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600 }}>PRO</span>
                <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--color-success)' }}>
                  {scoringResult.pro_scores?.total}<span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>/40</span>
                </div>
              </div>
              <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-muted)' }}>VS</div>
              <div style={{ textAlign: 'center' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600 }}>CON</span>
                <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--color-danger)' }}>
                  {scoringResult.con_scores?.total}<span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>/40</span>
                </div>
              </div>
            </div>

            {/* Visual Charts section */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
              gap: '16px',
              background: 'rgba(255,255,255,0.01)',
              border: '1px solid var(--glass-border)',
              borderRadius: '8px',
              padding: '12px',
              alignItems: 'center'
            }}>
              <div style={{ display: 'flex', justifyContent: 'center' }}>
                <DonutChart
                  size={120}
                  strokeWidth={8}
                  title={`${Math.round((scoringResult.pro_scores?.total / ((scoringResult.pro_scores?.total + scoringResult.con_scores?.total) || 1)) * 100)}%`}
                  valueSub="Pro Share"
                  segments={[
                    { label: 'Pro', value: scoringResult.pro_scores?.total || 0, color: 'var(--color-success)' },
                    { label: 'Con', value: scoringResult.con_scores?.total || 0, color: 'var(--color-danger)' }
                  ]}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'center' }}>
                <RadarChart
                  size={150}
                  categories={['logic', 'evidence', 'clarity', 'persuasion']}
                  series={[
                    {
                      key: 'pro',
                      label: 'Pro',
                      color: 'var(--color-success)',
                      values: [
                        scoringResult.pro_scores?.logic || 0,
                        scoringResult.pro_scores?.evidence || 0,
                        scoringResult.pro_scores?.clarity || 0,
                        scoringResult.pro_scores?.persuasiveness || 0
                      ]
                    },
                    {
                      key: 'con',
                      label: 'Con',
                      color: 'var(--color-danger)',
                      values: [
                        scoringResult.con_scores?.logic || 0,
                        scoringResult.con_scores?.evidence || 0,
                        scoringResult.con_scores?.clarity || 0,
                        scoringResult.con_scores?.persuasiveness || 0
                      ]
                    }
                  ]}
                />
              </div>
            </div>

            {/* Category breakdown */}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', background: 'rgba(255,255,255,0.01)', border: '1px solid var(--glass-border)', borderRadius: '8px', padding: '12px' }}>
              {['logic', 'evidence', 'clarity', 'persuasiveness'].map(cat => {
                const proVal = scoringResult.pro_scores?.[cat] || 0;
                const conVal = scoringResult.con_scores?.[cat] || 0;
                return (
                  <div key={cat} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontWeight: 600, textTransform: 'capitalize' }}>
                      <span style={{ color: 'var(--color-success)' }}>{proVal}/10</span>
                      <span style={{ color: 'var(--text-primary)' }}>{cat}</span>
                      <span style={{ color: 'var(--color-danger)' }}>{conVal}/10</span>
                    </div>
                    {/* Double progress bar */}
                    <div style={{ display: 'flex', gap: '4px', height: '6px', backgroundColor: 'rgba(255,255,255,0.04)', borderRadius: '3px', overflow: 'hidden' }}>
                      <div style={{ flex: 1, display: 'flex', justifyContent: 'flex-end' }}>
                        <div style={{ width: `${proVal * 10}%`, height: '100%', backgroundColor: 'var(--color-success)', borderRadius: '3px 0 0 3px' }} />
                      </div>
                      <div style={{ width: '2px', backgroundColor: 'rgba(255,255,255,0.1)' }} />
                      <div style={{ flex: 1 }}>
                        <div style={{ width: `${conVal * 10}%`, height: '100%', backgroundColor: 'var(--color-danger)', borderRadius: '0 3px 3px 0' }} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Verdict details */}
            <div style={{ padding: '12px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--glass-border)', borderRadius: '6px', maxHeight: '180px', overflowY: 'auto' }}>
              <h4 style={{ color: 'var(--color-warning)', marginBottom: '6px', fontSize: '0.75rem', fontWeight: 700 }}>JUDGE'S REASONING</h4>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{scoringResult.reasoning}</p>
            </div>
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '20px 0', color: 'var(--text-secondary)' }}>
            No scorecard loaded.
          </div>
        )}
      </Modal>
    </div>
  );
}

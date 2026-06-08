import React, { useState } from 'react';
import { generateAIArgument } from '../services/debateService';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import { Brain, Sparkles, Send } from 'lucide-react';
import { request } from '../services/api';
import { DonutChart, RadarChart } from '../components/common/Charts';


export default function AiGeneratePage() {
  const [topic, setTopic] = useState('');
  const [stance, setStance] = useState('pro');
  const [argument, setArgument] = useState('');
  const [loading, setLoading] = useState(false);

  const [argA, setArgA] = useState('');
  const [argB, setArgB] = useState('');
  const [evaluation, setEvaluation] = useState(null);
  const [evalLoading, setEvalLoading] = useState(false);

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!topic.trim()) return;
    setLoading(true);
    setArgument('');
    try {
      const res = await generateAIArgument(topic, stance);
      setArgument(res.argument);
    } catch (err) {
      setArgument('Failed to contact AI generator. Here is a mock argument: AI can customize lessons for each student.');
    } finally {
      setLoading(false);
    }
  };

  const handleEvaluate = async (e) => {
    e.preventDefault();
    if (!argA.trim() || !argB.trim()) return;
    setEvalLoading(true);
    setEvaluation(null);
    try {
      const res = await request('/ai/evaluate', {
        method: 'POST',
        body: JSON.stringify({ argument_a: argA, argument_b: argB })
      });
      setEvaluation(res.evaluation);
    } catch (err) {
      setEvaluation({
        error: true,
        message: 'Evaluation failed. Please try again.'
      });
    } finally {
      setEvalLoading(false);
    }
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px' }} className="fade-in">
      {/* Argument generator */}
      <div className="glass-card" style={{ padding: '30px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', color: 'var(--color-primary)' }}>
          <Brain size={24} />
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'white' }}>AI Argument Generator</h2>
        </div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '24px' }}>
          Select a topic and stance to let GPT-4 generate a logic-backed debating argument.
        </p>
 
        <form onSubmit={handleGenerate} style={{ marginBottom: '24px' }}>
          <Input 
            label="Debate Topic" 
            placeholder="e.g. Remote work increases productivity" 
            value={topic} 
            onChange={e => setTopic(e.target.value)} 
            required 
          />
 
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Stance</label>
            <div style={{ display: 'flex', gap: '12px' }}>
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
                PRO (Support)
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
                CON (Oppose)
              </button>
            </div>
          </div>
 
          <Button type="submit" disabled={loading} style={{ width: '100%' }}>
            {loading ? 'Thinking...' : 'Generate Argument'}
          </Button>
        </form>
 
        {argument && (
          <div style={{ padding: '16px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--glass-border)', borderRadius: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--color-accent)', marginBottom: '8px', fontSize: '0.85rem', fontWeight: 700 }}>
              <Sparkles size={14} />
              AI GENERATED OUTPUT
            </div>
            <p style={{ fontSize: '0.95rem', color: 'var(--text-primary)', lineHeight: 1.5 }}>{argument}</p>
          </div>
        )}
      </div>
 
      {/* Argument evaluator */}
      <div className="glass-card" style={{ padding: '30px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', color: 'var(--color-accent)' }}>
          <Sparkles size={24} />
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'white' }}>AI Argument Evaluator</h2>
        </div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '24px' }}>
          Compare two conflicting arguments. The AI moderator will judge based on logic, evidence, and clarity.
        </p>
 
        <form onSubmit={handleEvaluate}>
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Argument A (e.g. Pro)</label>
            <textarea
              placeholder="Enter first argument..."
              value={argA}
              onChange={e => setArgA(e.target.value)}
              style={{
                width: '100%', padding: '12px 16px', background: 'rgba(7, 11, 8, 0.6)',
                border: '1px solid var(--glass-border)', borderRadius: '8px',
                color: 'white', fontSize: '0.9rem', fontFamily: 'inherit', resize: 'none', height: '80px', outline: 'none',
                transition: 'all 0.25s ease'
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = 'var(--color-success)';
                e.currentTarget.style.boxShadow = '0 0 15px rgba(16, 185, 129, 0.15)';
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = 'var(--glass-border)';
                e.currentTarget.style.boxShadow = 'none';
              }}
              required
            />
          </div>
 
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Argument B (e.g. Con)</label>
            <textarea
              placeholder="Enter second argument..."
              value={argB}
              onChange={e => setArgB(e.target.value)}
              style={{
                width: '100%', padding: '12px 16px', background: 'rgba(7, 11, 8, 0.6)',
                border: '1px solid var(--glass-border)', borderRadius: '8px',
                color: 'white', fontSize: '0.9rem', fontFamily: 'inherit', resize: 'none', height: '80px', outline: 'none',
                transition: 'all 0.25s ease'
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = 'var(--color-danger)';
                e.currentTarget.style.boxShadow = '0 0 15px rgba(248, 113, 113, 0.15)';
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = 'var(--glass-border)';
                e.currentTarget.style.boxShadow = 'none';
              }}
              required
            />
          </div>
 
          <Button type="submit" disabled={evalLoading} style={{ width: '100%', marginBottom: '24px' }}>
            {evalLoading ? 'Evaluating...' : 'Evaluate Arguments'}
          </Button>
        </form>
 
        {evaluation && (evaluation.error || typeof evaluation === 'string') ? (
          <div style={{ padding: '16px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--glass-border)', borderRadius: '8px' }}>
            <h4 style={{ color: 'var(--color-warning)', marginBottom: '8px', fontSize: '0.85rem', fontWeight: 700 }}>EVALUATION REPORT</h4>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-primary)', lineHeight: 1.5, whiteSpace: 'pre-line' }}>
              {evaluation.error ? evaluation.message : evaluation}
            </p>
          </div>
        ) : (
          evaluation && (
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '20px',
              marginTop: '12px',
              animation: 'fadeIn 0.3s ease-out'
            }}>
              {/* Winner banner */}
              <div style={{
                padding: '16px',
                borderRadius: '8px',
                textAlign: 'center',
                fontWeight: 800,
                fontSize: '1.1rem',
                letterSpacing: '0.5px',
                textTransform: 'uppercase',
                backgroundColor: 
                  evaluation.winner === 'pro' 
                    ? 'rgba(16, 185, 129, 0.15)' 
                    : evaluation.winner === 'con' 
                      ? 'rgba(248, 113, 113, 0.15)' 
                      : 'rgba(251, 191, 36, 0.15)',
                border: 
                  evaluation.winner === 'pro' 
                    ? '1px solid rgba(16, 185, 129, 0.3)' 
                    : evaluation.winner === 'con' 
                      ? '1px solid rgba(248, 113, 113, 0.3)' 
                      : '1px solid rgba(251, 191, 36, 0.3)',
                color: 
                  evaluation.winner === 'pro' 
                    ? 'var(--color-success)' 
                    : evaluation.winner === 'con' 
                      ? 'var(--color-danger)' 
                      : 'var(--color-warning)',
                boxShadow: 'var(--shadow-sm)'
              }}>
                {evaluation.winner === 'pro' && '🏆 Pro Side Wins!'}
                {evaluation.winner === 'con' && '🏆 Con Side Wins!'}
                {evaluation.winner === 'tie' && '🤝 It\'s a Tie!'}
              </div>

              {/* Total score comparison */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 10px' }}>
                <div style={{ textAlign: 'center' }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600 }}>PRO TOTAL</span>
                  <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--color-success)' }}>
                    {evaluation.pro_scores?.total}<span style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>/40</span>
                  </div>
                </div>
                <div style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-muted)' }}>VS</div>
                <div style={{ textAlign: 'center' }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600 }}>CON TOTAL</span>
                  <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--color-danger)' }}>
                    {evaluation.con_scores?.total}<span style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>/40</span>
                  </div>
                </div>
              </div>

              {/* Visual Charts section */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: '20px',
                background: 'rgba(255,255,255,0.01)',
                border: '1px solid var(--glass-border)',
                borderRadius: '10px',
                padding: '16px',
                alignItems: 'center'
              }}>
                <div style={{ display: 'flex', justifyContent: 'center' }}>
                  <DonutChart
                    size={140}
                    strokeWidth={10}
                    title={`${Math.round((evaluation.pro_scores?.total / ((evaluation.pro_scores?.total + evaluation.con_scores?.total) || 1)) * 100)}%`}
                    valueSub="Pro Share"
                    segments={[
                      { label: 'Pro', value: evaluation.pro_scores?.total || 0, color: 'var(--color-success)' },
                      { label: 'Con', value: evaluation.con_scores?.total || 0, color: 'var(--color-danger)' }
                    ]}
                  />
                </div>
                <div style={{ display: 'flex', justifyContent: 'center' }}>
                  <RadarChart
                    size={170}
                    categories={['logic', 'evidence', 'clarity', 'persuasion']}
                    series={[
                      {
                        key: 'pro',
                        label: 'Pro',
                        color: 'var(--color-success)',
                        values: [
                          evaluation.pro_scores?.logic || 0,
                          evaluation.pro_scores?.evidence || 0,
                          evaluation.pro_scores?.clarity || 0,
                          evaluation.pro_scores?.persuasiveness || 0
                        ]
                      },
                      {
                        key: 'con',
                        label: 'Con',
                        color: 'var(--color-danger)',
                        values: [
                          evaluation.con_scores?.logic || 0,
                          evaluation.con_scores?.evidence || 0,
                          evaluation.con_scores?.clarity || 0,
                          evaluation.con_scores?.persuasiveness || 0
                        ]
                      }
                    ]}
                  />
                </div>
              </div>

              {/* Category breakdown */}

              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', background: 'rgba(255,255,255,0.01)', border: '1px solid var(--glass-border)', borderRadius: '10px', padding: '16px' }}>
                <h4 style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--text-secondary)', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '6px', marginBottom: '4px' }}>
                  CRITERIA SCORECARD
                </h4>
                
                {['logic', 'evidence', 'clarity', 'persuasiveness'].map(cat => {
                  const proVal = evaluation.pro_scores?.[cat] || 0;
                  const conVal = evaluation.con_scores?.[cat] || 0;
                  return (
                    <div key={cat} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 600, textTransform: 'capitalize' }}>
                        <span style={{ color: 'var(--color-success)' }}>{proVal}/10</span>
                        <span style={{ color: 'var(--text-primary)', letterSpacing: '0.5px' }}>{cat}</span>
                        <span style={{ color: 'var(--color-danger)' }}>{conVal}/10</span>
                      </div>
                      {/* Double progress bar */}
                      <div style={{ display: 'flex', gap: '4px', height: '6px', backgroundColor: 'rgba(255,255,255,0.04)', borderRadius: '3px', overflow: 'hidden' }}>
                        {/* Pro bar (left side, right aligned) */}
                        <div style={{ flex: 1, display: 'flex', justifyContent: 'flex-end' }}>
                          <div style={{ 
                            width: `${proVal * 10}%`, 
                            height: '100%', 
                            backgroundColor: 'var(--color-success)', 
                            borderRadius: '3px 0 0 3px',
                            transition: 'width 0.8s cubic-bezier(0.4, 0, 0.2, 1)' 
                          }} />
                        </div>
                        {/* Divider */}
                        <div style={{ width: '2px', backgroundColor: 'rgba(255,255,255,0.1)' }} />
                        {/* Con bar (right side, left aligned) */}
                        <div style={{ flex: 1 }}>
                          <div style={{ 
                            width: `${conVal * 10}%`, 
                            height: '100%', 
                            backgroundColor: 'var(--color-danger)', 
                            borderRadius: '0 3px 3px 0',
                            transition: 'width 0.8s cubic-bezier(0.4, 0, 0.2, 1)'
                          }} />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Verdict details */}
              <div style={{ padding: '16px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--glass-border)', borderRadius: '8px' }}>
                <h4 style={{ color: 'var(--color-warning)', marginBottom: '8px', fontSize: '0.85rem', fontWeight: 700, letterSpacing: '0.5px' }}>JUDGE'S DETAILED REASONING</h4>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{evaluation.reasoning}</p>
              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
}

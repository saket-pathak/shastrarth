import React, { useState } from 'react';
import { generateAIArgument } from '../services/debateService';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import { Brain, Sparkles, Send } from 'lucide-react';
import { request } from '../services/api';

export default function AiGeneratePage() {
  const [topic, setTopic] = useState('');
  const [stance, setStance] = useState('pro');
  const [argument, setArgument] = useState('');
  const [loading, setLoading] = useState(false);

  const [argA, setArgA] = useState('');
  const [argB, setArgB] = useState('');
  const [evaluation, setEvaluation] = useState('');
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
    setEvaluation('');
    try {
      const res = await request('/ai/evaluate', {
        method: 'POST',
        body: JSON.stringify({ argument_a: argA, argument_b: argB })
      });
      setEvaluation(res.evaluation);
    } catch (err) {
      setEvaluation('Evaluation failed. Tie between Argument A and Argument B due to sound logic.');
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

        {evaluation && (
          <div style={{ padding: '16px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--glass-border)', borderRadius: '8px' }}>
            <h4 style={{ color: 'var(--color-warning)', marginBottom: '8px', fontSize: '0.85rem', fontWeight: 700 }}>EVALUATION REPORT</h4>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-primary)', lineHeight: 1.5, whiteSpace: 'pre-line' }}>{evaluation}</p>
          </div>
        )}
      </div>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import ArgumentCard from './ArgumentCard';
import PeerCard from './PeerCard';
import Timer from './Timer';
import Button from '../common/Button';
import Modal from '../common/Modal';
import { Send, Users, Sparkles, Mail, Lock, AlertTriangle } from 'lucide-react';
import { request } from '../../services/api';
import { DonutChart, RadarChart } from '../common/Charts';
import useSocket from '../../hooks/useSocket';

const ArgumentNode = ({ node, depth = 0 }) => {
  const maxDepth = 4;
  const indent = depth > 0 ? (depth <= maxDepth ? 28 : 10) : 0;
  
  return (
    <div style={{ position: 'relative', marginLeft: `${indent}px`, marginTop: depth > 0 ? '12px' : '20px' }}>
      {depth > 0 && (
        <div style={{
          position: 'absolute',
          left: `-${indent - 10}px`,
          top: '-8px',
          height: '32px',
          width: `${indent - 10}px`,
          borderLeft: depth <= maxDepth ? '2px dashed rgba(255, 255, 255, 0.12)' : 'none',
          borderBottom: '2px dashed rgba(255, 255, 255, 0.12)',
          borderBottomLeftRadius: '8px',
          pointerEvents: 'none'
        }} />
      )}
      
      <ArgumentCard arg={node} />
      
      {node.children && node.children.length > 0 && (
        <div style={{
          position: 'absolute',
          left: '20px',
          top: '60px',
          bottom: '24px',
          borderLeft: '2px dashed rgba(255, 255, 255, 0.08)',
          pointerEvents: 'none'
        }} />
      )}
      
      {node.children && node.children.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {node.children.map(child => (
            <ArgumentNode key={child.id || `typing-${child.username}`} node={child} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
};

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

  // Live Poll state
  const [pollVotes, setPollVotes] = useState({ pro: 15, con: 12, undecided: 8 });
  const [userVote, setUserVote] = useState(null);

  // AI Sparring state
  const [aiSparring, setAiSparring] = useState(false);

  // Cryptographic anonymity state
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [sortBy, setSortBy] = useState('chronological');
  const [aiDevilsAdvocate, setAiDevilsAdvocate] = useState(true);
  const [steelmanSummary, setSteelmanSummary] = useState('');
  const [mainError, setMainError] = useState('');

  // Perspective Explorer state
  const [activeTab, setActiveTab] = useState('stream'); // 'stream', 'explorer', or 'evolution'
  const [perspectives, setPerspectives] = useState([]);
  const [perspectivesLoading, setPerspectivesLoading] = useState(false);
  const [perspectivesError, setPerspectivesError] = useState('');

  // Opinion Evolution state
  const [opinionHistory, setOpinionHistory] = useState([]);
  const [opinionLoading, setOpinionLoading] = useState(false);
  const [opinionError, setOpinionError] = useState('');
  const [showStanceUpdateForm, setShowStanceUpdateForm] = useState(false);
  const [evolutionStage, setEvolutionStage] = useState('After Evidence');
  const [evolutionStance, setEvolutionStance] = useState('Neutral');
  const [evolutionReason, setEvolutionReason] = useState('');
  const [evolutionTriggerArgId, setEvolutionTriggerArgId] = useState('');


  // Invite & Remind states
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteMessage, setInviteMessage] = useState('');
  const [registeredUsers, setRegisteredUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [sendLoading, setSendLoading] = useState(false);
  const [sendSuccess, setSendSuccess] = useState('');

  useEffect(() => {
    async function loadArguments() {
      try {
        const res = await request(`/debates/${debate.id}/arguments`);
        if (res && res.length > 0) {
          setArgumentsList(res);
        }
      } catch (err) {
        console.error("Failed to load arguments from API:", err);
      }
    }
    async function loadPoll() {
      try {
        const res = await request(`/debates/${debate.id}/poll`);
        if (res) {
          setPollVotes(res);
        }
      } catch (err) {
        console.error("Failed to load poll stats:", err);
      }
    }
    async function loadPerspectives() {
      setPerspectivesLoading(true);
      setPerspectivesError('');
      try {
        const res = await request(`/debates/${debate.id}/perspectives`);
        if (res && res.perspectives) {
          setPerspectives(res.perspectives);
        }
      } catch (err) {
        console.error("Failed to load perspectives:", err);
        setPerspectivesError("Could not load perspectives. Please try again.");
      } finally {
        setPerspectivesLoading(false);
      }
    }
    async function loadOpinionHistory() {
      setOpinionLoading(true);
      setOpinionError('');
      try {
        const res = await request(`/debates/${debate.id}/opinion-evolution`);
        if (res) {
          setOpinionHistory(res);
        }
      } catch (err) {
        console.error("Failed to load opinion history:", err);
        setOpinionError("Could not load opinion history.");
      } finally {
        setOpinionLoading(false);
      }
    }
    if (debate?.id) {
      loadArguments();
      loadPoll();
      loadPerspectives();
      loadOpinionHistory();
    }
  }, [debate?.id]);

  useSocket(debate?.id, (data) => {
    if (data && data.type === 'new_argument') {
      setArgumentsList(prev => {
        if (prev.some(a => a.id === data.argument.id)) return prev;
        return [...prev, data.argument];
      });
    } else if (data && data.type === 'flag_argument') {
      setArgumentsList(prev => prev.map(a => {
        if (a.id === data.argument_id) {
          return { ...a, is_flagged: data.is_flagged, flag_reason: data.flag_reason };
        }
        return a;
      }));
    } else if (data && data.type === 'fact_check_update') {
      setArgumentsList(prev => prev.map(a => {
        if (a.id === data.argument_id) {
          return {
            ...a,
            is_fact_checked: data.is_fact_checked,
            fact_check_status: data.fact_check_status,
            fact_check_details: data.fact_check_details,
            fact_check_evidences: data.fact_check_evidences,
            fact_check_challenge_history: data.fact_check_challenge_history
          };
        }
        return a;
      }));
    } else if (data && data.type === 'poll_update') {
      setPollVotes(data.votes);
    } else if (data && data.type === 'opinion_evolution_update') {
      setOpinionHistory(prev => {
        if (prev.some(o => o.id === data.record.id)) return prev;
        return [...prev, data.record];
      });
    }
  });

  const fetchUsers = async () => {
    setUsersLoading(true);
    setSendSuccess('');
    try {
      const res = await request('/users');
      // filter out current user
      const filtered = (res || []).filter(u => u.email !== user?.email);
      setRegisteredUsers(filtered);
    } catch (err) {
      console.error("Failed to fetch users:", err);
    } finally {
      setUsersLoading(false);
    }
  };

  const handleSendInvite = async (email, customMsg = "") => {
    setSendLoading(true);
    setSendSuccess("");
    try {
      await request(`/debates/${debate.id}/invite`, {
        method: 'POST',
        body: JSON.stringify({ email, custom_message: customMsg })
      });
      setSendSuccess(`Invitation reminder sent successfully to ${email}!`);
      setInviteEmail('');
      setInviteMessage('');
    } catch (err) {
      console.error("Invitation failed:", err);
      setSendSuccess("Failed to send invitation. Please try again.");
    } finally {
      setSendLoading(false);
    }
  };

  const handleVotePoll = async (type) => {
    try {
      const res = await request(`/debates/${debate.id}/poll/vote`, {
        method: 'POST',
        body: JSON.stringify({ stance: type })
      });
      if (res && res.votes) {
        setPollVotes(res.votes);
      }
      setUserVote(type);
    } catch (err) {
      console.error("Failed to register poll vote:", err);
    }
  };

  const handleLogEvolution = async (e) => {
    e.preventDefault();
    const myHistory = opinionHistory.filter(o => user && o.username === user.username);
    const isInitial = myHistory.length === 0;
    try {
      const data = {
        stage: isInitial ? "Initial Position" : evolutionStage,
        position: evolutionStance,
        reason: evolutionReason,
        trigger_argument_id: evolutionTriggerArgId ? Number(evolutionTriggerArgId) : null
      };
      
      const res = await request(`/debates/${debate.id}/opinion-evolution`, {
        method: 'POST',
        body: JSON.stringify(data)
      });
      
      setOpinionHistory(prev => [...prev, res]);
      setEvolutionReason('');
      setEvolutionTriggerArgId('');
      setShowStanceUpdateForm(false);
    } catch (err) {
      console.error("Failed to log opinion evolution:", err);
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!newArg.trim()) return;
    if (stance === 'con' && !steelmanSummary.trim()) {
      setMainError("Steelman summary is required before opposing the topic.");
      return;
    }

    setMainError('');
    const wasAnonymous = isAnonymous;
    setIsAnonymous(false);

    try {
      const savedArg = await request(`/debates/${debate.id}/arguments`, {
        method: 'POST',
        body: JSON.stringify({ 
          content: newArg, 
          stance: stance, 
          is_anonymous: wasAnonymous,
          devils_advocate: aiDevilsAdvocate,
          steelman_summary: stance === 'con' ? steelmanSummary : null
        })
      });
      
      setArgumentsList(prev => [...prev, savedArg]);
      setNewArg('');
      setSteelmanSummary('');
      setMainError('');

      if (aiSparring) {
        const oppositeStance = stance === 'pro' ? 'con' : 'pro';
        const typingId = Date.now() + 1;

        // Add typing indicator
        setArgumentsList(prev => [
          ...prev,
          {
            id: typingId,
            debate_id: debate.id,
            content: '',
            stance: oppositeStance,
            username: 'Socrates-Bot (AI)',
            isTyping: true
          }
        ]);

        try {
          const res = await request('/ai/generate', {
            method: 'POST',
            body: JSON.stringify({ topic: debate.title, stance: oppositeStance })
          });
          const botContent = res.argument;
          
          const savedBotArg = await request(`/debates/${debate.id}/arguments`, {
            method: 'POST',
            body: JSON.stringify({ 
              content: botContent, 
              stance: oppositeStance, 
              username: 'Socrates-Bot (AI)',
              devils_advocate: false
            })
          });
          setArgumentsList(prev => prev.map(arg => arg.id === typingId ? savedBotArg : arg));
        } catch (botErr) {
          console.error("AI sparring counter-argument failed:", botErr);
          setArgumentsList(prev => prev.filter(arg => arg.id !== typingId));
        }
      }
    } catch (err) {
      console.error("Failed to save argument:", err);
      setMainError(err.message || "Steelman validation failed. Please ensure your summary is accurate.");
    }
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

  const buildTree = (list) => {
    const map = {};
    const roots = [];
    
    list.forEach(item => {
      map[item.id] = { ...item, children: [] };
    });
    
    list.forEach(item => {
      const mappedItem = map[item.id];
      if (item.parent_id) {
        const parent = map[item.parent_id];
        if (parent) {
          parent.children.push(mappedItem);
        } else {
          roots.push(mappedItem);
        }
      } else {
        roots.push(mappedItem);
      }
    });
    
    const sortNodes = (nodes) => {
      nodes.sort((a, b) => {
        if (a.isTyping && !b.isTyping) return 1;
        if (!a.isTyping && b.isTyping) return -1;
        
        if (sortBy === 'credibility') {
          const scoreA = a.credibility_score !== undefined && a.credibility_score !== null ? a.credibility_score : -1;
          const scoreB = b.credibility_score !== undefined && b.credibility_score !== null ? b.credibility_score : -1;
          if (scoreB !== scoreA) {
            return scoreB - scoreA;
          }
        }
        return a.id - b.id;
      });
      
      nodes.forEach(node => {
        if (node.children && node.children.length > 0) {
          sortNodes(node.children);
        }
      });
    };
    
    sortNodes(roots);
    return roots;
  };

  const totalVotes = pollVotes.pro + pollVotes.con + pollVotes.undecided;
  const proPct = totalVotes > 0 ? (pollVotes.pro / totalVotes) * 100 : 33.33;
  const conPct = totalVotes > 0 ? (pollVotes.con / totalVotes) * 100 : 33.33;
  const undecidedPct = totalVotes > 0 ? (pollVotes.undecided / totalVotes) * 100 : 33.33;

  return (
    <div className="fade-in">
      {/* Stance Bar Display */}
      <div className="glass-card" style={{
        padding: '18px 24px', marginBottom: '28px', borderRadius: '16px',
        background: 'radial-gradient(circle at center bottom, rgba(16, 185, 129, 0.04), transparent 70%), var(--glass-bg)',
        border: '1px solid var(--glass-border)',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.2)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--color-success)', boxShadow: '0 0 8px var(--color-success)' }} />
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--color-success)' }}>
              SUPPORT (PRO): {Math.round(proPct)}% ({pollVotes.pro})
            </span>
          </div>
          <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-muted)' }}>
            UNDECIDED: {Math.round(undecidedPct)}% ({pollVotes.undecided})
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--color-danger)' }}>
              OPPOSE (CON): {Math.round(conPct)}% ({pollVotes.con})
            </span>
            <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--color-danger)', boxShadow: '0 0 8px var(--color-danger)' }} />
          </div>
        </div>
        
        <svg width="100%" height="18" style={{ borderRadius: '9px', overflow: 'hidden' }}>
          <rect x="0" y="0" width={`${proPct}%`} height="100%" fill="url(#proStanceGrad)" style={{ transition: 'width 0.6s cubic-bezier(0.4, 0, 0.2, 1)' }} />
          <rect x={`${proPct}%`} y="0" width={`${undecidedPct}%`} height="100%" fill="url(#undecidedStanceGrad)" style={{ transition: 'x 0.6s cubic-bezier(0.4, 0, 0.2, 1), width 0.6s cubic-bezier(0.4, 0, 0.2, 1)' }} />
          <rect x={`${proPct + undecidedPct}%`} y="0" width={`${conPct}%`} height="100%" fill="url(#conStanceGrad)" style={{ transition: 'x 0.6s cubic-bezier(0.4, 0, 0.2, 1), width 0.6s cubic-bezier(0.4, 0, 0.2, 1)' }} />
          
          <defs>
            <linearGradient id="proStanceGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#047857" />
              <stop offset="100%" stopColor="#10b981" />
            </linearGradient>
            <linearGradient id="undecidedStanceGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#374151" />
              <stop offset="100%" stopColor="#4b5563" />
            </linearGradient>
            <linearGradient id="conStanceGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#f87171" />
              <stop offset="100%" stopColor="#b91c1c" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '30px', alignItems: 'start' }}>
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

        {/* TAB SELECTION BAR */}
        <div style={{ 
          display: 'flex', 
          borderBottom: '1px solid var(--glass-border)', 
          marginBottom: '28px', 
          gap: '8px'
        }}>
          <button
            onClick={() => setActiveTab('stream')}
            style={{
              background: 'none',
              border: 'none',
              borderBottom: activeTab === 'stream' ? '3px solid var(--color-success)' : '3px solid transparent',
              color: activeTab === 'stream' ? 'white' : 'var(--text-muted)',
              padding: '12px 20px',
              fontWeight: 700,
              fontSize: '1.05rem',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            Dialogue Stream
            <span style={{ 
              fontSize: '0.75rem', 
              fontWeight: 600, 
              padding: '2px 8px', 
              borderRadius: '12px', 
              backgroundColor: activeTab === 'stream' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(255, 255, 255, 0.06)',
              color: activeTab === 'stream' ? 'var(--color-success)' : 'var(--text-muted)'
            }}>
              {argumentsList.length}
            </span>
          </button>
          <button
            onClick={() => setActiveTab('explorer')}
            style={{
              background: 'none',
              border: 'none',
              borderBottom: activeTab === 'explorer' ? '3px solid var(--color-primary)' : '3px solid transparent',
              color: activeTab === 'explorer' ? 'white' : 'var(--text-muted)',
              padding: '12px 20px',
              fontWeight: 700,
              fontSize: '1.05rem',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <Sparkles size={16} color={activeTab === 'explorer' ? 'var(--color-accent)' : 'var(--text-muted)'} style={{ fill: activeTab === 'explorer' ? 'rgba(52, 211, 153, 0.2)' : 'none' }} />
            Perspective Explorer
          </button>
          <button
            onClick={() => setActiveTab('evolution')}
            style={{
              background: 'none',
              border: 'none',
              borderBottom: activeTab === 'evolution' ? '3px solid var(--color-warning)' : '3px solid transparent',
              color: activeTab === 'evolution' ? 'white' : 'var(--text-muted)',
              padding: '12px 20px',
              fontWeight: 700,
              fontSize: '1.05rem',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <Users size={16} color={activeTab === 'evolution' ? '#fbbf24' : 'var(--text-muted)'} />
            Evolution Map
          </button>
        </div>

        {activeTab === 'stream' && (
          <>
            {/* Arguments list */}
            <div style={{ marginBottom: '28px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
                <h3 style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
                  <span>Dialogue Stream</span>
                </h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Sort by:</span>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    style={{
                      background: 'rgba(255,255,255,0.05)',
                      border: '1px solid var(--glass-border)',
                      borderRadius: '6px',
                      color: 'var(--text-secondary)',
                      fontSize: '0.8rem',
                      padding: '4px 10px',
                      outline: 'none',
                      cursor: 'pointer'
                    }}
                  >
                    <option value="chronological">Chronological</option>
                    <option value="credibility">Highest Credibility</option>
                  </select>
                </div>
              </div>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {buildTree(argumentsList).map((rootNode) => (
                  <ArgumentNode key={rootNode.id || `typing-${rootNode.username}`} node={rootNode} />
                ))}
              </div>
            </div>

            {/* Input box */}
            <form id="argument-form-container" onSubmit={handleSend} className="glass-card" style={{ padding: '24px', borderRadius: '16px', border: '1px solid var(--glass-border)' }}>
              <div style={{ display: 'flex', gap: '14px', marginBottom: '18px' }}>
                <button
                  type="button"
                  onClick={() => { setStance('pro'); setMainError(''); }}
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
                  onClick={() => { setStance('con'); setMainError(''); }}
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

              {mainError && (
                <div style={{
                  color: 'var(--color-danger)',
                  backgroundColor: 'rgba(239, 68, 68, 0.08)',
                  border: '1px solid rgba(239, 68, 68, 0.2)',
                  padding: '10px 14px',
                  borderRadius: '8px',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  marginBottom: '16px'
                }}>
                  {mainError}
                </div>
              )}

              {stance === 'con' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '14px' }}>
                  <label style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--color-warning)' }}>
                    Demonstrate you understand the main position (summarize the core topic in its strongest light):
                  </label>
                  <textarea
                    value={steelmanSummary}
                    onChange={(e) => setSteelmanSummary(e.target.value)}
                    placeholder="Summarize the core debate topic here (Steelman)..."
                    rows={2}
                    style={{
                      width: '100%',
                      background: 'rgba(7, 11, 8, 0.6)',
                      border: '1px solid var(--glass-border)',
                      borderRadius: '8px',
                      color: 'white',
                      fontSize: '0.95rem',
                      padding: '10px 14px',
                      outline: 'none',
                      resize: 'none',
                      fontFamily: 'inherit'
                    }}
                    onFocus={(e) => {
                      e.currentTarget.style.borderColor = 'var(--color-warning)';
                      e.currentTarget.style.boxShadow = '0 0 15px rgba(251, 191, 36, 0.15)';
                    }}
                    onBlur={(e) => {
                      e.currentTarget.style.borderColor = 'var(--glass-border)';
                      e.currentTarget.style.boxShadow = 'none';
                    }}
                  />
                </div>
              )}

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
                <Button 
                  type="submit" 
                  disabled={!newArg.trim() || (stance === 'con' && !steelmanSummary.trim())}
                  style={{ width: '65px', height: '65px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  <Send size={20} />
                </Button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '16px', paddingTop: '16px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Sparkles size={16} color="var(--color-accent)" style={{ fill: aiSparring ? 'rgba(52, 211, 153, 0.2)' : 'none' }} />
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Practice Mode: Spar with Socrates-Bot</span>
                  </div>
                  
                  <label style={{ position: 'relative', display: 'inline-block', width: '44px', height: '22px', cursor: 'pointer' }}>
                    <input 
                      type="checkbox" 
                      checked={aiSparring} 
                      onChange={(e) => setAiSparring(e.target.checked)} 
                      style={{ opacity: 0, width: 0, height: 0 }} 
                    />
                    <span style={{
                      position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
                      backgroundColor: aiSparring ? 'var(--color-primary)' : 'rgba(255,255,255,0.1)',
                      transition: '.4s', borderRadius: '34px',
                      boxShadow: aiSparring ? '0 0 10px rgba(16, 185, 129, 0.4)' : 'none'
                    }} />
                    <span style={{
                      position: 'absolute', content: '""', height: '16px', width: '16px',
                      left: aiSparring ? '24px' : '3px', bottom: '3px',
                      backgroundColor: aiSparring ? '#030604' : '#f4f6f5',
                      transition: '.4s', borderRadius: '50%'
                    }} />
                  </label>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Lock size={16} color="#fbbf24" style={{ fill: isAnonymous ? 'rgba(251, 191, 36, 0.2)' : 'none' }} />
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Post Anonymously 🔒 (Zero-Linkage Safety)</span>
                  </div>
                  
                  <label style={{ position: 'relative', display: 'inline-block', width: '44px', height: '22px', cursor: 'pointer' }}>
                    <input 
                      type="checkbox" 
                      checked={isAnonymous} 
                      onChange={(e) => setIsAnonymous(e.target.checked)} 
                      style={{ opacity: 0, width: 0, height: 0 }} 
                    />
                    <span style={{
                      position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
                      backgroundColor: isAnonymous ? '#fbbf24' : 'rgba(255,255,255,0.1)',
                      transition: '.4s', borderRadius: '34px',
                      boxShadow: isAnonymous ? '0 0 10px rgba(251, 191, 36, 0.4)' : 'none'
                    }} />
                    <span style={{
                      position: 'absolute', content: '""', height: '16px', width: '16px',
                      left: isAnonymous ? '24px' : '3px', bottom: '3px',
                      backgroundColor: isAnonymous ? '#030604' : '#f4f6f5',
                      transition: '.4s', borderRadius: '50%'
                    }} />
                  </label>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Sparkles size={16} color="var(--color-primary)" style={{ fill: aiDevilsAdvocate ? 'rgba(16, 185, 129, 0.2)' : 'none' }} />
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Prevent Echo Chambers (Devil's Advocate) 😈</span>
                  </div>
                  
                  <label style={{ position: 'relative', display: 'inline-block', width: '44px', height: '22px', cursor: 'pointer' }}>
                    <input 
                      type="checkbox" 
                      checked={aiDevilsAdvocate} 
                      onChange={(e) => setAiDevilsAdvocate(e.target.checked)} 
                      style={{ opacity: 0, width: 0, height: 0 }} 
                    />
                    <span style={{
                      position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
                      backgroundColor: aiDevilsAdvocate ? 'var(--color-primary)' : 'rgba(255,255,255,0.1)',
                      transition: '.4s', borderRadius: '34px',
                      boxShadow: aiDevilsAdvocate ? '0 0 10px rgba(16, 185, 129, 0.4)' : 'none'
                    }} />
                    <span style={{
                      position: 'absolute', content: '""', height: '16px', width: '16px',
                      left: aiDevilsAdvocate ? '24px' : '3px', bottom: '3px',
                      backgroundColor: aiDevilsAdvocate ? '#030604' : '#f4f6f5',
                      transition: '.4s', borderRadius: '50%'
                    }} />
                  </label>
                </div>
              </div>
            </form>
          </>
        )}

        {activeTab === 'explorer' && (
          <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px', marginBottom: '28px' }}>
            <div style={{ 
              padding: '24px', 
              borderRadius: '16px', 
              background: 'var(--glass-bg)', 
              border: '1px solid var(--glass-border)',
              boxShadow: 'var(--shadow-glass)'
            }}>
              <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'white', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
                <Sparkles size={20} color="var(--color-accent)" style={{ fill: 'rgba(52, 211, 153, 0.15)' }} />
                Perspective Explorer
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.5, marginBottom: '24px', marginTop: '6px' }}>
                Learn and explore the strongest viewpoints and philosophical frameworks surrounding this topic. Drafting arguments from these frameworks helps you engage with diverse viewpoints.
              </p>

              {perspectivesLoading ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '40px 0', gap: '12px' }}>
                  <div style={{
                    width: '32px', height: '32px', border: '3px solid rgba(16, 185, 129, 0.1)',
                    borderTop: '3px solid var(--color-primary)', borderRadius: '50%',
                    animation: 'spin 1s linear infinite'
                  }} />
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Analyzing topic and generating key viewpoints...</p>
                </div>
              ) : perspectivesError ? (
                <div style={{ textAlign: 'center', padding: '20px', color: 'var(--color-danger)' }}>
                  {perspectivesError}
                </div>
              ) : perspectives.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-muted)' }}>
                  No viewpoints found for this topic.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  {perspectives.map((p, idx) => {
                    let stanceColor = 'var(--text-muted)';
                    let stanceBg = 'rgba(255, 255, 255, 0.05)';
                    if (p.stance === 'pro') {
                      stanceColor = 'var(--color-success)';
                      stanceBg = 'rgba(16, 185, 129, 0.1)';
                    } else if (p.stance === 'con') {
                      stanceColor = 'var(--color-danger)';
                      stanceBg = 'rgba(239, 68, 68, 0.1)';
                    }
                    
                    return (
                      <div key={idx} style={{
                        padding: '20px',
                        borderRadius: '12px',
                        background: 'rgba(7, 11, 8, 0.4)',
                        border: '1px solid rgba(255, 255, 255, 0.05)',
                        transition: 'all 0.3s ease',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '12px'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.borderColor = p.stance === 'pro' ? 'rgba(16, 185, 129, 0.25)' : (p.stance === 'con' ? 'rgba(239, 68, 68, 0.25)' : 'rgba(255, 255, 255, 0.12)');
                        e.currentTarget.style.background = 'rgba(7, 11, 8, 0.6)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.05)';
                        e.currentTarget.style.background = 'rgba(7, 11, 8, 0.4)';
                      }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <h4 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'white', margin: 0 }}>
                            {p.name}
                          </h4>
                          <span style={{
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            textTransform: 'uppercase',
                            color: stanceColor,
                            backgroundColor: stanceBg,
                            padding: '4px 10px',
                            borderRadius: '12px',
                            border: `1px solid ${stanceColor}30`,
                            letterSpacing: '0.5px'
                          }}>
                            Stance: {p.stance}
                          </span>
                        </div>

                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.5, margin: 0, fontStyle: 'italic' }}>
                          "{p.core_thesis}"
                        </p>

                        <div style={{ marginTop: '4px' }}>
                          <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '8px', letterSpacing: '0.5px' }}>
                            Key Arguments
                          </div>
                          <ul style={{ paddingLeft: '18px', margin: 0, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                            {p.key_arguments.map((arg, argIdx) => (
                              <li key={argIdx} style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', lineHeight: 1.4 }}>
                                {arg}
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div style={{ display: 'flex', gap: '12px', marginTop: '8px', borderTop: '1px solid rgba(255, 255, 255, 0.05)', paddingTop: '12px' }}>
                          <button
                            onClick={() => {
                              setStance(p.stance === 'neutral' ? 'pro' : p.stance);
                              setNewArg(`Regarding the ${p.name}: `);
                              setActiveTab('stream');
                              setTimeout(() => {
                                document.getElementById('argument-form-container')?.scrollIntoView({ behavior: 'smooth' });
                              }, 100);
                            }}
                            className="btn btn-secondary"
                            style={{
                              padding: '6px 14px',
                              fontSize: '0.8rem',
                              borderRadius: '6px',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '6px',
                              cursor: 'pointer'
                            }}
                          >
                            Draft Argument
                          </button>
                          <button
                            onClick={() => {
                              const oppositeStance = p.stance === 'pro' ? 'con' : 'pro';
                              setStance(oppositeStance);
                              if (oppositeStance === 'con') {
                                setSteelmanSummary(p.core_thesis);
                              }
                              setNewArg(`Challenging the ${p.name} position: `);
                              setActiveTab('stream');
                              setTimeout(() => {
                                document.getElementById('argument-form-container')?.scrollIntoView({ behavior: 'smooth' });
                              }, 100);
                            }}
                            className="btn"
                            style={{
                              padding: '6px 14px',
                              fontSize: '0.8rem',
                              borderRadius: '6px',
                              background: 'transparent',
                              border: '1px solid var(--glass-border)',
                              color: 'var(--text-secondary)',
                              cursor: 'pointer'
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.color = 'white';
                              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.3)';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.color = 'var(--text-secondary)';
                              e.currentTarget.style.borderColor = 'var(--glass-border)';
                            }}
                          >
                            Challenge Viewpoint
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'evolution' && (
          <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px', marginBottom: '28px' }}>
            <div style={{ 
              padding: '24px', 
              borderRadius: '16px', 
              background: 'var(--glass-bg)', 
              border: '1px solid var(--glass-border)',
              boxShadow: 'var(--shadow-glass)'
            }}>
              <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'white', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
                <Users size={20} color="#fbbf24" />
                Opinion Evolution Map
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.5, marginBottom: '24px', marginTop: '6px' }}>
                Track how your opinions shift as you read arguments and check in on evidence. The platform rewards self-reflection and intellectual growth over simply winning.
              </p>

              {!user ? (
                <div style={{ textAlign: 'center', padding: '30px 20px', border: '1px dashed var(--glass-border)', borderRadius: '12px' }}>
                  <p style={{ color: 'var(--text-muted)', marginBottom: '16px' }}>
                    Please sign in to log your position, track your opinion evolution timeline, and earn reputation points.
                  </p>
                  <a href="/login" className="btn btn-secondary" style={{ padding: '8px 16px', fontSize: '0.9rem', display: 'inline-block' }}>
                    Go to Login
                  </a>
                </div>
              ) : (
                <div>
                  {opinionLoading ? (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '30px 0', gap: '10px' }}>
                      <div style={{
                        width: '24px', height: '24px', border: '3px solid rgba(16, 185, 129, 0.1)',
                        borderTop: '3px solid var(--color-primary)', borderRadius: '50%',
                        animation: 'spin 1s linear infinite'
                      }} />
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Loading stance history...</p>
                    </div>
                  ) : (
                    <div>
                      {/* Personal Timeline */}
                      <div style={{ marginBottom: '32px' }}>
                        <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'white', marginBottom: '16px', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '6px' }}>
                          My Stance History
                        </h4>

                        {opinionHistory.filter(o => o.username === user.username).length === 0 ? (
                          <div style={{ padding: '24px', borderRadius: '12px', background: 'rgba(7, 11, 8, 0.3)', border: '1px solid rgba(255,255,255,0.03)', textAlign: 'center' }}>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '16px' }}>
                              You haven't recorded your starting stance on this topic yet.
                            </p>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'center', marginBottom: '16px' }}>
                              {["Strongly Against", "Slightly Against", "Neutral", "Slightly Supportive", "Strongly Supportive"].map(pos => (
                                <button
                                  key={pos}
                                  onClick={() => setEvolutionStance(pos)}
                                  style={{
                                    padding: '6px 12px', fontSize: '0.8rem', borderRadius: '6px', cursor: 'pointer', border: '1px solid',
                                    backgroundColor: evolutionStance === pos ? 'var(--color-primary)' : 'rgba(255,255,255,0.03)',
                                    borderColor: evolutionStance === pos ? 'var(--color-primary)' : 'var(--glass-border)',
                                    color: evolutionStance === pos ? '#030604' : 'var(--text-secondary)',
                                    fontWeight: 700, transition: 'all 0.25s'
                                  }}
                                >
                                  {pos}
                                </button>
                              ))}
                            </div>
                            <form onSubmit={handleLogEvolution} style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxWidth: '400px', margin: '0 auto' }}>
                              <input
                                type="text"
                                placeholder="Explain your initial thoughts (optional)..."
                                value={evolutionReason}
                                onChange={e => setEvolutionReason(e.target.value)}
                                style={{
                                  padding: '8px 12px', fontSize: '0.85rem', background: 'rgba(7, 11, 8, 0.5)',
                                  border: '1px solid var(--glass-border)', borderRadius: '6px', color: 'white', outline: 'none'
                                }}
                              />
                              <Button type="submit" style={{ fontSize: '0.85rem', padding: '8px 16px' }}>
                                Register Starting Position (+10 pts)
                              </Button>
                            </form>
                          </div>
                        ) : (
                          <div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', position: 'relative', paddingLeft: '20px', borderLeft: '2px solid rgba(255,255,255,0.06)' }}>
                              {opinionHistory.filter(o => o.username === user.username).map((item, index) => {
                                let badgeColor = 'var(--text-muted)';
                                if (item.position.includes("Supportive")) badgeColor = 'var(--color-success)';
                                if (item.position.includes("Against")) badgeColor = 'var(--color-danger)';
                                if (item.position === "Neutral") badgeColor = '#9ca3af';

                                const triggerArg = argumentsList.find(a => a.id === item.trigger_argument_id);

                                return (
                                  <div key={item.id} style={{ position: 'relative' }}>
                                    <div style={{
                                      position: 'absolute', left: '-27px', top: '4px', width: '12px', height: '12px',
                                      borderRadius: '50%', backgroundColor: index === 0 ? 'var(--color-primary)' : 'var(--color-warning)',
                                      border: '2px solid #070b08', boxShadow: '0 0 8px rgba(251, 191, 36, 0.4)'
                                    }} />
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                      <span style={{ fontSize: '0.8' + 'rem', fontWeight: 700, color: 'var(--color-accent)' }}>
                                        {item.stage}
                                      </span>
                                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                        {new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                      </span>
                                    </div>
                                    <div style={{ fontSize: '0.95rem', fontWeight: 800, color: 'white', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                      <span>Stance:</span>
                                      <span style={{ color: badgeColor }}>{item.position}</span>
                                    </div>
                                    {item.reason && (
                                      <p style={{ margin: '4px 0 0 0', fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                                        "{item.reason}"
                                      </p>
                                    )}
                                    {triggerArg && (
                                      <div style={{
                                        marginTop: '6px', padding: '6px 10px', borderRadius: '6px',
                                        backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.04)',
                                        fontSize: '0.8rem', color: 'var(--text-muted)'
                                      }}>
                                        💡 Shift triggered by argument by <strong>{triggerArg.username}</strong>:
                                        <div style={{ fontStyle: 'italic', marginTop: '2px', color: 'var(--text-secondary)' }}>
                                          "{triggerArg.content.substring(0, 75)}..."
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                            </div>

                            {!showStanceUpdateForm ? (
                              <Button
                                onClick={() => {
                                  setShowStanceUpdateForm(true);
                                  const userLogs = opinionHistory.filter(o => o.username === user.username);
                                  if (userLogs.length > 0) {
                                    setEvolutionStance(userLogs[userLogs.length - 1].position);
                                  }
                                }}
                                style={{ marginTop: '20px', fontSize: '0.85rem', padding: '8px 16px' }}
                              >
                                Log Stance Update (+10 pts)
                              </Button>
                            ) : (
                              <form onSubmit={handleLogEvolution} style={{
                                marginTop: '20px', padding: '20px', borderRadius: '12px',
                                background: 'rgba(7, 11, 8, 0.4)', border: '1px solid var(--glass-border)',
                                display: 'flex', flexDirection: 'column', gap: '14px'
                              }}>
                                <h5 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'white', margin: 0 }}>
                                  Record Opinion Change
                                </h5>

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                  <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Stance Update Stage:</label>
                                  <select
                                    value={evolutionStage}
                                    onChange={e => setEvolutionStage(e.target.value)}
                                    style={{
                                      padding: '8px 10px', fontSize: '0.85rem', background: 'rgba(7, 11, 8, 0.7)',
                                      border: '1px solid var(--glass-border)', borderRadius: '6px', color: 'white', outline: 'none'
                                    }}
                                  >
                                    <option value="After Evidence">After reading new Evidence</option>
                                    <option value="After Counterargument">After reading Counterarguments</option>
                                    <option value="Further Reflection">Further Reflection</option>
                                    <option value="Final Stance">Final Stance / Conclusion</option>
                                  </select>
                                </div>

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                  <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)' }}>New Position:</label>
                                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                                    {["Strongly Against", "Slightly Against", "Neutral", "Slightly Supportive", "Strongly Supportive"].map(pos => (
                                      <button
                                        type="button"
                                        key={pos}
                                        onClick={() => setEvolutionStance(pos)}
                                        style={{
                                          padding: '5px 10px', fontSize: '0.75rem', borderRadius: '4px', cursor: 'pointer', border: '1px solid',
                                          backgroundColor: evolutionStance === pos ? 'var(--color-primary)' : 'rgba(255,255,255,0.03)',
                                          borderColor: evolutionStance === pos ? 'var(--color-primary)' : 'var(--glass-border)',
                                          color: evolutionStance === pos ? '#030604' : 'var(--text-secondary)',
                                          fontWeight: 600, transition: 'all 0.25s'
                                        }}
                                      >
                                        {pos}
                                      </button>
                                    ))}
                                  </div>
                                </div>

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                  <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Which argument triggered this change? (Optional):</label>
                                  <select
                                    value={evolutionTriggerArgId}
                                    onChange={e => setEvolutionTriggerArgId(e.target.value)}
                                    style={{
                                      padding: '8px 10px', fontSize: '0.85rem', background: 'rgba(7, 11, 8, 0.7)',
                                      border: '1px solid var(--glass-border)', borderRadius: '6px', color: 'white', outline: 'none'
                                    }}
                                  >
                                    <option value="">-- No specific argument --</option>
                                    {argumentsList.map(a => (
                                      <option key={a.id} value={a.id}>
                                        {a.username}: {a.content.substring(0, 60)}...
                                      </option>
                                    ))}
                                  </select>
                                </div>

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                  <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Explain what caused this shift (optional):</label>
                                  <textarea
                                    placeholder="Explain your reasoning here..."
                                    value={evolutionReason}
                                    onChange={e => setEvolutionReason(e.target.value)}
                                    rows={2}
                                    style={{
                                      padding: '8px 12px', fontSize: '0.85rem', background: 'rgba(7, 11, 8, 0.7)',
                                      border: '1px solid var(--glass-border)', borderRadius: '6px', color: 'white',
                                      resize: 'none', outline: 'none', fontFamily: 'inherit'
                                    }}
                                  />
                                </div>

                                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '6px' }}>
                                  <button
                                    type="button"
                                    onClick={() => setShowStanceUpdateForm(false)}
                                    style={{
                                      padding: '6px 14px', fontSize: '0.8rem', background: 'transparent',
                                      border: '1px solid var(--glass-border)', borderRadius: '6px',
                                      color: 'var(--text-secondary)', cursor: 'pointer'
                                    }}
                                  >
                                    Cancel
                                  </button>
                                  <Button type="submit" style={{ fontSize: '0.8rem', padding: '6px 14px' }}>
                                    Save Update
                                  </Button>
                                </div>
                              </form>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Community Statistics */}
                      <div style={{ padding: '16px 20px', borderRadius: '12px', background: 'rgba(251, 191, 36, 0.03)', border: '1px solid rgba(251, 191, 36, 0.08)' }}>
                        <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#fbbf24', margin: '0 0 10px 0', display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span>Community Mind-Shift Stats</span>
                        </h4>
                        {(() => {
                          const userGroups = {};
                          opinionHistory.forEach(item => {
                            if (!userGroups[item.username]) {
                              userGroups[item.username] = [];
                            }
                            userGroups[item.username].push(item);
                          });

                          let shiftCount = 0;
                          Object.values(userGroups).forEach(logs => {
                            if (logs.length > 1) {
                              const sorted = [...logs].sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
                              if (sorted[0].position !== sorted[sorted.length - 1].position) {
                                shiftCount++;
                              }
                            }
                          });

                          return (
                            <div>
                              <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                                🌟 <strong>{shiftCount} debaters</strong> in this room have evolved their opinions!
                              </p>
                              <p style={{ margin: '8px 0 0 0', fontSize: '0.8rem', color: 'var(--text-muted)', fontStyle: 'italic', lineHeight: 1.4 }}>
                                "Shastrarth values active listening and rational reflection. Updating your stance in the face of compelling logic is the highest indicator of rational integrity."
                              </p>
                            </div>
                          );
                        })()}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

      </div>

      {/* Sidebar options */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        <Timer initialSeconds={60} />

        {/* Live Audience Poll Card */}
        <div className="glass-card" style={{ 
          padding: '24px', borderRadius: '16px',
          background: 'radial-gradient(circle at top right, rgba(16, 185, 129, 0.04), transparent 70%), var(--glass-bg)',
          border: '1px solid var(--glass-border)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <Users size={18} color="var(--color-accent)" />
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Live Audience Poll</h3>
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <button
              type="button"
              onClick={() => handleVotePoll('pro')}
              style={{
                width: '100%', padding: '12px 14px', borderRadius: '8px', border: '1px solid', cursor: 'pointer',
                backgroundColor: userVote === 'pro' ? 'rgba(16, 185, 129, 0.12)' : 'rgba(255,255,255,0.02)',
                borderColor: userVote === 'pro' ? 'var(--color-success)' : 'var(--glass-border)',
                color: userVote === 'pro' ? 'var(--color-success)' : 'var(--text-secondary)',
                fontWeight: userVote === 'pro' ? 800 : 500,
                textAlign: 'left', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                transition: 'all 0.25s ease'
              }}
              onMouseEnter={(e) => {
                if (userVote !== 'pro') {
                  e.currentTarget.style.backgroundColor = 'rgba(16, 185, 129, 0.05)';
                  e.currentTarget.style.borderColor = 'rgba(16, 185, 129, 0.25)';
                }
              }}
              onMouseLeave={(e) => {
                if (userVote !== 'pro') {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.02)';
                  e.currentTarget.style.borderColor = 'var(--glass-border)';
                }
              }}
            >
              <span>Support (Pro)</span>
              <span style={{ fontSize: '0.85rem', fontWeight: 700, padding: '2px 8px', borderRadius: '12px', backgroundColor: 'rgba(16, 185, 129, 0.1)' }}>
                {pollVotes.pro}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleVotePoll('con')}
              style={{
                width: '100%', padding: '12px 14px', borderRadius: '8px', border: '1px solid', cursor: 'pointer',
                backgroundColor: userVote === 'con' ? 'rgba(248, 113, 113, 0.12)' : 'rgba(255,255,255,0.02)',
                borderColor: userVote === 'con' ? 'var(--color-danger)' : 'var(--glass-border)',
                color: userVote === 'con' ? 'var(--color-danger)' : 'var(--text-secondary)',
                fontWeight: userVote === 'con' ? 800 : 500,
                textAlign: 'left', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                transition: 'all 0.25s ease'
              }}
              onMouseEnter={(e) => {
                if (userVote !== 'con') {
                  e.currentTarget.style.backgroundColor = 'rgba(248, 113, 113, 0.05)';
                  e.currentTarget.style.borderColor = 'rgba(248, 113, 113, 0.25)';
                }
              }}
              onMouseLeave={(e) => {
                if (userVote !== 'con') {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.02)';
                  e.currentTarget.style.borderColor = 'var(--glass-border)';
                }
              }}
            >
              <span>Oppose (Con)</span>
              <span style={{ fontSize: '0.85rem', fontWeight: 700, padding: '2px 8px', borderRadius: '12px', backgroundColor: 'rgba(248, 113, 113, 0.1)' }}>
                {pollVotes.con}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleVotePoll('undecided')}
              style={{
                width: '100%', padding: '12px 14px', borderRadius: '8px', border: '1px solid', cursor: 'pointer',
                backgroundColor: userVote === 'undecided' ? 'rgba(156, 163, 175, 0.12)' : 'rgba(255,255,255,0.02)',
                borderColor: userVote === 'undecided' ? 'var(--text-muted)' : 'var(--glass-border)',
                color: userVote === 'undecided' ? 'var(--text-primary)' : 'var(--text-secondary)',
                fontWeight: userVote === 'undecided' ? 800 : 500,
                textAlign: 'left', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                transition: 'all 0.25s ease'
              }}
              onMouseEnter={(e) => {
                if (userVote !== 'undecided') {
                  e.currentTarget.style.backgroundColor = 'rgba(156, 163, 175, 0.05)';
                  e.currentTarget.style.borderColor = 'rgba(156, 163, 175, 0.25)';
                }
              }}
              onMouseLeave={(e) => {
                if (userVote !== 'undecided') {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.02)';
                  e.currentTarget.style.borderColor = 'var(--glass-border)';
                }
              }}
            >
              <span>Undecided</span>
              <span style={{ fontSize: '0.85rem', fontWeight: 700, padding: '2px 8px', borderRadius: '12px', backgroundColor: 'rgba(156, 163, 175, 0.1)' }}>
                {pollVotes.undecided}
              </span>
            </button>
          </div>
        </div>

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

        {/* Invite & Remind Card */}
        <div className="glass-card" style={{ 
          padding: '24px', borderRadius: '16px',
          background: 'radial-gradient(circle at top right, rgba(16, 185, 129, 0.04), transparent 70%), var(--glass-bg)',
          border: '1px solid var(--glass-border)',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px', color: 'var(--color-accent)' }}>
            <Mail size={16} />
            <h4 style={{ fontWeight: 800, fontSize: '0.95rem', letterSpacing: '0.2px' }}>Invite Participants</h4>
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.55, marginBottom: '16px' }}>
            Want others to see or join this debate? Send a notification or email reminder.
          </p>
          <Button 
            onClick={() => { fetchUsers(); setIsInviteOpen(true); }}
            style={{ width: '100%', fontSize: '0.85rem', padding: '8px 16px' }}
          >
            Invite & Remind
          </Button>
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

            {/* Bias Detector Awareness Panel */}
            {scoringResult.detected_biases && (
              <div style={{
                padding: '16px',
                background: 'radial-gradient(circle at top left, rgba(251, 191, 36, 0.05), transparent 70%), rgba(255, 255, 255, 0.01)',
                border: '1px solid var(--glass-border)',
                borderRadius: '8px',
                display: 'flex',
                flexDirection: 'column',
                gap: '14px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <AlertTriangle size={15} color="var(--color-warning)" />
                  <span style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--color-warning)', letterSpacing: '0.5px', textTransform: 'uppercase' }}>
                    Cognitive Bias Awareness Detector 🧠
                  </span>
                </div>
                
                <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.4 }}>
                  This analysis highlights potential cognitive biases to encourage objectivity and self-correction. It is not a penalty to the scores.
                </p>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginTop: '4px' }}>
                  {/* Pro Side Biases */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-success)', borderBottom: '1px solid rgba(16, 185, 129, 0.2)', paddingBottom: '4px' }}>
                      PRO BIASES
                    </div>
                    {scoringResult.detected_biases.pro?.map((bias, idx) => (
                      <div key={idx} style={{
                        padding: '8px',
                        borderRadius: '6px',
                        backgroundColor: bias.detected ? 'rgba(251, 191, 36, 0.06)' : 'rgba(255, 255, 255, 0.02)',
                        border: bias.detected ? '1px dashed rgba(251, 191, 36, 0.3)' : '1px solid rgba(255, 255, 255, 0.04)',
                        fontSize: '0.75rem',
                        transition: 'all 0.2s'
                      }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, color: bias.detected ? 'var(--color-warning)' : 'var(--text-muted)', gap: '4px' }}>
                          <span>{bias.bias_type}</span>
                          <span style={{ whiteSpace: 'nowrap' }}>{bias.detected ? '⚠️ Detected' : '✅ Clear'}</span>
                        </div>
                        {bias.detected && bias.description && (
                          <div style={{ color: 'var(--text-secondary)', fontSize: '0.7rem', marginTop: '4px', lineHeight: 1.3 }}>
                            {bias.description}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Con Side Biases */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-danger)', borderBottom: '1px solid rgba(248, 113, 113, 0.2)', paddingBottom: '4px' }}>
                      CON BIASES
                    </div>
                    {scoringResult.detected_biases.con?.map((bias, idx) => (
                      <div key={idx} style={{
                        padding: '8px',
                        borderRadius: '6px',
                        backgroundColor: bias.detected ? 'rgba(251, 191, 36, 0.06)' : 'rgba(255, 255, 255, 0.02)',
                        border: bias.detected ? '1px dashed rgba(251, 191, 36, 0.3)' : '1px solid rgba(255, 255, 255, 0.04)',
                        fontSize: '0.75rem',
                        transition: 'all 0.2s'
                      }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, color: bias.detected ? 'var(--color-warning)' : 'var(--text-muted)', gap: '4px' }}>
                          <span>{bias.bias_type}</span>
                          <span style={{ whiteSpace: 'nowrap' }}>{bias.detected ? '⚠️ Detected' : '✅ Clear'}</span>
                        </div>
                        {bias.detected && bias.description && (
                          <div style={{ color: 'var(--text-secondary)', fontSize: '0.7rem', marginTop: '4px', lineHeight: 1.3 }}>
                            {bias.description}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '20px 0', color: 'var(--text-secondary)' }}>
            No scorecard loaded.
          </div>
        )}
      </Modal>

      {/* Invite Modal */}
      <Modal
        isOpen={isInviteOpen}
        onClose={() => { setIsInviteOpen(false); setSendSuccess(''); }}
        title={`Invite to "${debate.title}"`}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {sendSuccess && (
            <div style={{
              padding: '10px 14px', borderRadius: '8px',
              backgroundColor: sendSuccess.includes("failed") ? 'rgba(248, 113, 113, 0.15)' : 'rgba(16, 185, 129, 0.15)',
              border: `1px solid ${sendSuccess.includes("failed") ? 'rgba(248, 113, 113, 0.3)' : 'rgba(16, 185, 129, 0.3)'}`,
              color: sendSuccess.includes("failed") ? 'var(--color-danger)' : 'var(--color-success)',
              fontSize: '0.9rem', fontWeight: 600, textAlign: 'center'
            }}>
              {sendSuccess}
            </div>
          )}

          {/* Section 1: Invite Registered Users */}
          <div>
            <h4 style={{ color: 'var(--color-accent)', fontSize: '0.95rem', fontWeight: 800, marginBottom: '10px' }}>
              1. Invite Registered Users
            </h4>
            
            {usersLoading ? (
              <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Loading users...</div>
            ) : registeredUsers.length === 0 ? (
              <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No other registered users found.</div>
            ) : (
              <div style={{ 
                maxHeight: '160px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px',
                padding: '10px', background: 'rgba(0,0,0,0.2)', borderRadius: '8px', border: '1px solid var(--glass-border)'
              }}>
                {registeredUsers.map(u => (
                  <div key={u.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', textAlign: 'left' }}>
                      <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)' }}>{u.username}</span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{u.email}</span>
                    </div>
                    <button
                      type="button"
                      disabled={sendLoading}
                      onClick={() => handleSendInvite(u.email, `Hey ${u.username}, let's debate on this topic!`)}
                      style={{
                        padding: '6px 12px', borderRadius: '6px', border: '1px solid var(--color-primary)',
                        backgroundColor: 'rgba(16, 185, 129, 0.1)', color: 'var(--color-primary)',
                        cursor: 'pointer', fontSize: '0.8rem', fontWeight: 700, transition: 'all 0.2s'
                      }}
                      onMouseEnter={e => { e.currentTarget.style.backgroundColor = 'var(--color-primary)'; e.currentTarget.style.color = '#030604'; }}
                      onMouseLeave={e => { e.currentTarget.style.backgroundColor = 'rgba(16, 185, 129, 0.1)'; e.currentTarget.style.color = 'var(--color-primary)'; }}
                    >
                      Invite
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Divider */}
          <div style={{ height: '1px', backgroundColor: 'rgba(255,255,255,0.06)' }} />

          {/* Section 2: Invite by Email */}
          <div>
            <h4 style={{ color: 'var(--color-accent)', fontSize: '0.95rem', fontWeight: 800, marginBottom: '12px' }}>
              2. Invite via External Email
            </h4>
            <form onSubmit={(e) => { e.preventDefault(); if (inviteEmail) handleSendInvite(inviteEmail, inviteMessage); }} style={{ display: 'flex', flexDirection: 'column', gap: '12px', textAlign: 'left' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Recipient Email Address</label>
                <input
                  type="email"
                  placeholder="name@example.com"
                  value={inviteEmail}
                  onChange={e => setInviteEmail(e.target.value)}
                  required
                  style={{
                    padding: '10px 12px', background: 'rgba(7, 11, 8, 0.6)',
                    border: '1px solid var(--glass-border)', borderRadius: '6px',
                    color: 'white', fontSize: '0.9rem', outline: 'none'
                  }}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Optional Message</label>
                <textarea
                  placeholder="e.g. Come see this debate room on Shastrarth!"
                  value={inviteMessage}
                  onChange={e => setInviteMessage(e.target.value)}
                  style={{
                    padding: '10px 12px', background: 'rgba(7, 11, 8, 0.6)',
                    border: '1px solid var(--glass-border)', borderRadius: '6px',
                    color: 'white', fontSize: '0.9rem', outline: 'none', resize: 'none', height: '60px'
                  }}
                />
              </div>

              <Button
                type="submit"
                disabled={sendLoading || !inviteEmail}
                style={{ width: '100%', fontSize: '0.85rem', padding: '10px' }}
              >
                {sendLoading ? 'Sending Invitation...' : 'Send Email Invite'}
              </Button>
            </form>
          </div>

        </div>
      </Modal>
    </div>
  </div>
  );
}

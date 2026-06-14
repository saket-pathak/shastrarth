import React, { useState, useEffect } from 'react';
import { ThumbsUp, ThumbsDown, ShieldCheck, ShieldAlert, Flag, HelpCircle, Loader2, Lock, BookOpen, ExternalLink } from 'lucide-react';
import Avatar from '../common/Avatar';
import { request } from '../../services/api';

export default function ArgumentCard({ arg }) {
  const [votes, setVotes] = useState(Math.floor(Math.random() * 12) + 2);
  const [voted, setVoted] = useState(null); // 'up' or 'down' or null
  const [translatedText, setTranslatedText] = useState(null);
  const [translating, setTranslating] = useState(false);
  const [targetLang, setTargetLang] = useState('');
  const [isFlagged, setIsFlagged] = useState(arg.is_flagged);
  const [flagReason, setFlagReason] = useState(arg.flag_reason);
  const [showFlaggedContent, setShowFlaggedContent] = useState(false);

  const [isFactChecked, setIsFactChecked] = useState(arg.is_fact_checked);
  const [factCheckStatus, setFactCheckStatus] = useState(arg.fact_check_status);
  const [factCheckDetails, setFactCheckDetails] = useState(arg.fact_check_details);
  const [factCheckEvidences, setFactCheckEvidences] = useState(arg.fact_check_evidences);
  const [factCheckChallengeHistory, setFactCheckChallengeHistory] = useState(arg.fact_check_challenge_history);
  const [challengeText, setChallengeText] = useState('');
  const [challenging, setChallenging] = useState(false);
  const [showChallengePanel, setShowChallengePanel] = useState(false);
  const [showFactDetails, setShowFactDetails] = useState(false);
  const [factChecking, setFactChecking] = useState(false);

  useEffect(() => {
    setIsFlagged(arg.is_flagged);
    setFlagReason(arg.flag_reason);
    setIsFactChecked(arg.is_fact_checked);
    setFactCheckStatus(arg.fact_check_status);
    setFactCheckDetails(arg.fact_check_details);
    setFactCheckEvidences(arg.fact_check_evidences);
    setFactCheckChallengeHistory(arg.fact_check_challenge_history);
  }, [arg.is_flagged, arg.flag_reason, arg.is_fact_checked, arg.fact_check_status, arg.fact_check_details, arg.fact_check_evidences, arg.fact_check_challenge_history]);

  const isPro = arg.stance === 'pro';

  if (arg.isTyping) {
    return (
      <div className={`glass-card ${isPro ? 'pro-bubble' : 'con-bubble'}`} style={{
        padding: '20px', display: 'flex', gap: '16px',
        marginBottom: '16px', borderRadius: '12px',
        opacity: 0.85
      }}>
        <style dangerouslySetInnerHTML={{__html: `
          @keyframes pulse-dot {
            0% { opacity: .3; transform: scale(0.9); }
            50% { opacity: 1; transform: scale(1.1); }
            100% { opacity: .3; transform: scale(0.9); }
          }
        `}} />
        <div style={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center'
        }}>
          <Avatar username={arg.username || 'User'} size={42} />
          <div style={{
            position: 'absolute',
            bottom: '-3px',
            width: '10px',
            height: '10px',
            borderRadius: '50%',
            backgroundColor: isPro ? 'var(--color-success)' : 'var(--color-danger)',
            border: '2px solid var(--bg-primary)'
          }} />
        </div>

        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-primary)' }}>{arg.username || 'User'}</span>
              <span style={{
                fontSize: '0.7rem', fontWeight: 800, padding: '2px 8px', borderRadius: '6px',
                backgroundColor: isPro ? 'rgba(16, 185, 129, 0.08)' : 'rgba(248, 113, 113, 0.08)',
                color: isPro ? 'var(--color-accent)' : 'var(--color-danger)',
                border: `1px solid ${isPro ? 'rgba(16, 185, 129, 0.2)' : 'rgba(248, 113, 113, 0.2)'}`,
                textTransform: 'uppercase',
                letterSpacing: '0.5px'
              }}>
                {arg.stance === 'pro' ? 'Support' : 'Oppose'}
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', height: '24px' }}>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginRight: '4px' }}>Thinking</span>
            <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'var(--color-accent)', animation: 'pulse-dot 1.4s infinite' }} />
            <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'var(--color-accent)', animation: 'pulse-dot 1.4s infinite 0.2s' }} />
            <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'var(--color-accent)', animation: 'pulse-dot 1.4s infinite 0.4s' }} />
          </div>
        </div>
      </div>
    );
  }

  const handleVote = (type) => {
    if (voted === type) {
      setVotes(prev => type === 'up' ? prev - 1 : prev + 1);
      setVoted(null);
    } else {
      if (voted !== null) {
        setVotes(prev => type === 'up' ? prev + 2 : prev - 2);
      } else {
        setVotes(prev => type === 'up' ? prev + 1 : prev - 1);
      }
      setVoted(type);
    }
  };

  const handleTranslate = async (lang) => {
    if (lang === 'original') {
      setTranslatedText(null);
      setTargetLang('');
      return;
    }
    setTranslating(true);
    setTargetLang(lang);
    try {
      const res = await request('/translate', {
        method: 'POST',
        body: JSON.stringify({ text: arg.content, target_language: lang })
      });
      setTranslatedText(res.translated);
    } catch (err) {
      console.error("Translation failed:", err);
    } finally {
      setTranslating(false);
    }
  };

  const handleFlagClick = async () => {
    const reason = window.prompt("Why are you flagging this argument for review?");
    if (reason === null) return;
    if (!reason.trim()) {
      alert("A reason is required to flag an argument.");
      return;
    }
    try {
      await request('/moderator/flag', {
        method: 'POST',
        body: JSON.stringify({ argument_id: arg.id, reason: reason.trim() })
      });
      setIsFlagged(true);
      setFlagReason(reason.trim());
    } catch (err) {
      console.error("Failed to flag argument:", err);
      alert("Failed to submit flag. Please try again.");
    }
  };

  const handleFactCheckClick = async () => {
    setFactChecking(true);
    try {
      const res = await request('/moderator/fact-check', {
        method: 'POST',
        body: JSON.stringify({ argument_id: arg.id })
      });
      setIsFactChecked(true);
      setFactCheckStatus(res.fact_check_status);
      setFactCheckDetails(res.fact_check_details);
      setFactCheckEvidences(res.fact_check_evidences);
      setFactCheckChallengeHistory(res.fact_check_challenge_history);
      setShowFactDetails(true);
    } catch (err) {
      console.error("Fact check failed:", err);
      alert("Fact checking failed. Please try again.");
    } finally {
      setFactChecking(false);
    }
  };

  const handleSubmitChallenge = async (e) => {
    e.preventDefault();
    if (!challengeText.trim()) return;
    
    setChallenging(true);
    const msg = challengeText.trim();
    setChallengeText('');
    
    try {
      const res = await request('/moderator/challenge', {
        method: 'POST',
        body: JSON.stringify({ argument_id: arg.id, user_message: msg })
      });
      setFactCheckStatus(res.fact_check_status);
      setFactCheckDetails(res.fact_check_details);
      setFactCheckChallengeHistory(res.fact_check_challenge_history);
      setShowChallengePanel(true);
    } catch (err) {
      console.error("Challenge submission failed:", err);
      alert("Failed to submit challenge. Please try again.");
    } finally {
      setChallenging(false);
    }
  };

  if (isFlagged && !showFlaggedContent) {
    return (
      <div className="glass-card" style={{
        padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: '10px',
        marginBottom: '16px', borderRadius: '12px',
        border: '1px solid var(--color-danger)',
        background: 'rgba(239, 68, 68, 0.04)',
        boxShadow: '0 4px 15px rgba(239, 68, 68, 0.05)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-danger)', fontWeight: 700, fontSize: '0.85rem' }}>
            <ShieldAlert size={16} />
            <span>Argument Flagged for Review</span>
          </div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Reason: {flagReason || 'Unspecified'}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '4px' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Posted by {arg.username || 'User'}</span>
          <button
            onClick={() => setShowFlaggedContent(true)}
            style={{
              padding: '6px 12px', borderRadius: '6px', border: '1px solid var(--color-danger)',
              backgroundColor: 'rgba(239, 68, 68, 0.1)', color: 'var(--color-danger)',
              cursor: 'pointer', fontSize: '0.8rem', fontWeight: 700, transition: 'all 0.2s'
            }}
            onMouseEnter={e => { e.currentTarget.style.backgroundColor = 'var(--color-danger)'; e.currentTarget.style.color = '#030604'; }}
            onMouseLeave={e => { e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.1)'; e.currentTarget.style.color = 'var(--color-danger)'; }}
          >
            Reveal Content
          </button>
        </div>
      </div>
    );
  }

  // Choose badge color based on verification status
  const getFactBadgeStyles = () => {
    const status = (factCheckStatus || 'Unverified').toLowerCase();
    if (status === 'verified') {
      return {
        color: 'var(--color-success)',
        bg: 'rgba(16, 185, 129, 0.05)',
        border: 'rgba(16, 185, 129, 0.2)'
      };
    } else if (status === 'disputed') {
      return {
        color: 'var(--color-danger)',
        bg: 'rgba(239, 68, 68, 0.05)',
        border: 'rgba(239, 68, 68, 0.2)'
      };
    } else {
      return {
        color: 'var(--text-secondary)',
        bg: 'rgba(255, 255, 255, 0.03)',
        border: 'var(--glass-border)'
      };
    }
  };

  const badgeStyle = getFactBadgeStyles();

  return (
    <div className={`glass-card ${isPro ? 'pro-bubble' : 'con-bubble'}`} style={{
      padding: '20px', display: 'flex', gap: '16px',
      marginBottom: '16px', borderRadius: '12px',
      border: isFlagged ? '1px solid var(--color-danger)' : '1px solid var(--glass-border)',
      boxShadow: isFlagged ? '0 4px 15px rgba(239, 68, 68, 0.05)' : 'none'
    }}>
      <div style={{
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center'
      }}>
        <Avatar username={arg.username || 'User'} size={42} />
        <div style={{
          position: 'absolute',
          bottom: '-3px',
          width: '10px',
          height: '10px',
          borderRadius: '50%',
          backgroundColor: isPro ? 'var(--color-success)' : 'var(--color-danger)',
          border: '2px solid var(--bg-primary)'
        }} />
      </div>

      <div style={{ flex: 1 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ 
              fontWeight: 700, 
              fontSize: '0.95rem', 
              color: arg.is_anonymous ? '#fbbf24' : 'var(--text-primary)',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}>
              {arg.is_anonymous && <Lock size={13} style={{ fill: 'rgba(251, 191, 36, 0.15)' }} />}
              {arg.is_anonymous ? 'Anonymous' : (arg.username || 'User')}
            </span>
            <span style={{
              fontSize: '0.7rem', fontWeight: 800, padding: '2px 8px', borderRadius: '6px',
              backgroundColor: isPro ? 'rgba(16, 185, 129, 0.08)' : 'rgba(248, 113, 113, 0.08)',
              color: isPro ? 'var(--color-accent)' : 'var(--color-danger)',
              border: `1px solid ${isPro ? 'rgba(16, 185, 129, 0.2)' : 'rgba(248, 113, 113, 0.2)'}`,
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}>
              {arg.stance === 'pro' ? 'Support' : 'Oppose'}
            </span>
          </div>

          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Just now
          </span>
        </div>

        {isFlagged && (
          <div style={{
            display: 'flex', alignItems: 'center', gap: '8px',
            color: 'var(--color-danger)', backgroundColor: 'rgba(239, 68, 68, 0.08)',
            border: '1px solid rgba(239, 68, 68, 0.2)', padding: '8px 12px',
            borderRadius: '6px', fontSize: '0.8rem', fontWeight: 600, marginBottom: '12px'
          }}>
            <ShieldAlert size={14} />
            <span>Under Review: {flagReason || 'Unspecified flag reason'}</span>
          </div>
        )}

        <p style={{ color: 'var(--text-primary)', fontSize: '0.95rem', lineHeight: 1.55, marginBottom: '16px', fontWeight: 400 }}>
          {translating ? 'Translating...' : (translatedText ? translatedText : arg.content)}
        </p>

        {isFactChecked && showFactDetails && factCheckDetails && (
          <div style={{
            padding: '14px 18px',
            background: 'rgba(7, 11, 8, 0.75)',
            border: '1px solid var(--glass-border)',
            borderRadius: '10px',
            fontSize: '0.825rem',
            lineHeight: 1.5,
            color: 'var(--text-secondary)',
            marginBottom: '12px',
            marginTop: '-6px',
            boxShadow: '0 4px 15px rgba(0, 0, 0, 0.3)'
          }}>
            <strong style={{ color: 'var(--color-warning)', display: 'block', fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', marginBottom: '6px', letterSpacing: '0.5px' }}>
              AI Fact Check Conclusion
            </strong>
            <p style={{ margin: '0 0 12px 0' }}>{factCheckDetails}</p>
            
            {(() => {
              try {
                if (!factCheckEvidences) return null;
                const items = typeof factCheckEvidences === 'string' ? JSON.parse(factCheckEvidences) : factCheckEvidences;
                if (!items || items.length === 0) return null;
                
                return (
                  <div style={{ borderTop: '1px solid rgba(255, 255, 255, 0.08)', paddingTop: '12px', marginTop: '12px' }}>
                    <strong style={{ color: 'var(--color-accent)', display: 'block', fontSize: '0.7rem', fontWeight: 800, textTransform: 'uppercase', marginBottom: '8px', letterSpacing: '0.5px' }}>
                      Verification Grounds & Evidence
                    </strong>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {items.map((item, idx) => (
                        <div key={idx} style={{
                          background: 'rgba(255, 255, 255, 0.02)',
                          border: '1px solid rgba(255, 255, 255, 0.04)',
                          borderRadius: '6px',
                          padding: '10px 12px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '6px'
                        }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontWeight: 700, fontSize: '0.75rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <BookOpen size={12} color="var(--color-accent)" />
                              {item.source}
                            </span>
                            {item.verification_link && (
                              <a 
                                href={item.verification_link}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{
                                  fontSize: '0.7rem',
                                  color: 'var(--color-primary)',
                                  fontWeight: 700,
                                  textDecoration: 'none',
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '2px',
                                  transition: 'color 0.2s'
                                }}
                                onMouseEnter={(e) => e.currentTarget.style.color = '#34d399'}
                                onMouseLeave={(e) => e.currentTarget.style.color = 'var(--color-primary)'}
                              >
                                See for Yourself
                                <ExternalLink size={10} />
                              </a>
                            )}
                          </div>
                          <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>
                            {item.description}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              } catch (e) {
                console.error("Failed to parse fact check evidences:", e);
                return null;
              }
            })()}

            {/* Challenge Thread / Dialog */}
            <div style={{ borderTop: '1px solid rgba(255, 255, 255, 0.08)', paddingTop: '12px', marginTop: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <strong style={{ color: 'var(--color-warning)', display: 'block', fontSize: '0.7rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  AI Referee Discussions
                </strong>
                <button
                  type="button"
                  onClick={() => setShowChallengePanel(!showChallengePanel)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--color-primary)',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                >
                  {showChallengePanel ? 'Hide Discussion' : 'Discuss / Challenge'}
                </button>
              </div>

              {showChallengePanel && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '8px' }}>
                  {/* Message History */}
                  {(() => {
                    try {
                      if (!factCheckChallengeHistory) return (
                        <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          No ongoing challenges. If you disagree with this fact-check, submit your points below.
                        </p>
                      );
                      const history = typeof factCheckChallengeHistory === 'string' ? JSON.parse(factCheckChallengeHistory) : factCheckChallengeHistory;
                      if (!history || history.length === 0) return (
                        <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          No ongoing challenges. If you disagree with this fact-check, submit your points below.
                        </p>
                      );
                      
                      return (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '180px', overflowY: 'auto', paddingRight: '4px' }}>
                          {history.map((msg, idx) => (
                            <div key={idx} style={{
                              alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                              maxWidth: '85%',
                              background: msg.role === 'user' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(255, 255, 255, 0.04)',
                              border: msg.role === 'user' ? '1px solid rgba(16, 185, 129, 0.15)' : '1px solid rgba(255, 255, 255, 0.06)',
                              borderRadius: '8px',
                              padding: '8px 10px',
                              fontSize: '0.75rem'
                            }}>
                              <div style={{ fontWeight: 800, fontSize: '0.65rem', marginBottom: '2px', color: msg.role === 'user' ? 'var(--color-primary)' : '#fbbf24' }}>
                                {msg.role === 'user' ? 'YOUR CHALLENGE' : `AI REFEREE (${msg.conclusion || 'REPLY'})`}
                              </div>
                              <p style={{ margin: 0, color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                                {msg.content}
                              </p>
                            </div>
                          ))}
                        </div>
                      );
                    } catch (e) {
                      return null;
                    }
                  })()}

                  {/* Submission Form */}
                  <form onSubmit={handleSubmitChallenge} style={{ display: 'flex', gap: '8px', marginTop: '6px' }}>
                    <input
                      type="text"
                      value={challengeText}
                      onChange={(e) => setChallengeText(e.target.value)}
                      disabled={challenging}
                      placeholder="Explain why this fact-check is wrong or supply sources..."
                      style={{
                        flex: 1,
                        padding: '8px 12px',
                        background: 'rgba(0, 0, 0, 0.4)',
                        border: '1px solid var(--glass-border)',
                        borderRadius: '6px',
                        color: 'white',
                        fontSize: '0.75rem',
                        outline: 'none'
                      }}
                    />
                    <button
                      type="submit"
                      disabled={challenging || !challengeText.trim()}
                      style={{
                        padding: '6px 12px',
                        borderRadius: '6px',
                        border: '1px solid var(--color-primary)',
                        backgroundColor: 'rgba(16, 185, 129, 0.1)',
                        color: 'var(--color-primary)',
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                      }}
                      onMouseEnter={e => { if (!challenging && challengeText.trim()) { e.currentTarget.style.backgroundColor = 'var(--color-primary)'; e.currentTarget.style.color = '#030604'; } }}
                      onMouseLeave={e => { e.currentTarget.style.backgroundColor = 'rgba(16, 185, 129, 0.1)'; e.currentTarget.style.color = 'var(--color-primary)'; }}
                    >
                      {challenging ? 'Evaluating...' : 'Submit'}
                    </button>
                  </form>
                </div>
              )}
            </div>
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <button 
              onClick={() => handleVote('up')}
              style={{
                background: 'none', border: 'none', cursor: 'pointer',
                color: voted === 'up' ? 'var(--color-primary)' : 'var(--text-secondary)',
                display: 'flex', alignItems: 'center', gap: '4px', padding: '6px',
                transition: 'all 0.2s', borderRadius: '6px'
              }}
              onMouseEnter={(e) => {
                if (voted !== 'up') e.currentTarget.style.color = 'var(--text-primary)';
                e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.03)';
              }}
              onMouseLeave={(e) => {
                if (voted !== 'up') e.currentTarget.style.color = 'var(--text-secondary)';
                e.currentTarget.style.backgroundColor = 'transparent';
              }}
            >
              <ThumbsUp size={15} />
            </button>
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: voted ? 'var(--text-primary)' : 'var(--text-secondary)', minWidth: '20px', textAlign: 'center' }}>
              {votes}
            </span>
            <button 
              onClick={() => handleVote('down')}
              style={{
                background: 'none', border: 'none', cursor: 'pointer',
                color: voted === 'down' ? 'var(--color-danger)' : 'var(--text-secondary)',
                display: 'flex', alignItems: 'center', gap: '4px', padding: '6px',
                transition: 'all 0.2s', borderRadius: '6px'
              }}
              onMouseEnter={(e) => {
                if (voted !== 'down') e.currentTarget.style.color = 'var(--text-primary)';
                e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.03)';
              }}
              onMouseLeave={(e) => {
                if (voted !== 'down') e.currentTarget.style.color = 'var(--text-secondary)';
                e.currentTarget.style.backgroundColor = 'transparent';
              }}
            >
              <ThumbsDown size={15} />
            </button>

            {!isFlagged && (
              <button
                onClick={handleFlagClick}
                style={{
                  background: 'none', border: 'none', cursor: 'pointer',
                  color: 'var(--text-secondary)',
                  display: 'flex', alignItems: 'center', gap: '4px', padding: '6px',
                  transition: 'all 0.2s', borderRadius: '6px'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = 'var(--color-danger)';
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.03)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = 'var(--text-secondary)';
                  e.currentTarget.style.backgroundColor = 'transparent';
                }}
                title="Flag argument for moderation"
              >
                <Flag size={14} />
              </button>
            )}

            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginLeft: '10px' }}>
              <select
                value={targetLang || 'original'}
                onChange={(e) => handleTranslate(e.target.value)}
                disabled={translating}
                style={{
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid var(--glass-border)',
                  borderRadius: '4px',
                  color: 'var(--text-secondary)',
                  fontSize: '0.75rem',
                  padding: '2px 6px',
                  outline: 'none',
                  cursor: 'pointer'
                }}
              >
                <option value="original">Original</option>
                <option value="Hindi">Hindi (अनुवाद)</option>
                <option value="Spanish">Spanish (Español)</option>
              </select>
            </div>
          </div>

          {isFactChecked ? (
            <button
              onClick={() => setShowFactDetails(!showFactDetails)}
              style={{ 
                background: 'none',
                cursor: 'pointer',
                display: 'flex', alignItems: 'center', gap: '6px', 
                color: badgeStyle.color, 
                backgroundColor: badgeStyle.bg,
                border: `1px solid ${badgeStyle.border}`,
                padding: '4px 10px', borderRadius: '20px',
                fontSize: '0.75rem', fontWeight: 700,
                letterSpacing: '0.2px',
                outline: 'none',
                transition: 'all 0.25s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = `${badgeStyle.color}15`;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = badgeStyle.bg;
              }}
              title="Click to view AI fact check reasoning"
            >
              <ShieldCheck size={13} style={{ fill: `${badgeStyle.color}10` }} />
              {factCheckStatus}
            </button>
          ) : (
            <button
              onClick={handleFactCheckClick}
              disabled={factChecking}
              style={{
                background: 'rgba(52, 211, 153, 0.04)',
                border: '1px solid rgba(52, 211, 153, 0.2)',
                borderRadius: '20px',
                padding: '4px 10px',
                color: 'var(--color-primary)',
                fontSize: '0.75rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                transition: 'all 0.2s'
              }}
              onMouseEnter={e => { e.currentTarget.style.backgroundColor = 'rgba(52, 211, 153, 0.1)'; }}
              onMouseLeave={e => { e.currentTarget.style.backgroundColor = 'rgba(52, 211, 153, 0.04)'; }}
            >
              {factChecking ? (
                <>
                  <Loader2 size={13} className="animate-spin" />
                  Verifying...
                </>
              ) : (
                <>
                  <HelpCircle size={13} />
                  Verify Claims
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

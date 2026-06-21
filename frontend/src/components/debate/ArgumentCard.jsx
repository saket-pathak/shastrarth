import React, { useState, useEffect } from 'react';
import { ThumbsUp, ThumbsDown, ShieldCheck, ShieldAlert, Flag, HelpCircle, Loader2, Lock, BookOpen, ExternalLink, AlertTriangle, MessageSquare } from 'lucide-react';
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

  const [credibilityScore, setCredibilityScore] = useState(arg.credibility_score);
  const [credibilityBreakdown, setCredibilityBreakdown] = useState(arg.credibility_breakdown);
  const [showCredibilityDetails, setShowCredibilityDetails] = useState(false);
  const [detectedFallacies, setDetectedFallacies] = useState(arg.detected_fallacies);
  const [sourcesReputation, setSourcesReputation] = useState(arg.sources_reputation);

  // Reply state
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [replyContent, setReplyContent] = useState('');
  const [replyStance, setReplyStance] = useState('pro'); // 'pro' = Supporting Evidence, 'con' = Counter Evidence
  const [replyAnonymous, setReplyAnonymous] = useState(false);
  const [replySubmitting, setReplySubmitting] = useState(false);
  const [replySteelmanSummary, setReplySteelmanSummary] = useState('');
  const [replyError, setReplyError] = useState('');

  const getStanceLabel = () => {
    if (arg.parent_id) {
      return arg.stance === 'pro' ? 'Supporting Evidence' : 'Counter Evidence';
    } else {
      return arg.stance === 'pro' ? 'Supporting Argument' : 'Opposing Argument';
    }
  };

  const handlePostReply = async (e) => {
    e.preventDefault();
    if (!replyContent.trim()) return;
    if (replyStance === 'con' && !replySteelmanSummary.trim()) {
      setReplyError("Steelman summary is required before opposing an argument.");
      return;
    }

    setReplySubmitting(true);
    setReplyError('');
    try {
      await request(`/debates/${arg.debate_id}/arguments`, {
        method: 'POST',
        body: JSON.stringify({
          content: replyContent,
          stance: replyStance,
          is_anonymous: replyAnonymous,
          parent_id: arg.id,
          devils_advocate: true,
          steelman_summary: replyStance === 'con' ? replySteelmanSummary : null
        })
      });
      setReplyContent('');
      setReplySteelmanSummary('');
      setReplyError('');
      setShowReplyForm(false);
    } catch (err) {
      console.error("Failed to post reply:", err);
      setReplyError(err.message || "Steelman validation failed. Please ensure your summary is accurate.");
    } finally {
      setReplySubmitting(false);
    }
  };

  useEffect(() => {
    setIsFlagged(arg.is_flagged);
    setFlagReason(arg.flag_reason);
    setIsFactChecked(arg.is_fact_checked);
    setFactCheckStatus(arg.fact_check_status);
    setFactCheckDetails(arg.fact_check_details);
    setFactCheckEvidences(arg.fact_check_evidences);
    setFactCheckChallengeHistory(arg.fact_check_challenge_history);
    setCredibilityScore(arg.credibility_score);
    setCredibilityBreakdown(arg.credibility_breakdown);
    setDetectedFallacies(arg.detected_fallacies);
    setSourcesReputation(arg.sources_reputation);
  }, [
    arg.is_flagged,
    arg.flag_reason,
    arg.is_fact_checked,
    arg.fact_check_status,
    arg.fact_check_details,
    arg.fact_check_evidences,
    arg.fact_check_challenge_history,
    arg.credibility_score,
    arg.credibility_breakdown,
    arg.detected_fallacies,
    arg.sources_reputation
  ]);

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
                {getStanceLabel()}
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
              {getStanceLabel()}
            </span>

            {(() => {
              const getCredibilityColor = (score) => {
                if (score >= 75) return 'var(--color-accent)';
                if (score >= 50) return 'var(--color-warning)';
                return 'var(--color-danger)';
              };
              
              if (credibilityScore === undefined || credibilityScore === null) return null;
              
              return (
                <button
                  type="button"
                  onClick={() => setShowCredibilityDetails(!showCredibilityDetails)}
                  style={{
                    fontSize: '0.7rem',
                    fontWeight: 800,
                    padding: '2px 8px',
                    borderRadius: '6px',
                    backgroundColor: 'rgba(255, 255, 255, 0.04)',
                    border: '1px solid var(--glass-border)',
                    color: getCredibilityColor(credibilityScore),
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    transition: 'all 0.2s',
                    outline: 'none'
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.04)'; }}
                  title="Click to view credibility breakdown"
                >
                  <span>Credibility: {credibilityScore}/100</span>
                </button>
              );
            })()}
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

        {arg.steelman_summary && (
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '6px',
            marginBottom: '14px',
            borderRadius: '8px',
            border: '1px solid rgba(16, 185, 129, 0.2)',
            background: 'rgba(16, 185, 129, 0.04)',
            padding: '12px 16px',
            boxShadow: '0 4px 15px rgba(16, 185, 129, 0.03)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--color-primary)', fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              <ShieldCheck size={14} style={{ fill: 'rgba(16, 185, 129, 0.1)' }} />
              <span>AI Verified Steelman Summary ✓</span>
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: 1.45, fontStyle: 'italic', margin: 0 }}>
              "{arg.steelman_summary}"
            </p>
          </div>
        )}

        <p style={{ color: 'var(--text-primary)', fontSize: '0.95rem', lineHeight: 1.55, marginBottom: '16px', fontWeight: 400 }}>
          {translating ? 'Translating...' : (translatedText ? translatedText : arg.content)}
        </p>

        {detectedFallacies && (() => {
          try {
            const list = typeof detectedFallacies === 'string' ? JSON.parse(detectedFallacies) : detectedFallacies;
            if (!list || list.length === 0) return null;
            
            return (
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
                marginBottom: '16px',
                borderRadius: '8px',
                border: '1px solid rgba(251, 191, 36, 0.2)',
                background: 'rgba(251, 191, 36, 0.04)',
                padding: '12px 16px',
                boxShadow: '0 4px 15px rgba(251, 191, 36, 0.03)'
              }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  color: 'var(--color-warning)',
                  fontWeight: 800,
                  fontSize: '0.8rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px'
                }}>
                  <AlertTriangle size={15} />
                  <span>Logical Fallacy Warning</span>
                </div>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {list.map((item, idx) => (
                    <div key={idx} style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '4px',
                      borderLeft: '2px solid var(--color-warning)',
                      paddingLeft: '10px'
                    }}>
                      <span style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--text-primary)' }}>
                        Possible {item.type} Detected
                      </span>
                      <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                        {item.description}
                      </p>
                      <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-warning)' }}>
                        Tip: {item.suggestion}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            );
          } catch (e) {
            console.error("Failed to parse detected fallacies:", e);
            return null;
          }
        })()}
        {sourcesReputation && (() => {
          try {
            const list = typeof sourcesReputation === 'string' ? JSON.parse(sourcesReputation) : sourcesReputation;
            if (!list || list.length === 0) return null;
            
            const getCategoryStyle = (category) => {
              switch (category) {
                case 'Research Paper':
                  return {
                    color: 'var(--color-accent)',
                    bg: 'rgba(52, 211, 153, 0.08)',
                    border: 'rgba(52, 211, 153, 0.2)'
                  };
                case 'Government Data':
                  return {
                    color: 'var(--color-primary)',
                    bg: 'rgba(16, 185, 129, 0.08)',
                    border: 'rgba(16, 185, 129, 0.2)'
                  };
                case 'News Article':
                  return {
                    color: 'var(--color-warning)',
                    bg: 'rgba(251, 191, 36, 0.08)',
                    border: 'rgba(251, 191, 36, 0.2)'
                  };
                case 'Blog':
                  return {
                    color: 'var(--text-secondary)',
                    bg: 'rgba(255, 255, 255, 0.05)',
                    border: 'var(--glass-border)'
                  };
                case 'Social Media Post':
                default:
                  return {
                    color: 'var(--color-danger)',
                    bg: 'rgba(248, 113, 113, 0.08)',
                    border: 'rgba(248, 113, 113, 0.2)'
                  };
              }
            };
            
            return (
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
                marginBottom: '16px',
                borderRadius: '10px',
                border: '1px solid var(--glass-border)',
                background: 'rgba(7, 11, 8, 0.4)',
                padding: '14px 18px',
                boxShadow: '0 4px 15px rgba(0, 0, 0, 0.15)'
              }}>
                <strong style={{ color: 'var(--color-primary)', display: 'block', fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', marginBottom: '4px', letterSpacing: '0.5px' }}>
                  Cited Sources Reputation
                </strong>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {list.map((item, idx) => {
                    const cStyle = getCategoryStyle(item.category);
                    
                    return (
                      <div key={idx} style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '6px',
                        background: 'rgba(255, 255, 255, 0.01)',
                        border: '1px solid rgba(255, 255, 255, 0.03)',
                        borderRadius: '8px',
                        padding: '10px 12px'
                      }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                          <span style={{ fontWeight: 700, fontSize: '0.825rem', color: 'var(--text-primary)' }}>
                            {item.source_name}
                          </span>
                          
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <span style={{
                              fontSize: '0.65rem',
                              fontWeight: 800,
                              padding: '1px 6px',
                              borderRadius: '4px',
                              color: cStyle.color,
                              backgroundColor: cStyle.bg,
                              border: `1px solid ${cStyle.border}`,
                              textTransform: 'uppercase'
                            }}>
                              {item.category}
                            </span>
                            
                            <span style={{
                              fontSize: '0.65rem',
                              fontWeight: 800,
                              padding: '1px 6px',
                              borderRadius: '4px',
                              color: item.trust_score >= 80 ? 'var(--color-accent)' : item.trust_score >= 50 ? 'var(--color-warning)' : 'var(--color-danger)',
                              backgroundColor: 'rgba(255,255,255,0.03)',
                              border: '1px solid var(--glass-border)'
                            }}>
                              Score: {item.trust_score}/100
                            </span>
                          </div>
                        </div>
                        
                        <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                          {item.description}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          } catch (e) {
            console.error("Failed to parse sources reputation:", e);
            return null;
          }
        })()}
        {showCredibilityDetails && credibilityBreakdown && (
          <div style={{
            padding: '14px 18px',
            background: 'rgba(7, 11, 8, 0.75)',
            border: '1px solid var(--glass-border)',
            borderRadius: '10px',
            fontSize: '0.825rem',
            lineHeight: 1.5,
            color: 'var(--text-secondary)',
            marginBottom: '12px',
            boxShadow: '0 4px 15px rgba(0, 0, 0, 0.3)'
          }}>
            <strong style={{ color: 'var(--color-accent)', display: 'block', fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', marginBottom: '10px', letterSpacing: '0.5px' }}>
              Credibility Score Analysis
            </strong>
            {(() => {
              try {
                const breakdown = typeof credibilityBreakdown === 'string' ? JSON.parse(credibilityBreakdown) : credibilityBreakdown;
                if (!breakdown) return null;
                
                const factors = [
                  { name: 'Base Score', points: 50, explanation: 'Starting baseline score.' },
                  { name: 'Citation present', points: breakdown.citation_present, max: 20, explanation: breakdown.reasoning?.citation_present },
                  { name: 'Peer-reviewed source', points: breakdown.peer_reviewed, max: 30, explanation: breakdown.reasoning?.peer_reviewed },
                  { name: 'Logical consistency', points: breakdown.logical_consistency, max: 25, explanation: breakdown.reasoning?.logical_consistency },
                  { name: 'Emotional language', points: breakdown.emotional_language, max: -10, explanation: breakdown.reasoning?.emotional_language, isPenalty: true },
                  { name: 'Ad hominem attack', points: breakdown.ad_hominem, max: -30, explanation: breakdown.reasoning?.ad_hominem, isPenalty: true },
                ];

                if (breakdown.citation_dumping !== undefined) {
                  factors.push({
                    name: 'Citation dumping penalty',
                    points: breakdown.citation_dumping,
                    max: -40,
                    explanation: breakdown.reasoning?.citation_dumping,
                    isPenalty: true
                  });
                }

                const getCredColor = (score) => {
                  if (score >= 75) return 'var(--color-accent)';
                  if (score >= 50) return 'var(--color-warning)';
                  return 'var(--color-danger)';
                };

                return (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr auto',
                      borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
                      paddingBottom: '8px',
                      marginBottom: '4px',
                      fontWeight: 700,
                      fontSize: '0.75rem',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px',
                      color: 'var(--text-muted)'
                    }}>
                      <span>Factor</span>
                      <span>Points</span>
                    </div>
                    {factors.map((f, idx) => {
                      let ptsLabel = f.points >= 0 ? `+${f.points}` : `${f.points}`;
                      if (f.name === 'Base Score') ptsLabel = '50';
                      
                      const isZero = f.points === 0;
                      const color = f.name === 'Base Score' 
                        ? 'var(--text-primary)' 
                        : f.isPenalty 
                          ? (isZero ? 'var(--text-muted)' : 'var(--color-danger)') 
                          : (isZero ? 'var(--text-muted)' : 'var(--color-accent)');

                      return (
                        <div key={idx} style={{
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '4px',
                          background: 'rgba(255, 255, 255, 0.01)',
                          border: '1px solid rgba(255, 255, 255, 0.03)',
                          borderRadius: '6px',
                          padding: '8px 10px',
                        }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontWeight: 600, fontSize: '0.8rem', color: 'var(--text-primary)' }}>{f.name}</span>
                            <span style={{ fontWeight: 700, fontSize: '0.8rem', color }}>{ptsLabel}</span>
                          </div>
                          {f.explanation && (
                            <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                              {f.explanation}
                            </p>
                          )}
                        </div>
                      );
                    })}
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                      paddingTop: '8px',
                      marginTop: '4px',
                      fontWeight: 700,
                      fontSize: '0.85rem'
                    }}>
                      <span style={{ color: 'var(--text-primary)' }}>Total Credibility Score</span>
                      <span style={{ color: getCredColor(breakdown.total_score || credibilityScore) }}>
                        {breakdown.total_score || credibilityScore}/100
                      </span>
                    </div>
                  </div>
                );
              } catch (e) {
                console.error("Failed to parse credibility breakdown:", e);
                return (
                  <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    Failed to parse breakdown details.
                  </p>
                );
              }
            })()}
          </div>
        )}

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

            <button 
              type="button"
              onClick={() => setShowReplyForm(!showReplyForm)}
              style={{
                background: 'none', border: 'none', cursor: 'pointer',
                color: showReplyForm ? 'var(--color-primary)' : 'var(--text-secondary)',
                display: 'flex', alignItems: 'center', gap: '4px', padding: '6px',
                transition: 'all 0.2s', borderRadius: '6px'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = 'var(--text-primary)';
                e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.03)';
              }}
              onMouseLeave={(e) => {
                if (!showReplyForm) e.currentTarget.style.color = 'var(--text-secondary)';
                e.currentTarget.style.backgroundColor = 'transparent';
              }}
              title="Reply to this argument"
            >
              <MessageSquare size={14} />
              <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>Reply</span>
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

        {/* Inline Reply Form */}
        {showReplyForm && (
          <form onSubmit={handlePostReply} style={{
            marginTop: '16px',
            paddingTop: '16px',
            borderTop: '1px solid rgba(255,255,255,0.08)',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px'
          }}>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                type="button"
                onClick={() => { setReplyStance('pro'); setReplyError(''); }}
                style={{
                  flex: 1, padding: '8px 12px', borderRadius: '6px', border: '1px solid', cursor: 'pointer',
                  backgroundColor: replyStance === 'pro' ? 'var(--color-success)' : 'rgba(16, 185, 129, 0.03)',
                  borderColor: replyStance === 'pro' ? 'rgba(52, 211, 153, 0.4)' : 'rgba(16, 185, 129, 0.12)',
                  color: replyStance === 'pro' ? '#030604' : 'var(--color-success)',
                  fontWeight: 700, fontSize: '0.75rem', textTransform: 'uppercase', transition: 'all 0.2s',
                }}
              >
                Supporting Evidence
              </button>
              <button
                type="button"
                onClick={() => { setReplyStance('con'); setReplyError(''); }}
                style={{
                  flex: 1, padding: '8px 12px', borderRadius: '6px', border: '1px solid', cursor: 'pointer',
                  backgroundColor: replyStance === 'con' ? 'var(--color-danger)' : 'rgba(248, 113, 113, 0.03)',
                  borderColor: replyStance === 'con' ? 'rgba(248, 113, 113, 0.4)' : 'rgba(248, 113, 113, 0.12)',
                  color: replyStance === 'con' ? '#030604' : 'var(--color-danger)',
                  fontWeight: 700, fontSize: '0.75rem', textTransform: 'uppercase', transition: 'all 0.2s',
                }}
              >
                Counter Evidence
              </button>
            </div>

            {replyError && (
              <div style={{
                color: 'var(--color-danger)',
                backgroundColor: 'rgba(239, 68, 68, 0.08)',
                border: '1px solid rgba(239, 68, 68, 0.2)',
                padding: '8px 12px',
                borderRadius: '6px',
                fontSize: '0.8rem',
                fontWeight: 600
              }}>
                {replyError}
              </div>
            )}

            {replyStance === 'con' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-warning)' }}>
                  Demonstrate you understand the opponent's argument (summarize it in its strongest light):
                </label>
                <textarea
                  value={replySteelmanSummary}
                  onChange={(e) => setReplySteelmanSummary(e.target.value)}
                  placeholder="Summarize opponent's position here (Steelman)..."
                  rows={2}
                  style={{
                    width: '100%',
                    background: 'rgba(0,0,0,0.2)',
                    border: '1px solid var(--glass-border)',
                    borderRadius: '8px',
                    color: 'var(--text-primary)',
                    fontSize: '0.85rem',
                    padding: '8px 12px',
                    outline: 'none',
                    resize: 'none',
                    fontFamily: 'inherit'
                  }}
                />
              </div>
            )}

            <textarea
              value={replyContent}
              onChange={(e) => setReplyContent(e.target.value)}
              placeholder={`Write your ${replyStance === 'pro' ? 'supporting evidence' : 'counter evidence'} here...`}
              rows={3}
              style={{
                width: '100%',
                background: 'rgba(0,0,0,0.2)',
                border: '1px solid var(--glass-border)',
                borderRadius: '8px',
                color: 'var(--text-primary)',
                fontSize: '0.85rem',
                padding: '10px 12px',
                outline: 'none',
                resize: 'none',
                fontFamily: 'inherit'
              }}
            />

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <input
                  type="checkbox"
                  id={`anon-reply-${arg.id}`}
                  checked={replyAnonymous}
                  onChange={(e) => setReplyAnonymous(e.target.checked)}
                  style={{ cursor: 'pointer' }}
                />
                <label htmlFor={`anon-reply-${arg.id}`} style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', cursor: 'pointer', userSelect: 'none' }}>
                  Post Anonymously 🔒
                </label>
              </div>

              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => { setShowReplyForm(false); setReplyContent(''); setReplySteelmanSummary(''); setReplyError(''); }}
                  style={{
                    background: 'none', border: 'none', color: 'var(--text-secondary)',
                    cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600, padding: '6px 12px'
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={replySubmitting || !replyContent.trim() || (replyStance === 'con' && !replySteelmanSummary.trim())}
                  style={{
                    backgroundColor: 'var(--color-primary)', border: 'none', borderRadius: '6px',
                    color: '#030604', cursor: (replyContent.trim() && (replyStance !== 'con' || replySteelmanSummary.trim())) ? 'pointer' : 'not-allowed',
                    fontSize: '0.8rem', fontWeight: 700, padding: '6px 14px',
                    opacity: (replyContent.trim() && (replyStance !== 'con' || replySteelmanSummary.trim())) ? 1 : 0.6, display: 'flex', alignItems: 'center', gap: '4px'
                  }}
                >
                  {replySubmitting ? 'Posting...' : 'Post Reply'}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

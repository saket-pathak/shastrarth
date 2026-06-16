import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { request } from '../../services/api';

export default function AiAssistantChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState(() => {
    const saved = localStorage.getItem('shastrarth_assistant_history');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // ignore
      }
    }
    return [
      {
        role: 'assistant',
        content: 'Welcome to Shastrarth! 🚀 I am your AI Concierge. I can help you learn about our logic rating, fact-checking, or direct you to any page. How can I help you today?',
      }
    ];
  });
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const messagesEndRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    localStorage.setItem('shastrarth_assistant_history', JSON.stringify(messages));
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSend = async (textToSend) => {
    const text = textToSend || inputValue;
    if (!text.trim()) return;

    if (!textToSend) {
      setInputValue('');
    }

    const newUserMessage = { role: 'user', content: text };
    setMessages(prev => [...prev, newUserMessage]);
    setIsLoading(true);

    try {
      // Keep only last 10 messages for context window efficiency
      const historyContext = messages.slice(-10).map(m => ({
        role: m.role,
        content: m.content
      }));

      const response = await request('/ai/assistant', {
        method: 'POST',
        body: JSON.stringify({
          message: text,
          history: historyContext,
          current_path: location.pathname
        })
      });

      const newBotMessage = {
        role: 'assistant',
        content: response.reply,
        navigate_to: response.navigate_to || null
      };

      setMessages(prev => [...prev, newBotMessage]);
    } catch (err) {
      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          content: 'Sorry, I encountered an issue connecting to the referee server. Please try again in a bit!'
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearHistory = () => {
    const initial = [
      {
        role: 'assistant',
        content: 'Welcome to Shastrarth! 🚀 I am your AI Concierge. I can help you learn about our logic rating, fact-checking, or direct you to any page. How can I help you today?',
      }
    ];
    setMessages(initial);
    localStorage.setItem('shastrarth_assistant_history', JSON.stringify(initial));
  };

  const handleChipClick = (label, query) => {
    handleSend(query);
  };

  const handleNavigate = (path) => {
    navigate(path);
  };

  const getPageName = (path) => {
    if (path === '/') return 'Home';
    if (path === '/topics') return 'Debate Rooms';
    if (path === '/leaderboard') return 'Leaderboard';
    if (path === '/ai-generate') return 'Debate Generator';
    if (path === '/profile') return 'Profile';
    if (path === '/activity') return 'Activity Log';
    if (path === '/dashboard') return 'Dashboard';
    return path;
  };

  return (
    <div className="shastrarth-assistant-wrapper">
      <style>{`
        .shastrarth-assistant-wrapper {
          font-family: 'Outfit', sans-serif;
        }
        .assistant-fab {
          position: fixed;
          bottom: 24px;
          right: 24px;
          width: 56px;
          height: 56px;
          border-radius: 50%;
          background: linear-gradient(135deg, var(--color-primary) 0%, #059669 100%);
          border: 1px solid rgba(52, 211, 153, 0.3);
          box-shadow: 0 4px 20px rgba(16, 185, 129, 0.3), 0 0 0 4px rgba(16, 185, 129, 0.1);
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          z-index: 1000;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          font-size: 24px;
        }
        .assistant-fab:hover {
          transform: scale(1.08) translateY(-2px);
          box-shadow: 0 6px 24px rgba(16, 185, 129, 0.45), 0 0 0 6px rgba(16, 185, 129, 0.2);
        }
        .assistant-fab.open {
          transform: rotate(90deg) scale(0.9);
          background: #1f2937;
          border-color: rgba(255, 255, 255, 0.1);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
        }
        
        .assistant-drawer {
          position: fixed;
          bottom: 96px;
          right: 24px;
          width: 380px;
          height: 550px;
          max-height: calc(100vh - 120px);
          background: var(--glass-bg);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          border: 1px solid var(--glass-border);
          border-radius: var(--radius-lg);
          box-shadow: var(--shadow-glass), var(--shadow-neon);
          display: flex;
          flex-direction: column;
          z-index: 999;
          overflow: hidden;
          transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
          opacity: 0;
          transform: translateY(20px) scale(0.95);
          pointer-events: none;
        }
        .assistant-drawer.open {
          opacity: 1;
          transform: translateY(0) scale(1);
          pointer-events: auto;
        }
        
        .assistant-header {
          padding: 16px 20px;
          background: rgba(14, 21, 16, 0.6);
          border-bottom: 1px solid var(--glass-border);
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        .assistant-title-container {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .assistant-title {
          font-size: 16px;
          font-weight: 600;
          color: var(--text-primary);
          letter-spacing: 0.5px;
        }
        .assistant-status-dot {
          width: 8px;
          height: 8px;
          background-color: var(--color-primary);
          border-radius: 50%;
          box-shadow: 0 0 8px var(--color-primary);
        }
        .assistant-header-actions {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .assistant-header-btn {
          background: transparent;
          border: none;
          color: var(--text-secondary);
          cursor: pointer;
          transition: color var(--transition-fast);
          font-size: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .assistant-header-btn:hover {
          color: var(--color-danger);
        }
        
        .assistant-chips-container {
          padding: 12px 16px;
          display: flex;
          gap: 8px;
          overflow-x: auto;
          white-space: nowrap;
          border-bottom: 1px solid rgba(16, 185, 129, 0.05);
          scrollbar-width: none; /* Firefox */
        }
        .assistant-chips-container::-webkit-scrollbar {
          display: none; /* Chrome/Safari */
        }
        .assistant-chip {
          padding: 6px 12px;
          background: rgba(16, 185, 129, 0.05);
          border: 1px solid rgba(16, 185, 129, 0.15);
          border-radius: var(--radius-full);
          color: var(--text-secondary);
          font-size: 11px;
          cursor: pointer;
          transition: all 0.2s ease;
          display: inline-block;
          font-weight: 500;
        }
        .assistant-chip:hover {
          background: rgba(16, 185, 129, 0.12);
          border-color: var(--color-primary);
          color: var(--text-primary);
        }
        
        .assistant-messages {
          flex: 1;
          padding: 20px;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        
        .assistant-bubble-wrapper {
          display: flex;
          flex-direction: column;
          max-width: 80%;
        }
        .assistant-bubble-wrapper.user {
          align-self: flex-end;
        }
        .assistant-bubble-wrapper.bot {
          align-self: flex-start;
        }
        
        .assistant-bubble {
          padding: 12px 16px;
          border-radius: var(--radius-md);
          font-size: 13.5px;
          line-height: 1.5;
          word-break: break-word;
        }
        .assistant-bubble-wrapper.user .assistant-bubble {
          background: linear-gradient(135deg, var(--color-primary) 0%, #059669 100%);
          color: white;
          border-bottom-right-radius: 2px;
          box-shadow: 0 4px 12px rgba(16, 185, 129, 0.15);
        }
        .assistant-bubble-wrapper.bot .assistant-bubble {
          background: rgba(14, 21, 16, 0.8);
          border: 1px solid rgba(16, 185, 129, 0.1);
          color: var(--text-primary);
          border-bottom-left-radius: 2px;
        }
        
        .assistant-nav-card {
          margin-top: 8px;
          padding: 10px 12px;
          background: rgba(16, 185, 129, 0.08);
          border: 1px dashed rgba(16, 185, 129, 0.25);
          border-radius: var(--radius-sm);
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .assistant-nav-card-text {
          font-size: 11px;
          color: var(--text-secondary);
        }
        .assistant-nav-btn {
          background: var(--color-primary);
          border: none;
          color: white;
          padding: 6px 12px;
          border-radius: var(--radius-sm);
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          transition: background var(--transition-fast);
        }
        .assistant-nav-btn:hover {
          background: var(--color-primary-hover);
        }
        
        .assistant-input-area {
          padding: 16px 20px;
          background: rgba(14, 21, 16, 0.6);
          border-top: 1px solid var(--glass-border);
          display: flex;
          gap: 10px;
        }
        .assistant-input {
          flex: 1;
          background: rgba(3, 6, 4, 0.7);
          border: 1px solid var(--glass-border);
          border-radius: var(--radius-sm);
          padding: 10px 14px;
          color: var(--text-primary);
          font-size: 13px;
          font-family: inherit;
          transition: border-color var(--transition-fast);
        }
        .assistant-input:focus {
          outline: none;
          border-color: var(--color-primary);
        }
        .assistant-send-btn {
          width: 38px;
          height: 38px;
          border-radius: var(--radius-sm);
          background: var(--color-primary);
          border: none;
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: background var(--transition-fast);
        }
        .assistant-send-btn:hover {
          background: var(--color-primary-hover);
        }
        .assistant-send-btn:disabled {
          background: var(--text-muted);
          cursor: not-allowed;
        }
        
        /* Loading dots animation */
        .assistant-loading-bubble {
          display: flex;
          align-items: center;
          gap: 4px;
          padding: 12px 18px;
          background: rgba(14, 21, 16, 0.8);
          border: 1px solid rgba(16, 185, 129, 0.1);
          border-radius: var(--radius-md);
          border-bottom-left-radius: 2px;
          align-self: flex-start;
        }
        .typing-dot {
          width: 6px;
          height: 6px;
          background-color: var(--text-secondary);
          border-radius: 50%;
          animation: typingPulse 1.4s infinite ease-in-out both;
        }
        .typing-dot:nth-child(1) { animation-delay: -0.32s; }
        .typing-dot:nth-child(2) { animation-delay: -0.16s; }
        @keyframes typingPulse {
          0%, 80%, 100% { transform: scale(0); opacity: 0.3; }
          40% { transform: scale(1); opacity: 1; }
        }
      `}</style>
      
      {/* Floating Action Button */}
      <button 
        className={`assistant-fab ${isOpen ? 'open' : ''}`}
        onClick={() => setIsOpen(!isOpen)}
        title="Open AI Concierge Guide"
      >
        {isOpen ? '✕' : '💬'}
      </button>
      
      {/* Chat Drawer */}
      <div className={`assistant-drawer ${isOpen ? 'open' : ''}`}>
        {/* Header */}
        <div className="assistant-header">
          <div className="assistant-title-container">
            <span className="assistant-status-dot"></span>
            <span className="assistant-title">Shastrarth AI Guide</span>
          </div>
          <div className="assistant-header-actions">
            <button 
              className="assistant-header-btn" 
              onClick={clearHistory}
              title="Clear Conversation History"
            >
              🧹 Clear
            </button>
          </div>
        </div>
        
        {/* Suggestion Chips */}
        <div className="assistant-chips-container">
          <button 
            className="assistant-chip"
            onClick={() => handleChipClick('🧭 Navigation Guide', 'Where can I go on this platform?')}
          >
            🧭 Navigation Guide
          </button>
          <button 
            className="assistant-chip"
            onClick={() => handleChipClick('🛡️ Fact-Checking', 'Explain the AI fact-checking feature')}
          >
            🛡️ Fact-Checking
          </button>
          <button 
            className="assistant-chip"
            onClick={() => handleChipClick('🔒 Anonymity', 'How does anonymous posting work?')}
          >
            🔒 Anonymity System
          </button>
          <button 
            className="assistant-chip"
            onClick={() => handleChipClick('🏆 Leaderboard', 'How do leaderboard points work?')}
          >
            🏆 Reputation Rules
          </button>
        </div>
        
        {/* Messages Log */}
        <div className="assistant-messages">
          {messages.map((msg, index) => (
            <div key={index} className={`assistant-bubble-wrapper ${msg.role === 'user' ? 'user' : 'bot'}`}>
              <div className="assistant-bubble">
                {msg.content}
              </div>
              {msg.role === 'assistant' && msg.navigate_to && (
                <div className="assistant-nav-card">
                  <span className="assistant-nav-card-text">
                    You can easily relocate to this feature page:
                  </span>
                  <button 
                    className="assistant-nav-btn"
                    onClick={() => handleNavigate(msg.navigate_to)}
                  >
                    Go to {getPageName(msg.navigate_to)} 🚀
                  </button>
                </div>
              )}
            </div>
          ))}
          {isLoading && (
            <div className="assistant-loading-bubble">
              <span className="typing-dot"></span>
              <span className="typing-dot"></span>
              <span className="typing-dot"></span>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
        
        {/* Input area */}
        <form 
          className="assistant-input-area"
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
        >
          <input 
            type="text"
            className="assistant-input"
            placeholder="Ask AI Guide anything..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            disabled={isLoading}
          />
          <button 
            type="submit"
            className="assistant-send-btn"
            disabled={isLoading || !inputValue.trim()}
          >
            ➔
          </button>
        </form>
      </div>
    </div>
  );
}

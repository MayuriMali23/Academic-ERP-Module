import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MessageSquare, X, Send, Bot, ExternalLink, Sparkles, 
  AlertTriangle, Calendar, DollarSign, ClipboardList, FileText 
} from 'lucide-react';
import { chatbotApi } from '../../api';
import { useNavigate } from 'react-router-dom';

export default function ChatbotWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { 
      role: 'bot', 
      content: "Hello! 👋 I'm your CIMDR intelligent academic assistant. How can I help you today?", 
      suggestions: [
        '📊 Attendance percentage', 
        '📝 Show my internal marks', 
        '💡 Which subjects are weak?', 
        '💰 Fee deadlines & reminders', 
        '📅 Timetable information', 
        '✍️ Exam schedules', 
        '📢 Notice announcements', 
        '📄 Bonafide/LC request status',
        '📝 Do I have pending assignments?'
      ] 
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async (text = input) => {
    const msg = text.trim();
    if (!msg || loading) return;

    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: msg }]);
    setLoading(true);

    try {
      const res = await chatbotApi.chat(msg);
      const { data } = res;
      
      setMessages(prev => [...prev, { 
        role: 'bot', 
        content: data.message || "I'm sorry, I couldn't find a response for that query.", 
        suggestions: data.suggestions,
        action: data.action 
      }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'bot', content: "Sorry, I'm having trouble connecting to the CIMDR server right now. Please try again in a moment." }]);
    } finally {
      setLoading(false);
    }
  };

  const handleAction = (action) => {
    if (action.type === 'navigate') {
      navigate(action.link);
      setIsOpen(false);
    }
  };

  // Simple, powerful inline renderer for bold markdown (**text**), alert warning lines, and custom emoji tags
  const renderMessageContent = (content) => {
    if (!content) return null;
    return content.split('\n').map((line, idx) => {
      // Find if line is a warning or alert
      const isWarning = line.includes('⚠️') || line.includes('🚨') || line.includes('❌') || line.includes('critically low');
      const isHeader = line.startsWith('📊') || line.startsWith('📝') || line.startsWith('💡') || line.startsWith('💰') || line.startsWith('📅') || line.startsWith('✍️') || line.startsWith('📢') || line.startsWith('📄') || line.startsWith('🚨') || line.startsWith('🎓');
      
      // Parse **bold** parts
      const parts = line.split(/(\*\*[^*]+\*\*)/g);
      const parsedLine = parts.map((part, pidx) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return <strong key={pidx} style={{ fontWeight: 700, color: 'var(--foreground)' }}>{part.slice(2, -2)}</strong>;
        }
        return part;
      });

      return (
        <div 
          key={idx} 
          style={{ 
            marginTop: idx === 0 ? 0 : 6,
            lineHeight: 1.6,
            fontSize: '13px',
            color: 'var(--foreground)',
            fontWeight: isHeader ? 600 : 400,
            background: isWarning ? 'rgba(239, 68, 68, 0.08)' : 'transparent',
            padding: isWarning ? '6px 10px' : '0px',
            borderRadius: isWarning ? '8px' : '0px',
            borderLeft: isWarning ? '3px solid var(--destructive)' : 'none',
            display: 'flex',
            flexDirection: 'column'
          }}
        >
          <span>{parsedLine}</span>
        </div>
      );
    });
  };

  return (
    <div style={{ position: 'fixed', bottom: 24, right: 24, zIndex: 1000, fontFamily: "'Inter', sans-serif" }}>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.85, transformOrigin: 'bottom right' }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.85 }}
            transition={{ type: 'spring', damping: 20, stiffness: 260 }}
            style={{
              position: 'absolute', bottom: 76, right: 0, width: 380, height: 530,
              background: 'rgba(255, 255, 255, 0.85)',
              backdropFilter: 'blur(20px) saturate(180%)',
              WebkitBackdropFilter: 'blur(20px) saturate(180%)',
              borderRadius: '24px', border: '1px solid rgba(255, 255, 255, 0.4)',
              boxShadow: '0 20px 50px rgba(0, 0, 0, 0.15)', display: 'flex', flexDirection: 'column',
              overflow: 'hidden', zIndex: 1001
            }}
          >
            {/* Header with high-end premium gradient */}
            <div style={{ 
              background: 'linear-gradient(135deg, hsl(221, 83%, 53%) 0%, hsl(262, 83%, 58%) 100%)', 
              padding: '18px 24px', 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center', 
              color: '#fff',
              boxShadow: '0 4px 12px rgba(0,0,0,0.05)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ 
                  width: 38, 
                  height: 38, 
                  borderRadius: '12px', 
                  background: 'rgba(255,255,255,0.2)', 
                  backdropFilter: 'blur(4px)',
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center' 
                }}>
                  <Bot size={22} className="text-white animate-pulse" />
                </div>
                <div>
                  <h4 style={{ fontSize: '15px', fontWeight: 700, margin: 0, letterSpacing: '-0.3px', display: 'flex', alignItems: 'center', gap: 6 }}>
                    CIMDR Assistant <Sparkles size={13} style={{ fill: '#ffe066', stroke: '#ffe066' }} />
                  </h4>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 2 }}>
                    <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#4ade80', boxShadow: '0 0 8px #4ade80' }} />
                    <span style={{ fontSize: '11px', opacity: 0.9, fontWeight: 500 }}>Intelligent ERP Copilot</span>
                  </div>
                </div>
              </div>
              <button 
                onClick={() => setIsOpen(false)} 
                style={{ 
                  background: 'rgba(255,255,255,0.15)', 
                  border: 'none', 
                  color: '#fff', 
                  cursor: 'pointer', 
                  padding: 6, 
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'all 0.2s'
                }}
                onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.3)'}
                onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.15)'}
              >
                <X size={16} />
              </button>
            </div>

            {/* Chat message body with refined glass overlay */}
            <div 
              ref={scrollRef} 
              style={{ 
                flex: 1, 
                padding: '20px 24px', 
                overflowY: 'auto', 
                display: 'flex', 
                flexDirection: 'column', 
                gap: 16,
                backgroundColor: 'rgba(247, 249, 252, 0.4)'
              }}
            >
              {messages.map((m, i) => (
                <div key={i} style={{ alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start', maxWidth: '85%' }}>
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ duration: 0.25 }}
                    style={{ 
                      padding: '12px 16px', 
                      borderRadius: '20px', 
                      fontSize: '13.5px',
                      background: m.role === 'user' 
                        ? 'linear-gradient(135deg, hsl(221, 83%, 53%) 0%, hsl(210, 83%, 50%) 100%)' 
                        : 'var(--card)',
                      color: m.role === 'user' ? '#fff' : 'var(--foreground)',
                      boxShadow: '0 4px 15px rgba(0,0,0,0.03)',
                      border: m.role === 'user' ? 'none' : '1px solid var(--border)',
                      borderBottomRightRadius: m.role === 'user' ? 4 : 20,
                      borderBottomLeftRadius: m.role === 'bot' ? 4 : 20,
                    }}
                  >
                    {renderMessageContent(m.content)}
                    
                    {m.action && (
                      <button 
                        onClick={() => handleAction(m.action)}
                        style={{ 
                          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 12, width: '100%',
                          padding: '10px', borderRadius: '12px', border: 'none', cursor: 'pointer',
                          background: m.role === 'user' ? 'rgba(255,255,255,0.25)' : 'hsl(221, 83%, 53%)',
                          color: '#fff', fontSize: '12px', fontWeight: 600,
                          boxShadow: '0 4px 10px rgba(0,0,0,0.1)',
                          transition: 'all 0.2s'
                        }}
                        onMouseOver={(e) => e.currentTarget.style.filter = 'brightness(1.1)'}
                        onMouseOut={(e) => e.currentTarget.style.filter = 'none'}
                      >
                        <ExternalLink size={13} /> View Portal Details
                      </button>
                    )}
                  </motion.div>

                  {m.suggestions && m.suggestions.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
                      {m.suggestions.map((s, idx) => (
                        <motion.button
                          key={idx}
                          whileHover={{ scale: 1.04, backgroundColor: 'rgba(221, 83, 53, 0.08)' }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => handleSend(s.replace(/^[^\w]*/, '').trim())} // Remove emojis from front of suggestions when clicking to query
                          style={{
                            padding: '8px 14px', 
                            borderRadius: '16px', 
                            border: '1px solid rgba(221, 83, 53, 0.2)',
                            background: '#fff', 
                            color: 'hsl(221, 83%, 53%)', 
                            fontSize: '11.5px',
                            fontWeight: 600, 
                            cursor: 'pointer',
                            boxShadow: '0 2px 6px rgba(0,0,0,0.02)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 4
                          }}
                        >
                          {s}
                        </motion.button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              {loading && (
                <div style={{ alignSelf: 'flex-start', background: 'var(--card)', padding: '12px 18px', borderRadius: '20px', borderBottomLeftRadius: 4, border: '1px solid var(--border)', boxShadow: '0 4px 15px rgba(0,0,0,0.02)' }}>
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                    <span style={{ fontSize: '11px', color: 'var(--muted-fg)', fontWeight: 500, marginRight: 4 }}>CIMDR AI is thinking</span>
                    <motion.div animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 0.8, delay: 0 }} style={{ width: 5, height: 5, borderRadius: '50%', background: 'hsl(221, 83%, 53%)' }} />
                    <motion.div animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 0.8, delay: 0.15 }} style={{ width: 5, height: 5, borderRadius: '50%', background: 'hsl(262, 83%, 58%)' }} />
                    <motion.div animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 0.8, delay: 0.3 }} style={{ width: 5, height: 5, borderRadius: '50%', background: 'hsl(221, 83%, 53%)' }} />
                  </div>
                </div>
              )}
            </div>

            {/* Input footer container */}
            <div style={{ padding: '14px 20px', borderTop: '1px solid var(--border)', background: '#fff' }}>
              <form 
                onSubmit={(e) => { e.preventDefault(); handleSend(); }}
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: 8, 
                  background: 'var(--secondary)', 
                  borderRadius: '16px', 
                  padding: '4px 6px 4px 12px', 
                  border: '1px solid var(--border)',
                  boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.01)'
                }}
              >
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask CIMDR AI helper..."
                  style={{ 
                    flex: 1, 
                    background: 'none', 
                    border: 'none', 
                    padding: '8px 0', 
                    fontSize: '13px', 
                    color: 'var(--foreground)', 
                    outline: 'none',
                    fontFamily: 'inherit'
                  }}
                />
                <motion.button 
                  type="submit"
                  disabled={!input.trim() || loading}
                  whileHover={{ scale: input.trim() ? 1.05 : 1 }}
                  whileTap={{ scale: input.trim() ? 0.95 : 1 }}
                  style={{ 
                    width: 36, 
                    height: 36, 
                    borderRadius: '12px', 
                    border: 'none',
                    background: input.trim() 
                      ? 'linear-gradient(135deg, hsl(221, 83%, 53%) 0%, hsl(262, 83%, 58%) 100%)' 
                      : 'var(--muted)',
                    color: input.trim() ? '#fff' : 'var(--muted-fg)', 
                    cursor: input.trim() ? 'pointer' : 'default', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    boxShadow: input.trim() ? '0 4px 10px rgba(0,0,0,0.1)' : 'none',
                    transition: 'all 0.2s'
                  }}
                >
                  <Send size={15} />
                </motion.button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Launcher Button with dynamic hover trigger effects */}
      <motion.button
        animate={{ y: [0, -8, 0] }}
        transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
        whileHover={{ scale: 1.06, boxShadow: '0 12px 28px rgba(37, 99, 235, 0.4)' }}
        whileTap={{ scale: 0.94 }}
        onClick={() => setIsOpen(!isOpen)}
        style={{
          width: 60, height: 60, borderRadius: '50%', 
          background: 'linear-gradient(135deg, hsl(221, 83%, 53%) 0%, hsl(262, 83%, 58%) 100%)',
          color: '#fff', border: 'none', cursor: 'pointer', 
          boxShadow: '0 8px 24px rgba(37, 99, 235, 0.25)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative'
        }}
      >
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.div key="close" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.2 }}>
              <X size={26} />
            </motion.div>
          ) : (
            <motion.div key="chat" initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0, opacity: 0 }} transition={{ duration: 0.2 }} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <MessageSquare size={26} />
              {/* Intelligent Notification Dot */}
              <span style={{
                position: 'absolute', top: -1, right: -1,
                width: 14, height: 14, borderRadius: '50%',
                background: '#ff4d4d', border: '2px solid #fff',
                boxShadow: '0 0 6px #ff4d4d'
              }} />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.button>
    </div>
  );
}

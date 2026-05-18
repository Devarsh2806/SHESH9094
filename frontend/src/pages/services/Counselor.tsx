import { useState, useRef, useEffect } from 'react';
import { Network, Send, Orbit, Sparkles, Brain, Zap } from 'lucide-react';
import AppLayout from '../../components/layout/AppLayout';
import { api } from '../../api/client';

interface Message {
  sender: 'Oracle' | 'User';
  text: string;
  timestamp: Date;
}

export default function Counselor() {
  const [messages, setMessages] = useState<Message[]>([
    { 
      sender: 'Oracle', 
      text: 'I am the SHESH Oracle. Input your career query regarding the current news ecosystem to initiate telemetry.',
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg = input;
    setMessages(prev => [...prev, { sender: 'User', text: userMsg, timestamp: new Date() }]);
    setInput('');
    setLoading(true);

    try {
      // Handshake with the stabilized backend counselor node
      const res = await api.intelligence.chat(userMsg); 
      setMessages(prev => [...prev, { sender: 'Oracle', text: res.reply, timestamp: new Date() }]);
    } catch {
      setMessages(prev => [...prev, { sender: 'Oracle', text: 'Neural link disconnected. Rebooting parameters.', timestamp: new Date() }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto h-[calc(100vh-180px)] flex flex-col gap-6">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 glass-card p-6 border-l-4 border-indigo-500">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 glow-indigo">
              <Orbit className="animate-[spin_8s_linear_infinite]" size={24} />
            </div>
            <div>
              <h1 className="text-2xl font-bold flex items-center gap-2">
                Career Counselor
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">ORACLE NODE</span>
              </h1>
              <p className="text-sm text-[hsl(var(--text-muted))]">AI-Driven Path Calibration & Geopolitical Contextualization</p>
            </div>
          </div>
          <div className="flex gap-2">
            <div className="px-4 py-2 rounded-xl bg-[hsl(var(--bg-elevated))] border border-[hsl(var(--border-subtle))] flex items-center gap-2">
              <Brain size={14} className="text-indigo-400" />
              <span className="text-xs font-semibold">Active Inference</span>
            </div>
          </div>
        </div>

        {/* Chat Area */}
        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto pr-4 space-y-6 no-scrollbar mask-fade-top"
        >
          {messages.map((msg, i) => (
            <div 
              key={i} 
              className={`flex items-start gap-4 ${msg.sender === 'User' ? 'flex-row-reverse animate-slide-in-right' : 'animate-slide-in-left'}`}
            >
              <div className={`w-8 h-8 rounded-lg shrink-0 flex items-center justify-center border ${
                msg.sender === 'User' 
                  ? 'bg-indigo-500 text-white border-indigo-400' 
                  : 'bg-[hsl(var(--bg-elevated))] border-[hsl(var(--border-subtle))] text-indigo-400'
              }`}>
                {msg.sender === 'User' ? 'U' : <Network size={16} />}
              </div>
              <div className={`group relative max-w-[80%] p-5 rounded-2xl border transition-all ${
                msg.sender === 'User'
                  ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-100 rounded-tr-none'
                  : 'bg-[hsl(var(--bg-elevated))] border-[hsl(var(--border-subtle))] text-[hsl(var(--text-primary))] rounded-tl-none shadow-sm'
              }`}>
                <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                <span className={`absolute -bottom-5 text-[9px] font-bold uppercase tracking-wider text-[hsl(var(--text-muted))] opacity-0 group-hover:opacity-100 transition-opacity ${
                  msg.sender === 'User' ? 'right-0' : 'left-0'
                }`}>
                  {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
                {msg.sender === 'Oracle' && (
                  <Sparkles className="absolute -top-1.5 -right-1.5 text-indigo-400/50" size={14} />
                )}
              </div>
            </div>
          ))}
          
          {loading && (
            <div className="flex items-start gap-4 animate-pulse">
              <div className="w-8 h-8 rounded-lg bg-[hsl(var(--bg-elevated))] border border-[hsl(var(--border-subtle))] flex items-center justify-center text-indigo-400">
                <Network size={16} />
              </div>
              <div className="p-5 rounded-2xl bg-[hsl(var(--bg-elevated))] border border-[hsl(var(--border-subtle))] flex gap-1.5 items-center">
                <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce"></div>
                <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce [animation-delay:0.4s]"></div>
              </div>
            </div>
          )}
        </div>

        {/* Input Section */}
        <div className="glass-card p-4 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-0.5 bg-linear-to-r from-transparent via-indigo-500/50 to-transparent"></div>
          <form onSubmit={handleSend} className="relative flex items-center gap-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Calibrate your career trajectory..."
              className="flex-1 bg-[hsl(var(--bg-elevated))] border border-[hsl(var(--border-subtle))] rounded-xl px-5 py-3.5 text-sm focus:border-indigo-500/50 outline-none transition-all focus:shadow-[0_0_20px_rgba(99,102,241,0.1)]"
              disabled={loading}
            />
            <button 
              type="submit" 
              disabled={loading || !input.trim()}
              className="w-12 h-12 rounded-xl bg-indigo-500 text-white flex items-center justify-center hover:bg-indigo-400 transition-colors disabled:opacity-50 disabled:hover:scale-100 active:scale-95 shadow-lg shadow-indigo-500/20"
            >
              <Send size={18} />
            </button>
          </form>
          <div className="mt-3 flex items-center gap-4">
            <div className="flex items-center gap-1.5 text-[10px] text-[hsl(var(--text-muted))] uppercase font-bold tracking-widest">
              <Zap size={10} className="text-amber-400" />
              Diamond Tier Active
            </div>
            <div className="text-[10px] text-[hsl(var(--text-muted))] uppercase font-bold tracking-widest">
              Context: Upsc Civil Services
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

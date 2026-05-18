import { useState, useRef, useEffect } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import AppLayout from '../../components/layout/AppLayout';
import {
  Brain, Send, Mic, Paperclip,
  Maximize2, Copy, RotateCcw,
  Target, Globe, Shield, MessageSquare
} from 'lucide-react';
import { api } from '../../api/client';
import toast from 'react-hot-toast';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  type?: 'text' | 'analysis' | 'summary' | 'qa';
  metadata?: Record<string, unknown>;
}

const SUGGESTIONS = [
  { icon: '📝', text: 'Summarize today\'s top 5 news' },
  { icon: '⚖️', text: 'Explain the Electoral Bonds judgment' },
  { icon: '🚀', text: 'Impact of Gaganyaan on India\'s space economy' },
  { icon: '📊', text: 'Draft a model answer for GS3 Economy' },
];

export default function AIAssistant() {
  const { user } = useSelector((s: RootState) => s.auth);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: `Hello ${user?.full_name?.split(' ')[0] || 'Aspirant'}! I'm your SHESH9094 Research Assistant. I have access to over 500+ news sources and 10 years of UPSC PYQs. How can I help you today?`,
      timestamp: new Date().toLocaleTimeString(),
      type: 'text'
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const msgCounter = useRef(0);

  const lastUserMessage = messages.filter(m => m.role === 'user').slice(-1)[0]?.content || '';

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text).then(() => toast.success('Copied to clipboard!'));
  };

  const handleRetry = () => {
    if (lastUserMessage) handleSend(lastUserMessage);
    else toast('Nothing to retry yet.', { icon: 'ℹ️' });
  };

  const generateId = () => {
    msgCounter.current += 1;
    return `msg-${msgCounter.current}`;
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = async (text: string) => {
    if (!text.trim()) return;

    const userMsg: Message = {
      id: generateId(),
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      const data = await api.ai.chat(text);

      const aiMsg: Message = {
        id: generateId(),
        role: 'assistant',
        content: data.reply,
        timestamp: new Date().toLocaleTimeString(),
        type: 'analysis'
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch {
      toast.error("AI Neural Handshake failed.");
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <AppLayout>
      <div className="flex flex-col h-[calc(100vh-140px)] max-w-5xl mx-auto glass-card overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[hsl(var(--border-subtle))] flex items-center justify-between bg-[hsl(var(--bg-surface))]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-500/15 border border-purple-500/25 flex items-center justify-center glow-primary">
              <Brain size={20} className="text-purple-400" />
            </div>
            <div>
              <h1 className="text-sm font-bold text-[hsl(var(--text-primary))]">Intelligence Assistant</h1>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[10px] text-[hsl(var(--text-muted))]">GPT-4o + Custom UPSC Models Active</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => { if (scrollRef.current) scrollRef.current.scrollTop = 0; toast('Scrolled to conversation start', { icon: '↑' }); }} className="p-2 rounded-lg hover:bg-[hsl(var(--bg-elevated))] text-[hsl(var(--text-muted))] transition-colors">
              <History size={16} />
            </button>
            <button onClick={() => toast('🔍 Fullscreen mode coming soon!', { icon: '🖥️' })} className="p-2 rounded-lg hover:bg-[hsl(var(--bg-elevated))] text-[hsl(var(--text-muted))] transition-colors">
              <Maximize2 size={16} />
            </button>
          </div>
        </div>

        {/* Messages */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 no-scrollbar scrolling-touch">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}>
              <div className={`max-w-[85%] flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                <div className={`w-8 h-8 rounded-lg shrink-0 flex items-center justify-center text-[10px] font-bold ${msg.role === 'user' ? 'bg-[hsl(var(--clr-primary))] text-white' : 'bg-purple-500/20 text-purple-400 border border-purple-500/30'}`}>
                  {msg.role === 'user' ? user?.full_name?.[0] : 'AI'}
                </div>
                <div className="space-y-2">
                  <div className={`p-4 rounded-2xl text-sm leading-relaxed ${msg.role === 'user' ? 'bg-[hsl(var(--clr-primary))] text-white shadow-lg' : 'bg-[hsl(var(--bg-surface))] border border-[hsl(var(--border-subtle))] text-[hsl(var(--text-secondary))] shadow-sm'}`}>
                    {msg.content.split('\n').map((line, i) => (
                      <p key={i} className={line.startsWith('**') ? 'font-bold mt-2' : line.trim().length > 0 ? 'mt-1' : 'h-2'}>
                        {line}
                      </p>
                    ))}
                  </div>
                  <div className={`flex items-center gap-3 px-1 ${msg.role === 'user' ? 'justify-end' : ''}`}>
                    <span className="text-[9px] text-[hsl(var(--text-muted))]">{msg.timestamp}</span>
                    {msg.role === 'assistant' && (
                      <div className="flex gap-2">
                        <button onClick={() => handleCopy(msg.content)} className="text-[9px] text-[hsl(var(--text-muted))] hover:text-[hsl(var(--text-primary))] flex items-center gap-1"><Copy size={10} /> Copy</button>
                        <button onClick={handleRetry} className="text-[9px] text-[hsl(var(--text-muted))] hover:text-[hsl(var(--text-primary))] flex items-center gap-1"><RotateCcw size={10} /> Retry</button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
          {isTyping && (
            <div className="flex justify-start animate-fade-in">
              <div className="max-w-[85%] flex gap-3">
                <div className="w-8 h-8 rounded-lg bg-purple-500/20 text-purple-400 border border-purple-500/30 flex items-center justify-center text-[10px] font-bold animate-pulse">
                  AI
                </div>
                <div className="p-4 rounded-2xl bg-[hsl(var(--bg-surface))] border border-[hsl(var(--border-subtle))] flex gap-1">
                  <div className="w-1.5 h-1.5 rounded-full bg-[hsl(var(--text-muted))] animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-1.5 h-1.5 rounded-full bg-[hsl(var(--text-muted))] animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-1.5 h-1.5 rounded-full bg-[hsl(var(--text-muted))] animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Suggestions Tray */}
        {messages.length < 3 && (
          <div className="px-6 pb-4 flex flex-nowrap gap-2 overflow-x-auto no-scrollbar">
            {SUGGESTIONS.map(s => (
              <button
                key={s.text}
                onClick={() => handleSend(s.text)}
                className="whitespace-nowrap px-4 py-2 rounded-xl bg-[hsl(var(--bg-elevated))] border border-[hsl(var(--border-subtle))] text-xs text-[hsl(var(--text-secondary))] hover:border-[hsl(var(--clr-primary))] transition-colors flex items-center gap-2 shrink-0"
              >
                <span>{s.icon}</span> {s.text}
              </button>
            ))}
          </div>
        )}

        {/* Input Area */}
        <div className="p-4 border-t border-[hsl(var(--border-subtle))] bg-[hsl(var(--bg-surface))]">
          <div className="relative group">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
              <button onClick={() => toast('📎 Attach file — document analysis is coming soon!', { icon: '📎' })} className="p-1.5 rounded-lg text-[hsl(var(--text-muted))] hover:bg-[hsl(var(--bg-elevated))] hover:text-[hsl(var(--text-primary))] transition-colors">
                <Paperclip size={16} />
              </button>
            </div>
            <textarea
              className="w-full bg-[hsl(var(--bg-elevated))] border border-[hsl(var(--border-subtle))] rounded-2xl pl-12 pr-28 py-3 text-sm focus:ring-2 focus:ring-[hsl(var(--clr-primary)/0.2)] focus:border-[hsl(var(--clr-primary))] outline-none min-h-13 max-h-32 resize-none transition-all"
              placeholder="Ask anything about current affairs or UPSC syllabus..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend(input);
                }
              }}
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
              <button onClick={() => toast('🎤 Voice input — coming soon! Press Enter to send text now.', { icon: '🎤' })} className="p-1.5 rounded-lg text-[hsl(var(--text-muted))] hover:bg-[hsl(var(--bg-elevated))] hover:text-[hsl(var(--text-primary))] transition-colors">
                <Mic size={16} />
              </button>
              <button
                onClick={() => handleSend(input)}
                className={`p-2 rounded-xl shadow-lg transition-all ${input.trim() ? 'bg-[hsl(var(--clr-primary))] text-white' : 'bg-[hsl(var(--bg-elevated))] text-[hsl(var(--text-muted))] grayscale pointer-events-none'}`}
              >
                <Send size={16} />
              </button>
            </div>
          </div>
          <div className="mt-2 flex items-center justify-center gap-4">
            <div className="flex items-center gap-1.5 text-[9px] text-[hsl(var(--text-muted))]">
              <Globe size={10} /> Web Search On
            </div>
            <div className="flex items-center gap-1.5 text-[9px] text-[hsl(var(--text-muted))]">
              <Target size={10} /> UPSC Context On
            </div>
            <div className="flex items-center gap-1.5 text-[9px] text-[hsl(var(--text-muted))]">
              <Shield size={10} /> Trust Filter On
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

function History({ size, className }: { size?: number, className?: string }) {
  return <MessageSquare size={size} className={className} />;
}

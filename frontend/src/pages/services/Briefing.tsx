import { useState, useRef } from 'react';
import { Headphones, Play, Pause, Download, Volume2, Radio, Sparkles, Mic2, AlertCircle } from 'lucide-react';
import AppLayout from '../../components/layout/AppLayout';
import { api } from '../../api/client';
import { motion, AnimatePresence } from 'framer-motion';

export default function Briefing() {
  const [text, setText] = useState('');
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const handleGenerate = async () => {
    if (!text.trim() || loading) return;
    setLoading(true);
    setAudioUrl(null);
    try {
      const res = await api.media.generateBriefing(text);
      setAudioUrl(res.audio_url);
    } catch (err) {
      console.error('Audio Synthesis Failure:', err);
    } finally {
      setLoading(false);
    }
  };

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Header Node */}
        <div className="flex flex-col md:flex-row items-center gap-6 glass-card p-10 bg-linear-to-br from-orange-500/10 to-transparent border-orange-500/20">
          <div className="w-24 h-24 rounded-3xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center text-orange-400 relative shrink-0 glow-orange">
            <Radio size={48} className="animate-pulse" />
            <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center border-4 border-[hsl(var(--bg-base))]">
              <div className="w-1.5 h-1.5 rounded-full bg-white animate-ping"></div>
            </div>
          </div>
          <div className="text-center md:text-left space-y-2">
            <h1 className="text-4xl font-black tracking-tight text-[hsl(var(--text-primary))]">Intelligence Pod</h1>
            <p className="text-[hsl(var(--text-secondary))] font-light leading-relaxed">
              Synthesizing critical news artifacts into high-fidelity audio briefings. 
              Ideal for deep ingestion during transit or high-focus transition periods.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Controls Section */}
          <div className="md:col-span-2 space-y-6">
            <div className="surface-card p-6 space-y-4">
              <div className="flex items-center justify-between mb-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-[hsl(var(--text-muted))] flex items-center gap-2">
                  <Mic2 size={12} className="text-orange-400" />
                  Text to Ingest
                </label>
                <div className="text-[9px] font-bold text-orange-400">{text.length} / 5000 chars</div>
              </div>
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Paste the intelligence artifact here to generate a briefing..."
                className="w-full h-64 bg-[hsl(var(--bg-elevated))] border border-[hsl(var(--border-subtle))] rounded-2xl p-6 text-sm focus:border-orange-500/50 outline-none transition-all resize-none placeholder:text-[hsl(var(--text-muted))/50]"
              />
              <button
                onClick={handleGenerate}
                disabled={!text.trim() || loading}
                className="w-full btn-primary py-4 bg-orange-500 hover:bg-orange-600 border-orange-400 shadow-orange-500/20 flex items-center justify-center gap-3"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    Synthesizing Neural Node...
                  </>
                ) : (
                  <>
                    <Sparkles size={18} />
                    Generate Audio Briefing
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Player Section */}
          <div className="space-y-6">
            <div className="surface-card p-8 h-full flex flex-col items-center justify-center text-center relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-b from-orange-500/[0.03] to-transparent pointer-events-none"></div>
              
              <AnimatePresence mode="wait">
                {audioUrl ? (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="space-y-8 w-full"
                  >
                    <div className="relative mx-auto w-32 h-32 rounded-full bg-[hsl(var(--bg-elevated))] border border-[hsl(var(--border-subtle))] flex items-center justify-center">
                      <Volume2 size={40} className={`text-orange-400 ${isPlaying ? 'animate-pulse' : ''}`} />
                      {isPlaying && (
                        <div className="absolute inset-0 rounded-full border-2 border-orange-500/50 animate-[ping_2s_infinite]"></div>
                      )}
                    </div>
                    
                    <div className="space-y-4">
                      <h3 className="font-bold text-lg">Briefing Ready</h3>
                      <div className="flex flex-col gap-3">
                        <button 
                          onClick={togglePlay}
                          className="w-full py-4 rounded-2xl bg-orange-500 text-white font-bold flex items-center justify-center gap-3 hover:scale-105 active:scale-95 transition-all shadow-xl shadow-orange-500/30"
                        >
                          {isPlaying ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" />}
                          {isPlaying ? 'Pause Briefing' : 'Start Ingestion'}
                        </button>
                        <a 
                          href={audioUrl} 
                          download="briefing.mp3"
                          className="w-full py-3 rounded-2xl bg-[hsl(var(--bg-elevated))] border border-[hsl(var(--border-subtle))] text-[hsl(var(--text-muted))] hover:text-white font-bold text-xs uppercase tracking-widest transition-colors flex items-center justify-center gap-2"
                        >
                          <Download size={14} />
                          Download Node
                        </a>
                      </div>
                    </div>

                    <audio 
                      ref={audioRef} 
                      src={audioUrl} 
                      onEnded={() => setIsPlaying(false)}
                      className="hidden"
                    />
                  </motion.div>
                ) : (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="space-y-6 opacity-40 grayscale group-hover:grayscale-0 group-hover:opacity-100 transition-all"
                  >
                    <div className="mx-auto w-24 h-24 rounded-full border-4 border-dashed border-[hsl(var(--border-subtle))] flex items-center justify-center">
                      <Headphones size={32} className="text-[hsl(var(--text-muted))]" />
                    </div>
                    <p className="text-[10px] uppercase font-bold tracking-widest text-[hsl(var(--text-muted))]">Waiting for Ingest</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="glass-card p-5 border-amber-500/10 bg-amber-500/[0.02]">
              <div className="flex items-start gap-3">
                <AlertCircle size={16} className="text-amber-500 shrink-0 mt-0.5" />
                <p className="text-[10px] text-[hsl(var(--text-secondary))] leading-relaxed">
                  Diamond Briefing synth utilizes legal-grade neural voices. Processing speed may vary based on node depth.
                </p>
              </div>
            </div>
          </div>

        </div>

      </div>
    </AppLayout>
  );
}

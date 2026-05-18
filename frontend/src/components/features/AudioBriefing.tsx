import { useState, useRef, useEffect } from 'react';
import { Play, Pause, Volume2, X, Headphones, Sparkles, Loader2 } from 'lucide-react';
import { api } from '../../api/client';

interface AudioBriefingProps {
  onClose: () => void;
  summaryText: string;
}

export default function AudioBriefing({ onClose, summaryText }: AudioBriefingProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [loading, setLoading] = useState(true);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // ── DIAMOND POD HANDSHAKE ──
    const initAudio = async () => {
      try {
        const response = await api.media.generateBriefing(summaryText);
        setAudioUrl(response.audio_url);
        setLoading(false);
      } catch (err) {
        console.error("[AUDIO_SENSORS] Synthesis handshake failed:", err);
        onClose();
      }
    };
    initAudio();
  }, [summaryText, onClose]);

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
    <div className="fixed bottom-8 right-8 z-100 animate-in slide-in-from-bottom duration-500">
      <div className="glass-card p-6 w-80 shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-[hsl(var(--clr-primary)/0.3)] relative overflow-hidden group">
        {/* Animated background pulse */}
        <div className="absolute inset-0 bg-linear-to-br from-[hsl(var(--clr-primary)/0.05)] to-transparent pointer-events-none" />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-[hsl(var(--text-muted))] hover:text-[hsl(var(--text-primary))] transition-colors"
        >
          <X size={16} />
        </button>

        <div className="flex items-center gap-4 mb-4">
          <div className="w-12 h-12 rounded-xl bg-[hsl(var(--clr-primary)/0.1)] flex items-center justify-center relative">
            {isPlaying && (
              <span className="absolute inset-0 rounded-xl animate-ping bg-[hsl(var(--clr-primary))] opacity-20" />
            )}
            <Headphones size={24} className="text-[hsl(var(--clr-primary))]" />
          </div>
          <div>
            <h4 className="font-bold text-sm text-[hsl(var(--text-primary))]">Diamond Intelligence Pod</h4>
            <div className="flex items-center gap-1">
              <Sparkles size={10} className="text-[hsl(var(--clr-warning))]" />
              <span className="text-[10px] uppercase font-black tracking-widest text-[hsl(var(--text-muted))]">Sovereign Briefing</span>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-4">
            <Loader2 className="animate-spin text-[hsl(var(--clr-primary))] mb-2" size={24} />
            <p className="text-[10px] font-bold text-[hsl(var(--text-muted))] uppercase tracking-tighter">Calibrating Audio Matrix...</p>
          </div>
        ) : (
          <>
            {/* Visualizer Mock */}
            <div className="flex items-end justify-center gap-1 h-8 mb-4">
              {[...Array(12)].map((_, i) => (
                <div
                  key={i}
                  className={`w-1 rounded-full bg-[hsl(var(--clr-primary))] transition-all duration-300 ${isPlaying ? 'animate-pulse' : 'h-1 opacity-20'}`}
                  style={{
                    height: isPlaying ? `${20 + (i * 10) % 80}%` : '4px',
                    animationDelay: `${i * 0.1}s`
                  }}
                />
              ))}
            </div>

            <div className="flex items-center justify-between">
              <button
                onClick={togglePlay}
                className="w-12 h-12 rounded-full bg-[hsl(var(--clr-primary))] flex items-center justify-center text-white shadow-lg hover:scale-110 transition-transform"
              >
                {isPlaying ? <Pause size={20} /> : <Play size={20} fill="currentColor" />}
              </button>

              <div className="flex-1 px-4">
                <div className="h-1 w-full bg-[hsl(var(--bg-overlay))] rounded-full overflow-hidden">
                  <div className={`h-full bg-[hsl(var(--clr-primary))] transition-all duration-700 ${isPlaying ? 'w-2/3' : 'w-0'}`} />
                </div>
              </div>

              <Volume2 size={16} className="text-[hsl(var(--text-muted))]" />
            </div>

            <audio
              ref={audioRef}
              src={audioUrl || ''}
              onEnded={() => setIsPlaying(false)}
              className="hidden"
            />
          </>
        )}

        <div className="mt-4 pt-4 border-t border-[hsl(var(--border-subtle))]">
          <p className="text-[10px] text-[hsl(var(--text-muted))] italic leading-relaxed">
            "Sovereignty is the ability to filter the signal from the noise."
          </p>
        </div>
      </div>
    </div>
  );
}

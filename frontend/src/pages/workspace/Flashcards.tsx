import { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../../store';
import { reviewFlashcard } from '../../store/workspaceSlice';
import AppLayout from '../../components/layout/AppLayout';
import { Zap, CheckCircle, XCircle, Star, RotateCcw, Plus, Brain, Trophy, Flame } from 'lucide-react';
import toast from 'react-hot-toast';

type ReviewState = 'idle' | 'showing' | 'rating';

export default function Flashcards() {
  const dispatch = useDispatch();
  const { flashcards, streak } = useSelector((s: RootState) => s.workspace);
  const [mode, setMode] = useState<'list' | 'review'>('list');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [reviewState, setReviewState] = useState<ReviewState>('idle');
  const [flipped, setFlipped] = useState(false);
  const [sessionCorrect, setSessionCorrect] = useState(0);
  const [sessionTotal, setSessionTotal] = useState(0);
  const [sessionDone, setSessionDone] = useState(false);

  const dueCards = flashcards.filter(f => new Date(f.due_date) <= new Date());
  const currentCard = dueCards[currentIdx];

  const handleFlip = () => {
    setFlipped(true);
    setReviewState('rating');
  };

  const handleRate = (quality: number) => {
    if (!currentCard) return;
    dispatch(reviewFlashcard({ id: currentCard.id, quality }));
    if (quality >= 3) setSessionCorrect(p => p + 1);
    setSessionTotal(p => p + 1);
    setFlipped(false);
    setReviewState('idle');
    if (currentIdx + 1 >= dueCards.length) {
      setSessionDone(true);
    } else {
      setCurrentIdx(p => p + 1);
    }
  };

  const restartSession = () => {
    setCurrentIdx(0);
    setFlipped(false);
    setReviewState('idle');
    setSessionDone(false);
    setSessionCorrect(0);
    setSessionTotal(0);
  };

  if (mode === 'review') {
    if (sessionDone) {
      const accuracy = sessionTotal > 0 ? Math.round((sessionCorrect / sessionTotal) * 100) : 0;
      return (
        <AppLayout>
          <div className="max-w-lg mx-auto pt-16 text-center animate-scale-in">
            <div className="text-7xl mb-6">{accuracy >= 80 ? '🏆' : accuracy >= 60 ? '⭐' : '💪'}</div>
            <h2 className="text-3xl font-bold text-[hsl(var(--text-primary))] mb-2">Session Complete!</h2>
            <p className="text-[hsl(var(--text-muted))] mb-8">You reviewed {sessionTotal} cards</p>

            <div className="grid grid-cols-3 gap-4 mb-8">
              {[
                { label: 'Accuracy', value: `${accuracy}%`, color: accuracy >= 80 ? '#10B981' : '#F59E0B' },
                { label: 'Correct', value: sessionCorrect, color: '#10B981' },
                { label: 'Reviewed', value: sessionTotal, color: '#3B82F6' },
              ].map(s => (
                <div key={s.label} className="stat-card text-center">
                  <div className="text-2xl font-bold" style={{ color: s.color }}>{s.value}</div>
                  <div className="text-xs text-[hsl(var(--text-muted))] mt-1">{s.label}</div>
                </div>
              ))}
            </div>

            <div className="flex gap-3 justify-center">
              <button onClick={restartSession} className="btn-primary"><RotateCcw size={14} /> Review Again</button>
              <button onClick={() => setMode('list')} className="btn-ghost">Back to Deck</button>
            </div>
          </div>
        </AppLayout>
      );
    }

    return (
      <AppLayout>
        <div className="max-w-2xl mx-auto">
          {/* Progress */}
          <div className="flex items-center justify-between mb-6">
            <button onClick={() => setMode('list')} className="btn-ghost text-xs">← Exit</button>
            <div className="flex items-center gap-3">
              <span className="text-sm text-[hsl(var(--text-muted))]">{currentIdx + 1} / {dueCards.length}</span>
              <div className="w-32 h-1.5 rounded-full bg-[hsl(var(--bg-overlay))] overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{ width: `${((currentIdx + 1) / dueCards.length) * 100}%`, background: 'linear-gradient(90deg, hsl(var(--clr-primary)), hsl(var(--clr-secondary)))' }}
                />
              </div>
            </div>
            <div className="flex items-center gap-1 text-sm text-[hsl(var(--clr-warning))]">
              <CheckCircle size={14} className="text-emerald-400" /> {sessionCorrect}
            </div>
          </div>

          {/* Card */}
          {currentCard && (
            <div className="perspective mb-6">
              <div
                className={`relative w-full min-h-64 cursor-pointer transition-all duration-500 preserve-3d ${flipped ? 'rotate-x-180' : ''}`}
                onClick={!flipped ? handleFlip : undefined}
              >
                {/* Front */}
                <div className="glass-card p-8 min-h-64 flex flex-col items-center justify-center text-center backface-hidden absolute inset-0">
                  <div className="badge badge-muted mb-4">{currentCard.topic}</div>
                  <p className="text-lg font-semibold text-[hsl(var(--text-primary))] leading-relaxed mb-6">
                    {currentCard.front}
                  </p>
                  {!flipped && (
                    <p className="text-xs text-[hsl(var(--text-muted))] animate-pulse">Tap to reveal answer</p>
                  )}
                </div>

                {/* Back */}
                <div className="glass-card p-8 min-h-64 flex flex-col items-center justify-center text-center backface-hidden absolute inset-0 rotate-x-180 bg-[hsl(var(--clr-primary)/0.05)]">
                  <p className="text-base text-[hsl(var(--text-secondary))] leading-relaxed">
                    {currentCard.back}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Rating Buttons */}
          {reviewState === 'rating' && (
            <div className="animate-slide-up">
              <p className="text-center text-xs text-[hsl(var(--text-muted))] mb-3">How well did you know it?</p>
              <div className="grid grid-cols-4 gap-3">
                {[
                  { q: 0, label: 'Again', sub: 'Forgot', color: '#EF4444', icon: XCircle },
                  { q: 2, label: 'Hard', sub: 'Struggled', color: '#F59E0B', icon: RotateCcw },
                  { q: 3, label: 'Good', sub: 'Got it', color: '#10B981', icon: CheckCircle },
                  { q: 5, label: 'Easy', sub: 'Perfect!', color: '#8B5CF6', icon: Star },
                ].map(r => (
                  <button
                    key={r.q}
                    onClick={() => handleRate(r.q)}
                    className="p-4 rounded-2xl text-center transition-all hover:scale-105 border"
                    style={{
                      background: `${r.color}15`,
                      borderColor: `${r.color}30`,
                      color: r.color,
                    }}
                  >
                    <r.icon size={20} className="mx-auto mb-1" />
                    <div className="text-xs font-bold">{r.label}</div>
                    <div className="text-[10px] opacity-70">{r.sub}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {reviewState === 'idle' && !flipped && currentCard && (
            <div className="text-center">
              <button onClick={handleFlip} className="btn-primary py-3 px-12">
                Show Answer
              </button>
            </div>
          )}
        </div>
      </AppLayout>
    );
  }

  // LIST MODE
  return (
    <AppLayout>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-yellow-500/15 border border-yellow-500/25 flex items-center justify-center">
            <Zap size={18} className="text-yellow-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[hsl(var(--text-primary))]">Flashcards</h1>
            <p className="text-sm text-[hsl(var(--text-muted))]">SM-2 Spaced Repetition · {dueCards.length} cards due today</p>
          </div>
        </div>
        <button onClick={() => toast('✅ Create Card — type the front and back in the notes editor, then use “Generate Flashcards” from AI suggestions!', { icon: '⚡', duration: 5000 })} className="btn-primary"><Plus size={14} /> New Card</button>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total Cards', value: flashcards.length, icon: Brain, color: '#3B82F6' },
          { label: 'Due Today', value: dueCards.length, icon: Zap, color: '#F59E0B' },
          { label: 'Day Streak', value: `${streak} 🔥`, icon: Flame, color: '#EF4444' },
          { label: 'Mastered', value: flashcards.filter(f => f.repetitions >= 4).length, icon: Trophy, color: '#10B981' },
        ].map(s => (
          <div key={s.label} className="stat-card text-center">
            <s.icon size={20} className="mx-auto mb-2" style={{ color: s.color }} />
            <div className="text-xl font-bold text-[hsl(var(--text-primary))]">{s.value}</div>
            <div className="text-xs text-[hsl(var(--text-muted))] mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Start Review CTA */}
      {dueCards.length > 0 && (
        <div className="glass-card p-6 mb-6 flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-yellow-500/15 border border-yellow-500/25 flex items-center justify-center shrink-0">
            <Zap size={24} className="text-yellow-400" />
          </div>
          <div className="flex-1">
            <h3 className="font-bold text-[hsl(var(--text-primary))] mb-0.5">Ready for your daily review?</h3>
            <p className="text-sm text-[hsl(var(--text-muted))]">{dueCards.length} cards are due. Takes about {Math.ceil(dueCards.length * 0.5)} minutes.</p>
          </div>
          <button onClick={() => { setMode('review'); restartSession(); }} className="btn-primary shrink-0">
            Start Review →
          </button>
        </div>
      )}

      {/* Card List */}
      <div className="space-y-3">
        {flashcards.map(card => {
          const isDue = new Date(card.due_date) <= new Date();
          return (
            <div key={card.id} className="surface-card p-4 flex items-start gap-4">
              <div className={`w-2 h-2 rounded-full mt-2 shrink-0 ${isDue ? 'bg-yellow-400' : 'bg-emerald-400'}`} />
              <div className="flex-1">
                <p className="text-sm font-semibold text-[hsl(var(--text-primary))] mb-1">{card.front}</p>
                <p className="text-xs text-[hsl(var(--text-muted))] line-clamp-1">{card.back}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="badge badge-muted text-[9px]">{card.topic}</span>
                <span className={`badge text-[9px] ${isDue ? 'badge-warning' : 'badge-success'}`}>
                  {isDue ? 'Due' : `+${card.interval}d`}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </AppLayout>
  );
}

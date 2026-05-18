import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState, AppDispatch } from '../../store';
import { fetchTodaySpecial, fetchLiveFeed } from '../../store/newsSlice';
import AppLayout from '../../components/layout/AppLayout';
import ArticleCard from '../../components/features/ArticleCard';
import { ChevronRight, Coffee, Sparkles, BookOpen, Quote, Zap, History, Target, Globe } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function TodaysSpecial() {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useSelector((s: RootState) => s.auth);
  const { articles, todaySpecial, isLoading } = useSelector((s: RootState) => s.news);
  const { streak } = useSelector((s: RootState) => s.workspace);

  const today = new Date();
  const dateStr = today.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  useEffect(() => {
    // Always fetch fresh data — this page should always be date-accurate
    dispatch(fetchTodaySpecial());
    if (articles.length === 0) {
      dispatch(fetchLiveFeed({ country: user?.country_code || 'IN', limit: 10 }));
    }
  }, [dispatch, user?.country_code, articles.length]);

  const { history: todayHistory, article_of_the_day: articleOfDay, quote } = todaySpecial;

  // Use live quote or fallback
  const displayQuote = quote || { text: "Knowledge is power. Information is liberating.", author: "Kofi Annan" };
  // Use live article or rotating fallback
  const displayArticle = articleOfDay || { number: "Article 21", title: "Right to Life & Personal Liberty", gs: "GS2", desc: "No person shall be deprived of his life or personal liberty except according to procedure established by law." };

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10 animate-slide-up">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-500 text-xs font-bold mb-4">
            <Coffee size={14} /> Morning Intelligence Digest
          </div>
          <h1 className="text-4xl font-bold text-[hsl(var(--text-primary))] mb-2 capitalize">{dateStr}</h1>
          <p className="text-[hsl(var(--text-secondary))]">
            Live intelligence briefing{streak > 0 ? ` — Day ${streak} of your preparation` : ''}
          </p>
          <div className="flex items-center justify-center gap-2 mt-3">
            <Globe size={12} className="text-[hsl(var(--text-muted))]" />
            <span className="text-[10px] text-[hsl(var(--text-muted))] uppercase tracking-wider">
              Content tailored for {user?.country_code || 'IN'} • {new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
        </div>

        {/* Quote of the Day — LIVE from backend */}
        <div className="glass-card p-8 mb-8 text-center relative overflow-hidden group">
          <Quote className="absolute -top-4 -left-4 text-[hsl(var(--clr-primary)/0.1)] w-24 h-24 rotate-12 group-hover:rotate-0 transition-transform duration-700" />
          {isLoading && !quote ? (
            <div className="animate-pulse space-y-3">
              <div className="h-6 bg-[hsl(var(--bg-elevated))] rounded-xl mx-auto w-3/4" />
              <div className="h-4 bg-[hsl(var(--bg-elevated))] rounded-xl mx-auto w-1/4" />
            </div>
          ) : (
            <>
              <p className="text-xl font-medium text-[hsl(var(--text-primary))] italic leading-relaxed mb-4 relative z-10">
                "{displayQuote.text}"
              </p>
              <p className="text-sm text-[hsl(var(--text-muted))] uppercase tracking-widest relative z-10">— {displayQuote.author}</p>
            </>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          {/* This Day in History — LIVE from backend */}
          <div className="surface-card p-6 border-l-4 border-emerald-400">
            <h3 className="font-bold text-[hsl(var(--text-primary))] flex items-center gap-2 mb-4">
              <History size={16} className="text-emerald-400" />
              On This Day ({today.toLocaleDateString('en-IN', { day: 'numeric', month: 'long' })})
            </h3>
            {isLoading && todayHistory.length === 0 ? (
              <div className="space-y-3 animate-pulse">
                {[1, 2].map(i => <div key={i} className="h-12 bg-[hsl(var(--bg-elevated))] rounded-xl" />)}
              </div>
            ) : todayHistory.length > 0 ? (
              <div className="space-y-4">
                {todayHistory.map((evt, i) => (
                  <div key={i} className="flex gap-3">
                    <span className="text-xs font-bold text-emerald-400 font-mono shrink-0 mt-0.5">{evt.year}</span>
                    <p className="text-sm text-[hsl(var(--text-secondary))] leading-relaxed">{evt.event}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[hsl(var(--text-muted))] italic">Scanning historical records for {today.toLocaleDateString('en-IN', { month: 'long', day: 'numeric' })}...</p>
            )}
          </div>

          {/* Constitution Corner — LIVE rotating from backend */}
          <div className="surface-card p-6 border-l-4 border-blue-400">
            <h3 className="font-bold text-[hsl(var(--text-primary))] flex items-center gap-2 mb-4">
              <BookOpen size={16} className="text-blue-400" />
              Article of the Day
            </h3>
            {isLoading && !articleOfDay ? (
              <div className="space-y-3 animate-pulse">
                <div className="h-4 bg-[hsl(var(--bg-elevated))] rounded w-1/3" />
                <div className="h-6 bg-[hsl(var(--bg-elevated))] rounded w-1/2" />
                <div className="h-16 bg-[hsl(var(--bg-elevated))] rounded" />
              </div>
            ) : (
              <div className="space-y-2">
                <div className="badge badge-primary text-[10px]">Polity · {displayArticle.gs}</div>
                <h4 className="text-base font-bold text-[hsl(var(--text-primary))]">{displayArticle.number} — {displayArticle.title}</h4>
                <p className="text-sm text-[hsl(var(--text-secondary))] leading-relaxed">{displayArticle.desc}</p>
                <button
                  onClick={() => navigate('/knowledge')}
                  className="mt-2 text-xs text-blue-400 hover:underline flex items-center gap-1"
                >
                  Deep Dive Analysis <ChevronRight size={10} />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Must-Read Articles — LIVE from RSS */}
        <div className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <Target size={20} className="text-red-400" />
              <h2 className="text-xl font-bold text-[hsl(var(--text-primary))]">Must-Read for Today</h2>
            </div>
            <span className="text-xs text-[hsl(var(--text-muted))]">
              Live feed • Updated {new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
          <div className="space-y-6">
            {isLoading && articles.length === 0 ? (
              [...Array(3)].map((_, i) => (
                <div key={i} className="glass-card p-6 animate-pulse">
                  <div className="h-5 bg-[hsl(var(--bg-elevated))] rounded w-3/4 mb-3" />
                  <div className="h-4 bg-[hsl(var(--bg-elevated))] rounded w-full mb-2" />
                  <div className="h-4 bg-[hsl(var(--bg-elevated))] rounded w-2/3" />
                </div>
              ))
            ) : articles.length > 0 ? (
              articles.slice(0, 3).map(article => (
                <ArticleCard key={article.id} article={article} variant="featured" />
              ))
            ) : (
              <div className="glass-card p-8 text-center">
                <Sparkles size={24} className="mx-auto text-[hsl(var(--text-muted))] mb-3" />
                <p className="text-sm text-[hsl(var(--text-muted))]">Scanning live RSS feeds for today's intelligence...</p>
                <button onClick={() => dispatch(fetchLiveFeed({ country: user?.country_code || 'IN' }))} className="mt-4 btn-primary text-xs py-2 px-4">
                  Retry Live Fetch
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Daily Challenges */}
        <div className="glass-card p-6 mb-12">
          <h3 className="font-bold text-[hsl(var(--text-primary))] flex items-center gap-2 mb-6">
            <Zap size={18} className="text-yellow-400" />
            Your Daily Challenge
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { icon: '🧠', label: 'Flashcard Sprint', desc: 'Review due cards', to: '/workspace/flashcards' },
              { icon: '🖊️', label: 'Answer Drill', desc: '1 Question · 150 words', to: '/exam' },
              { icon: '🎧', label: 'Audio Digest', desc: 'Listen to 5m briefing', to: '/services/briefing' },
            ].map(ch => (
              <div
                key={ch.label}
                onClick={() => navigate(ch.to)}
                className="p-4 rounded-2xl bg-[hsl(var(--bg-elevated))] text-center border border-[hsl(var(--border-subtle))] group hover:border-yellow-400/50 transition-colors cursor-pointer"
              >
                <div className="text-2xl mb-2">{ch.icon}</div>
                <p className="text-xs font-bold text-[hsl(var(--text-primary))] mb-1">{ch.label}</p>
                <p className="text-[10px] text-[hsl(var(--text-muted))]">{ch.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="text-center py-10 opacity-50">
          <Sparkles size={24} className="mx-auto text-[hsl(var(--text-muted))] mb-2" />
          <p className="text-xs text-[hsl(var(--text-muted))]">Live AI intelligence — updated every session based on today's date.</p>
        </div>
      </div>
    </AppLayout>
  );
}

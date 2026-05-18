import { useState, useEffect, useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { type RootState, type AppDispatch } from '../../store';
import { fetchLiveFeed, fetchBreaking } from '../../store/newsSlice';
import AppLayout from '../../components/layout/AppLayout';
import ArticleCard from '../../components/features/ArticleCard';
import { api } from '../../api/client';
import { getLocationInfo } from '../../services/locationService';
import type { UserStats } from '../../types';
import toast from 'react-hot-toast';
import {
  Target, Brain, BookOpen,
  ChevronRight,
  Shield, Coffee, TrendingUp, Zap, Loader2
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Crown } from 'lucide-react';
import AudioBriefing from '../../components/features/AudioBriefing';

const TRENDING_TABS = ['Global', 'National', 'Exam Focus', 'Economy', 'Science', 'Defence'];

export default function Dashboard() {
  const navigate = useNavigate();
  const { user } = useSelector((s: RootState) => s.auth);
  const { articles, breakingHeadlines, isLoading: newsLoading } = useSelector((s: RootState) => s.news);
  const { flashcards } = useSelector((s: RootState) => s.workspace);
  const dispatch = useDispatch<AppDispatch>();

  const [analytics, setAnalytics] = useState<UserStats | null>(null);
  const [activeTab, setActiveTab] = useState('Global');
  const [breakingIdx, setBreakingIdx] = useState(0);
  const [showBriefing, setShowBriefing] = useState(false);
  const [digestMode, setDigestMode] = useState<'3min' | '10min'>('3min');

  const userCountry = user?.country_code || 'IN';
  const userLang = user?.preferred_language || 'English';

  const loadLiveData = useCallback(() => {
    // Map UI tabs to geographic contexts
    const countryParam = activeTab === 'National' ? userCountry : activeTab === 'Global' ? 'US' : undefined;
    const categoryParam = ['Economy', 'Science', 'Defence'].includes(activeTab) ? activeTab.toLowerCase() : undefined;
    
    dispatch(fetchLiveFeed({ 
      country: countryParam, 
      category: categoryParam,
      lang: userLang, 
      limit: 20 
    }));
    dispatch(fetchBreaking({ country: countryParam, lang: userLang }));
  }, [dispatch, userCountry, userLang, activeTab]);

  useEffect(() => {
    // ── ANALYTICS SYNC ──
    if (user) {
      api.analytics.getSummary()
        .then(data => setAnalytics(data))
        .catch(() => toast.error('Could not load analytics. Please refresh.', { id: 'analytics-error' }));
    }
  }, [user]);

  useEffect(() => {
    // ── FLASHCARDS SYNC ──
    if (user) {
      import('../../store/workspaceSlice').then(({ loadFlashcards }) => {
        dispatch(loadFlashcards());
      });
    }
  }, [dispatch, user]);

  useEffect(() => {
    // ── LIVE INTELLIGENCE SYNC — triggered by tab or user changes ──
    loadLiveData();
    // Refresh every 15 minutes
    const refreshInterval = setInterval(loadLiveData, 15 * 60 * 1000);
    return () => clearInterval(refreshInterval);
  }, [loadLiveData, activeTab]);


  // Rotate breaking news ticker (live headlines from API)
  const displayHeadlines = breakingHeadlines.length > 0 ? breakingHeadlines : ['🔴 Scanning live intelligence feed...'];
  useEffect(() => {
    const t = setInterval(() => setBreakingIdx(p => (p + 1) % displayHeadlines.length), 4000);
    return () => clearInterval(t);
  }, [displayHeadlines.length]);

  // Location-aware greeting using real system date
  const locationInfo = getLocationInfo(user?.country_code);
  const greeting = () => locationInfo.greeting;

  const handleListenToDigest = () => {
    if (!user) {
      navigate('/register');
      return;
    }
    setShowBriefing(true);
  };

  const compiledSummary = articles
    .slice(0, 5)
    .map(a => `${a.title}. ${a.smart_summary || a.ai_summary || a.summary}`)
    .join(' ');

  const dueFlashcards = flashcards.filter(f => new Date(f.due_date) <= new Date()).length;

  return (
    <AppLayout>
      {!user && (
        <div className="absolute inset-0 z-50 bg-[hsl(var(--bg-base)/0.8)] backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center">
          <div className="bg-[hsl(var(--bg-elevated))] p-10 rounded-3xl border border-[hsl(var(--border-subtle))] max-w-lg shadow-2xl relative overflow-hidden">
            <div className="absolute top-[-50%] left-[-50%] w-[200%] h-[200%] bg-blue-500/10 blur-[100px] pointer-events-none" />
            <h2 className="text-3xl font-black text-[hsl(var(--text-primary))] mb-4">Unlock Sovereign Intelligence</h2>
            <p className="text-[hsl(var(--text-muted))] mb-8 leading-relaxed">
              You are previewing the SHESH9094 Diamond AI Dashboard. To map your interests, trace credibility patterns, and activate the neural summaries, you must establish an identity.
            </p>
            <div className="flex flex-col gap-3 relative z-10">
              <button onClick={() => navigate('/register')} className="btn-primary w-full py-4 justify-center shadow-xl text-md">Begin Registration</button>
              <button onClick={() => navigate('/login')} className="btn-ghost w-full py-4 justify-center">Already have a node? Login</button>
            </div>
          </div>
        </div>
      )}

      {/* ── Breaking News Strip — LIVE from RSS ── */}
      <div className={`mb-6 flex items-center gap-4 bg-[hsl(var(--clr-danger)/0.08)] border border-[hsl(var(--clr-danger)/0.2)] rounded-2xl px-5 py-3 overflow-hidden ${!user ? 'opacity-30' : ''}`}>
        <span className="badge badge-danger shrink-0 pulse-glow text-[10px]">🔴 LIVE</span>
        <div className="flex-1 overflow-hidden">
          <p className="text-sm text-[hsl(var(--text-primary))] font-medium animate-fade-in" key={breakingIdx}>
            {displayHeadlines[breakingIdx] || '🔴 Fetching live intelligence...'}
          </p>
        </div>
        <button onClick={() => navigate('/trending')} className="shrink-0 text-xs text-[hsl(var(--clr-primary))] hover:underline flex items-center gap-1">
          All live <ChevronRight size={10} />
        </button>
      </div>

      {/* ── Diamond Upgrade Banner (Free Tier Only) ── */}
      {!user?.is_premium && (
        <div className="mb-8 p-1 rounded-3xl bg-linear-to-r from-blue-600 via-indigo-600 to-purple-600 animate-pulse-slow shadow-xl">
          <div className="bg-[hsl(var(--bg-elevated))] rounded-[calc(1.5rem-4px)] p-6 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-6 text-center md:text-left">
              <div className="w-16 h-16 rounded-2xl bg-linear-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-2xl shrink-0">
                <Crown size={32} className="text-white" />
              </div>
              <div>
                <h4 className="text-xl font-bold text-[hsl(var(--text-primary))]">Elevate to Diamond Intelligence</h4>
                <p className="text-xs text-[hsl(var(--text-muted))] mt-1">Unlock Expert GS-Papers analysis, Social Debate markers, and the full AI logic matrix.</p>
              </div>
            </div>
            <button
              onClick={() => navigate('/pricing')}
              className="w-full md:w-auto px-8 py-3 rounded-xl bg-[hsl(var(--clr-primary))] text-white font-bold hover:shadow-[0_0_20px_rgba(59,130,246,0.5)] transition-all flex items-center justify-center gap-2"
            >
              Get Diamond Access <Zap size={16} />
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-12 gap-6">

        {/* ── LEFT COLUMN (8 cols) ── */}
        <div className="col-span-12 lg:col-span-8 space-y-6">

          {/* Welcome & Smart Summary Strip */}
          <div className="glass-card p-6">
            <div className="flex items-start justify-between mb-5">
              <div>
                <p className="text-sm text-[hsl(var(--text-muted))] mb-1">
                  {locationInfo.greeting}, {locationInfo.dateString}
                </p>
                <h2 className="text-2xl font-bold text-[hsl(var(--text-primary))]">
                  {greeting()}, {(user?.full_name || 'Aspirant').split(' ')[0]} 👋
                </h2>
                <p className="text-sm text-[hsl(var(--text-secondary))] mt-1">
                  You have <strong className="text-[hsl(var(--clr-warning))]">{dueFlashcards} flashcards</strong> due today & 3 unread articles in your categories.
                </p>
              </div>
              <div className="text-right hidden sm:block">
                <div className="text-3xl font-bold gradient-text-gold">{analytics?.streak || 0} 🔥</div>
                <div className="text-xs text-[hsl(var(--text-muted))]">Day streak</div>
              </div>
            </div>

            {/* Smart Summary Strip */}
            <div className="border-t border-[hsl(var(--border-subtle))] pt-4">
              <div className="flex items-center gap-2 mb-3">
                <Brain size={14} className="text-[hsl(var(--clr-primary))]" />
                <span className="text-xs font-semibold uppercase tracking-wider text-[hsl(var(--text-muted))]">AI Morning Brief — Top 5 Developments</span>
              </div>
              <div className="space-y-2">
                {articles.slice(0, 5).map((art, i) => (
                  <div
                    key={art.id}
                    onClick={() => navigate(`/articles/${art.id}`)}
                    className="flex items-start gap-3 p-2 rounded-xl hover:bg-[hsl(var(--bg-elevated))] cursor-pointer transition-colors group"
                  >
                    <span className="text-[hsl(var(--text-muted))] text-xs font-mono shrink-0 mt-0.5">{(i + 1).toString().padStart(2, '0')}</span>
                    <p className="text-sm text-[hsl(var(--text-secondary))] flex-1 line-clamp-1 group-hover:text-[hsl(var(--text-primary))] transition-colors">{art.title}</p>
                    <span className="badge badge-muted text-[9px] shrink-0">{art.category}</span>
                  </div>
                ))}
                {articles.length === 0 && <p className="text-xs text-[hsl(var(--text-muted))] p-2 italic">Scanning intelligence nodes for fresh developments...</p>}
              </div>
            </div>
          </div>

          {/* Trending Tabs */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-[hsl(var(--text-primary))] flex items-center gap-2">
                <TrendingUp size={16} className="text-[hsl(var(--clr-primary))]" />
                Trending Now
              </h3>
              <div className="floating-tabs">
                {TRENDING_TABS.slice(0, 4).map(tab => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`floating-tab ${activeTab === tab ? 'active' : ''}`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              {newsLoading ? (
                <div className="flex items-center justify-center py-12 glass-card">
                  <Loader2 size={24} className="animate-spin text-[hsl(var(--clr-primary))]" />
                </div>
              ) : articles.length > 0 ? (
                articles.slice(0, 4).map(article => (
                  <ArticleCard key={article.id} article={article} />
                ))
              ) : (
                <div className="text-center py-12 glass-card">
                  <p className="text-sm text-[hsl(var(--text-muted))]">Scanning the intelligence horizon...</p>
                </div>
              )}
            </div>

            <button onClick={() => navigate('/explore')} className="btn-ghost w-full justify-center mt-4">
              Load more articles <ChevronRight size={14} />
            </button>
          </div>
        </div>

        {/* ── RIGHT COLUMN (4 cols) ── */}
        <div className="col-span-12 lg:col-span-4 space-y-5">

          {/* Exam Readiness */}
          <div className="stat-card">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Target size={16} className="text-[hsl(var(--clr-primary))]" />
                <span className="text-sm font-semibold text-[hsl(var(--text-primary))]">Exam Readiness</span>
              </div>
              <span className="badge badge-primary text-[10px]">UPSC 2026</span>
            </div>

            {/* Progress ring */}
            <div className="flex items-center gap-4 mb-4">
              <div className="relative w-20 h-20 shrink-0">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                  <circle cx="18" cy="18" r="15.9" fill="none" stroke="hsl(var(--bg-overlay))" strokeWidth="3" />
                  <circle
                    cx="18" cy="18" r="15.9" fill="none"
                    stroke="url(#grad)" strokeWidth="3"
                    strokeDasharray={`${analytics?.examReadinessScore || 0} ${100 - (analytics?.examReadinessScore || 0)}`}
                    strokeLinecap="round"
                  />
                  <defs>
                    <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#3B82F6" />
                      <stop offset="100%" stopColor="#8B5CF6" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  {analytics ? (
                    <span className="text-lg font-bold gradient-text">{analytics.examReadinessScore}%</span>
                  ) : (
                    <Loader2 size={16} className="animate-spin text-[hsl(var(--text-muted))]" />
                  )}
                </div>
              </div>
              <div className="flex-1">
                <p className="text-xs text-[hsl(var(--text-secondary))] mb-2">Based on your recent activity</p>
                <button onClick={() => navigate('/exam')} className="mt-2 text-xs text-[hsl(var(--clr-primary))] hover:underline flex items-center gap-1">
                  View full analysis <ChevronRight size={10} />
                </button>
              </div>
            </div>

            {/* GS Paper tabs */}
            <div className="grid grid-cols-3 gap-1.5">
              {['GS1', 'GS2', 'GS3', 'GS4', 'CSAT', 'Essay'].map((gs, i) => {
                const base = analytics?.examReadinessScore || 0;
                // Simplified view for production
                const score = base > 0 ? Math.min(98, Math.max(40, base + (i % 3 === 0 ? 5 : i % 2 === 0 ? -3 : 2))) : 0;
                return (
                  <div key={gs} className="bg-[hsl(var(--bg-elevated))] rounded-lg p-2 text-center">
                    <div className="text-[10px] text-[hsl(var(--text-muted))] mb-0.5">{gs}</div>
                    {analytics ? (
                      <div className={`text-sm font-bold ${score >= 75 ? 'text-emerald-400' : score >= 60 ? 'text-yellow-400' : 'text-red-400'}`}>
                        {score}%
                      </div>
                    ) : (
                      <div className="text-sm font-bold text-[hsl(var(--text-muted))]">-</div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Flashcards Due */}
          <div className="stat-card">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Zap size={16} className="text-yellow-400" />
                <span className="text-sm font-semibold text-[hsl(var(--text-primary))]">Flashcards Due</span>
              </div>
              <span className="text-2xl font-bold gradient-text-gold">{dueFlashcards}</span>
            </div>
            <p className="text-xs text-[hsl(var(--text-muted))] mb-3">SM-2 spaced repetition ready for review</p>
            <button onClick={() => navigate('/workspace/flashcards')} className="btn-primary w-full justify-center text-xs py-2">
              <Zap size={12} /> Start Review Session
            </button>
          </div>

          {/* AI Digest Widget */}
          <div className="stat-card">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Brain size={16} className="text-[hsl(var(--clr-primary))]" />
                <span className="text-sm font-semibold text-[hsl(var(--text-primary))]">AI Digest</span>
              </div>
              <div className="floating-tabs">
                {(['3min', '10min'] as const).map(t => (
                  <button
                    key={t}
                    onClick={() => setDigestMode(t)}
                    className={`floating-tab text-[10px] py-1 px-2 ${digestMode === t ? 'active' : ''}`}
                  >{t}</button>
                ))}
              </div>
            </div>
            <div className="space-y-2 text-xs text-[hsl(var(--text-secondary))]">
              {articles.slice(0, digestMode === '3min' ? 3 : 7).map(art => (
                <p key={art.id}>• {art.smart_summary || art.ai_summary || art.summary}</p>
              ))}
              {articles.length === 0 && <p className="opacity-50 italic">AI Intelligence nodes are calibrating...</p>}
            </div>
            <button
              onClick={handleListenToDigest}
              className="mt-3 text-xs text-[hsl(var(--clr-primary))] hover:underline flex items-center gap-1 group"
            >
              🎧 <span className="group-hover:translate-x-1 transition-transform">Listen to briefing</span> <ChevronRight size={10} />
            </button>
          </div>

          {/* Today's Special Preview */}
          <div className="stat-card cursor-pointer hover:border-[hsl(var(--clr-primary)/0.3)] transition-colors" onClick={() => navigate('/today')}>
            <div className="flex items-center gap-2 mb-3">
              <Coffee size={16} className="text-orange-400" />
              <span className="text-sm font-semibold text-[hsl(var(--text-primary))]">Today's Special</span>
              <span className="badge badge-warning text-[9px] ml-auto">{new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long' })}</span>
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex items-start gap-2">
                <span className="text-[hsl(var(--text-muted))]">🗓</span>
                <p className="text-[hsl(var(--text-secondary))]"><strong className="text-[hsl(var(--text-primary))]">Historical Context:</strong> Discover significant events that occurred on this day in history.</p>
              </div>
              <div className="flex items-start gap-2">
                <span>⚖️</span>
                <p className="text-[hsl(var(--text-secondary))]"><strong className="text-[hsl(var(--text-primary))]">Constitution:</strong> Daily constitutional node and GS-Paper relevant mappings.</p>
              </div>
            </div>
          </div>

          {/* Workspace Quick Access */}
          <div className="stat-card">
            <div className="flex items-center gap-2 mb-3">
              <BookOpen size={16} className="text-[hsl(var(--clr-accent))]" />
              <span className="text-sm font-semibold text-[hsl(var(--text-primary))]">Quick Actions</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: 'New Note', icon: '📝', to: '/workspace/notes' },
                { label: 'Mock Test', icon: '📋', to: '/exam' },
                { label: 'AI Assistant', icon: '🤖', to: '/assistant' },
                { label: 'Knowledge Map', icon: '🗺️', to: '/knowledge' },
              ].map(action => (
                <button
                  key={action.label}
                  onClick={() => navigate(action.to)}
                  className="p-3 rounded-xl bg-[hsl(var(--bg-elevated))] hover:bg-[hsl(var(--bg-overlay))] border border-[hsl(var(--border-subtle))] text-left transition-colors group"
                >
                  <span className="text-lg block mb-1">{action.icon}</span>
                  <span className="text-xs font-medium text-[hsl(var(--text-secondary))] group-hover:text-[hsl(var(--text-primary))] transition-colors">{action.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Credibility Score Distribution */}
          <div className="stat-card">
            <div className="flex items-center gap-2 mb-3">
              <Shield size={16} className="text-emerald-400" />
              <span className="text-sm font-semibold text-[hsl(var(--text-primary))]">Today's Source Quality</span>
            </div>
            <div className="space-y-2">
              {(() => {
                const high = articles.filter(a => (a.credibility || 0) >= 80).length;
                const medium = articles.filter(a => (a.credibility || 0) >= 55 && (a.credibility || 0) < 80).length;
                const low = articles.filter(a => (a.credibility || 0) > 0 && (a.credibility || 0) < 55).length;
                const total = high + medium + low;
                
                const stats = [
                  { label: 'High Credibility (80+)', pct: total ? Math.round((high/total)*100) : 0, color: '#10B981' },
                  { label: 'Medium (55–79)', pct: total ? Math.round((medium/total)*100) : 0, color: '#F59E0B' },
                  { label: 'Low (<55)', pct: total ? Math.round((low/total)*100) : 0, color: '#EF4444' },
                ];

                return total === 0 ? (
                  <p className="text-xs text-[hsl(var(--text-muted))] italic">Awaiting credibility vectors...</p>
                ) : (
                  stats.map(item => (
                    <div key={item.label}>
                      <div className="flex justify-between text-[10px] mb-1">
                        <span className="text-[hsl(var(--text-muted))]">{item.label}</span>
                        <span className="font-semibold" style={{ color: item.color }}>{item.pct}%</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-[hsl(var(--bg-overlay))] overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-1000"
                          style={{ width: `${item.pct}%`, background: item.color }}
                        />
                      </div>
                    </div>
                  ))
                );
              })()}
            </div>
          </div>
        </div>
      </div>
      {showBriefing && (
        <AudioBriefing
          summaryText={compiledSummary || "Scanning the intelligence horizon. Please wait while we calibrate your morning briefing."}
          onClose={() => setShowBriefing(false)}
        />
      )}
    </AppLayout>
  );
}

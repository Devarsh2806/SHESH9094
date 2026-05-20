import { useState, useEffect, useCallback, useMemo } from 'react';
import AppLayout from '../../components/layout/AppLayout';
import { Trophy, Globe, RefreshCw, Calendar, Zap, Medal, Target, MapPin } from 'lucide-react';
import { api } from '../../api/client';
import type { Article, SportsEvent } from '../../types';

// ─── LIVE DATE COMPUTATION ───────────────────────────────────────────────────
// NEVER hardcode dates — always derive from the real system clock
const NOW = new Date();
const CY = NOW.getFullYear();   // Current Year  → 2026


// Sports events are now loaded from API via sportsEvents state

// ─── SPORTS CATEGORIES ───────────────────────────────────────────────────────
const SPORTS_CATEGORIES = [
  { id: 'all', label: '🏆 All Sports', icon: '🏆' },
  { id: 'cricket', label: '🏏 Cricket', icon: '🏏' },
  { id: 'football', label: '⚽ Football', icon: '⚽' },
  { id: 'tennis', label: '🎾 Tennis', icon: '🎾' },
  { id: 'badminton', label: '🏸 Badminton', icon: '🏸' },
  { id: 'athletics', label: '🏃 Athletics', icon: '🏃' },
  { id: 'chess', label: '♟️ Chess', icon: '♟️' },
  { id: 'kabaddi', label: '🤼 Kabaddi', icon: '🤼' },
  { id: 'basketball', label: '🏀 Basketball', icon: '🏀' },
  { id: 'hockey', label: '🏑 Hockey', icon: '🏑' },
  { id: 'motorsport', label: '🏎️ Motorsport', icon: '🏎️' },
  { id: 'esports', label: '🎮 eSports', icon: '🎮' },
  { id: 'boxing', label: '🥊 Boxing', icon: '🥊' },
  { id: 'swimming', label: '🏊 Swimming', icon: '🏊' },
  { id: 'wrestling', label: '🤼 Wrestling', icon: '🤼' },
  { id: 'cycling', label: '🚴 Cycling', icon: '🚴' },
];

// ─── COUNTRY-SPECIFIC RECORDS ─────────────────────────────────────────────────
const RECORDS_BY_COUNTRY: Record<string, typeof RECORDS_GLOBAL> = {
  IN: [
    { athlete: 'Neeraj Chopra', sport: '🏃 Javelin', achievement: 'Olympic Gold (Tokyo 2020) & Silver (Paris 2024) · World Champion 2023', country: 'India 🇮🇳' },
    { athlete: 'PV Sindhu', sport: '🏸 Badminton', achievement: '2x Olympic Medalist · Former World No.1 · 5x World Championship medalist', country: 'India 🇮🇳' },
    { athlete: 'Virat Kohli', sport: '🏏 Cricket', achievement: `50+ international centuries · Fastest to 8,000 ODI runs · ICC Player of the Decade`, country: 'India 🇮🇳' },
    { athlete: 'Mirabai Chanu', sport: '🏋️ Weightlifting', achievement: 'Olympic Silver (Tokyo 2020) · Commonwealth Gold · World Record holder', country: 'India 🇮🇳' },
    { athlete: 'Rohit Sharma', sport: '🏏 Cricket', achievement: `Captain of Indian Cricket Team · 3 T20 World Cups | Latest: ${CY} T20 WC`, country: 'India 🇮🇳' },
    { athlete: 'Satwiksairaj Rankireddy', sport: '🏸 Badminton', achievement: 'World No. 1 Doubles · Commonwealth Gold 2022', country: 'India 🇮🇳' },
  ],
  US: [
    { athlete: 'LeBron James', sport: '🏀 Basketball', achievement: 'NBA All-time points leader · 4x NBA Champion · 4x MVP', country: 'USA 🇺🇸' },
    { athlete: 'Serena Williams', sport: '🎾 Tennis', achievement: '23 Grand Slam singles titles · Olympic Gold medalist', country: 'USA 🇺🇸' },
    { athlete: 'Simone Biles', sport: '🤸 Gymnastics', achievement: 'Most decorated gymnast ever · 37 World Championship medals', country: 'USA 🇺🇸' },
    { athlete: 'Michael Phelps', sport: '🏊 Swimming', achievement: '23 Olympic golds — most by any athlete in Olympic history', country: 'USA 🇺🇸' },
  ],
  GB: [
    { athlete: 'Andy Murray', sport: '🎾 Tennis', achievement: '3 Grand Slams · 2 Olympic golds · Former World No. 1', country: 'UK 🇬🇧' },
    { athlete: 'Mo Farah', sport: '🏃 Athletics', achievement: '4 Olympic golds (10,000m & 5,000m) · Greatest British distance runner', country: 'UK 🇬🇧' },
    { athlete: 'Jude Bellingham', sport: '⚽ Football', achievement: `Real Madrid star · England captain · ${CY} FIFA Best XI contender`, country: 'UK 🇬🇧' },
  ],
  AU: [
    { athlete: 'Ash Barty', sport: '🎾 Tennis', achievement: '3 Grand Slams · Former World No. 1 · Wimbledon champion', country: 'Australia 🇦🇺' },
    { athlete: 'Steve Smith', sport: '🏏 Cricket', achievement: 'Elite batting avg 60+ · World\'s top ranked Test batsman', country: 'Australia 🇦🇺' },
  ],
};
const RECORDS_GLOBAL = [
  { athlete: 'Novak Djokovic', sport: '🎾 Tennis', achievement: '24 Grand Slam titles · Most in Open Era history', country: 'Serbia 🇷🇸' },
  { athlete: 'Eliud Kipchoge', sport: '🏃 Marathon', achievement: 'Sub-2h marathon (1:59:40) · 2x Olympic gold · Greatest marathoner', country: 'Kenya 🇰🇪' },
  { athlete: 'Lionel Messi', sport: '⚽ Football', achievement: '8x Ballon d\'Or · FIFA World Cup 2022 winner · MLS star', country: 'Argentina 🇦🇷' },
  { athlete: 'Magnus Carlsen', sport: '♟️ Chess', achievement: 'Former World Champion (2013–2023) · Highest rated player ever (2882)', country: 'Norway 🇳🇴' },
];

const STATUS_CONFIG: Record<string, { cls: string; label: string }> = {
  live: { cls: 'bg-red-500/20 text-red-400 border border-red-500/30 animate-pulse', label: '🔴 LIVE' },
  upcoming: { cls: 'bg-blue-500/20 text-blue-400 border border-blue-500/30', label: '📅 Soon' },
  completed: { cls: 'bg-gray-500/20 text-gray-400 border border-gray-500/30', label: '✅ Done' },
};

export default function Sports() {
  const [activeCategory, setActiveCategory] = useState('all');
  const [articles, setArticles] = useState<Article[]>([]);
  const [sportsEvents, setSportsEvents] = useState<SportsEvent[]>([]);
  const [loading, setLoading] = useState(true);

  // Load live sports news
  useEffect(() => {
    setLoading(true);
    api.sports
      .getFeed()
      .then((data: { articles?: Article[] }) => {
        setArticles(data.articles || []);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  // Load sports events from API
  useEffect(() => {
    api.sports
      .getEvents()
      .then((data: { events?: Array<{
        name: string;
        sport: string;
        start?: string;
        end?: string;
        status: string;
      }> }) => {
        const events = (data.events || []).map(event => ({
          name: event.name,
          sport: event.sport,
          start: event.start || '',
          end: event.end || '',
          status: event.status
        }));
        setSportsEvents(events);
      })
      .catch(console.error);
  }, []);

  // Use stored country or detect browser timezone as proxy
  const countryCode = 'IN';
  const records = RECORDS_BY_COUNTRY[countryCode] || RECORDS_GLOBAL;

  // Filter articles based on active category
  const displayArticles = useMemo(() => {
    if (!articles || articles.length === 0) return [];
    if (activeCategory === 'all') return articles;
    return articles.filter((a: Article) => 
      a.category?.toLowerCase() === activeCategory.toLowerCase()
    );
  }, [articles, activeCategory]);

  // Filter events based on active category
  const displayEvents = useMemo(() => {
    if (!sportsEvents || sportsEvents.length === 0) return [];
    if (activeCategory === 'all') return sportsEvents;
    return sportsEvents.filter((ev: SportsEvent) =>
      ev.sport?.toLowerCase().includes(activeCategory.toLowerCase()) ||
      ev.name?.toLowerCase().includes(activeCategory.toLowerCase())
    );
  }, [sportsEvents, activeCategory]);

  // Refresh data function
  const refreshData = useCallback(async () => {
    try {
      setLoading(true);
      const [feedData, eventData] = await Promise.all([
        api.sports.getFeed(),
        api.sports.getEvents()
      ]);
      setArticles(feedData.articles || []);
      setSportsEvents(eventData.events || []);
    } catch (e) {
      console.error("Sports intelligence sync failed:", e);
    } finally {
      setLoading(false);
    }
  }, []);

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-500 text-xs font-bold mb-3">
              <Trophy size={12} /> Sports Intelligence Hub
            </div>
            <h1 className="text-3xl font-bold text-[hsl(var(--text-primary))]">Sports {CY}</h1>
            <div className="flex items-center gap-4">
              <div>
                <h1 className="text-3xl font-black text-[hsl(var(--text-primary))] mb-1">Sports Intelligence</h1>
                <div className="flex items-center gap-3 text-[hsl(var(--text-muted))] text-sm">
                  <MapPin size={10} /> {countryCode}
                </div>
                <span className="text-[10px] text-[hsl(var(--text-muted))]">
                  Updated {new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>
            <button onClick={refreshData} className="btn-ghost flex items-center gap-2 text-sm">
              <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh
            </button>
          </div>
        </div>

        {/* Live/Upcoming summary strip */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          {(['live', 'upcoming', 'completed'] as const).map(s => {
            const count = sportsEvents.filter(e => e.status === s).length;
            return (
              <div key={s} className={`glass-card p-3 text-center border ${s === 'live' ? 'border-red-500/30' : s === 'upcoming' ? 'border-blue-500/30' : 'border-gray-500/20'}`}>
                <p className={`text-xl font-black ${s === 'live' ? 'text-red-400' : s === 'upcoming' ? 'text-blue-400' : 'text-gray-400'}`}>{count}</p>
                <p className="text-[10px] text-[hsl(var(--text-muted))] capitalize font-bold">{s === 'live' ? '🔴 Live Now' : s === 'upcoming' ? '📅 Upcoming' : '✅ Completed'}</p>
              </div>
            );
          })}
        </div>

        {/* Sports Categories — Horizontal Scroll */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2 mb-8">
          {SPORTS_CATEGORIES.map(sport => (
            <button
              key={sport.id}
              onClick={() => setActiveCategory(sport.id)}
              className={`shrink-0 flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold border transition-all whitespace-nowrap ${activeCategory === sport.id
                  ? 'bg-[hsl(var(--clr-primary))] text-white border-transparent shadow-lg'
                  : 'border-[hsl(var(--border-subtle))] text-[hsl(var(--text-muted))] hover:border-[hsl(var(--clr-primary)/0.5)] bg-[hsl(var(--bg-elevated))]'
                }`}
            >
              <span>{sport.icon}</span>
              <span>{sport.label.replace(/^[^\s]+ /, '')}</span>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-12 gap-6">
          {/* Main — Live News */}
          <div className="col-span-12 lg:col-span-8 space-y-6">
            <div>
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-xl font-bold text-[hsl(var(--text-primary))] flex items-center gap-2">
                  <Zap size={18} className="text-orange-400" />
                  Live Sports News
                </h2>
                <span className="badge badge-muted text-[9px]">{displayArticles.length} articles</span>
              </div>

              {loading && displayArticles.length === 0 ? (
                <div className="space-y-4">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="glass-card p-5 animate-pulse">
                      <div className="h-5 bg-[hsl(var(--bg-elevated))] rounded w-3/4 mb-3" />
                      <div className="h-4 bg-[hsl(var(--bg-elevated))] rounded w-full mb-2" />
                      <div className="h-4 bg-[hsl(var(--bg-elevated))] rounded w-1/2" />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  {displayArticles.map(article => (
                    <div
                      key={article.id}
                      className="glass-card p-5 hover:border-[hsl(var(--clr-primary)/0.3)] cursor-pointer transition-all group"
                      onClick={() => {
                        const url = article.url || '#';
                        if (url !== '#') window.open(url, '_blank', 'noopener');
                      }}
                    >
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 rounded-xl bg-linear-to-br from-orange-500 to-red-600 flex items-center justify-center text-2xl shrink-0">
                          {activeCategory === 'cricket' ? '🏏' : activeCategory === 'football' ? '⚽' : activeCategory === 'tennis' ? '🎾' : '🏆'}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2 flex-wrap">
                            <span className="badge badge-warning text-[9px]">{typeof article.source === 'string' ? article.source : (article.source as {name?:string})?.name || 'Sports'}</span>
                            <span className="badge badge-muted text-[9px]">{article.category || 'Sports'}</span>
                            <span className="text-[10px] text-[hsl(var(--text-muted))]">
                              {(() => {
                                const raw = article.publishedAt;
                                if (!raw) return '';
                                const d = new Date(raw);
                                return isNaN(d.getTime()) ? '' : d.toLocaleString('en-IN', {
                                  hour: '2-digit', minute: '2-digit',
                                  day: 'numeric', month: 'short', year: 'numeric'
                                });
                              })()}
                            </span>
                          </div>
                          <h3 className="text-sm font-semibold text-[hsl(var(--text-primary))] group-hover:text-[hsl(var(--clr-primary))] transition-colors line-clamp-2 mb-1">{article.title}</h3>
                          <p className="text-xs text-[hsl(var(--text-secondary))] line-clamp-2">
                            {article.smart_summary || article.ai_summary || article.summary}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                  {displayArticles.length === 0 && (
                    <div className="glass-card p-8 text-center">
                      <Trophy size={32} className="mx-auto text-[hsl(var(--text-muted))] mb-3" />
                      <p className="text-sm text-[hsl(var(--text-muted))]">Fetching live sports news for {CY}...</p>
                      <button onClick={refreshData} className="mt-4 btn-primary text-xs py-2 px-4">Load Sports News</button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Sidebar — Events + Records */}
          <div className="col-span-12 lg:col-span-4 space-y-6">
            {/* Upcoming Events — all dates self-computed from CY */}
            <div className="glass-card p-5">
              <h3 className="font-bold text-[hsl(var(--text-primary))] flex items-center gap-2 mb-4">
                <Calendar size={16} className="text-blue-400" />
                Events {CY}
              </h3>
              <div className="space-y-3">
                {displayEvents.slice(0, 8).map((event, i) => (
                  <div key={i} className="flex items-center gap-3 p-2 rounded-xl hover:bg-[hsl(var(--bg-elevated))] transition-colors cursor-pointer">
                    <span className="text-xl shrink-0">{event.sport}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-[hsl(var(--text-primary))] line-clamp-1">{event.name}</p>
                      <p className="text-[10px] text-[hsl(var(--text-muted))]">{event.start} - {event.end}</p>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold shrink-0 ${STATUS_CONFIG[event.status?.toLowerCase()]?.cls || STATUS_CONFIG.upcoming.cls}`}>
                      {STATUS_CONFIG[event.status?.toLowerCase()]?.label || STATUS_CONFIG.upcoming.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Champions — country-specific */}
            <div className="glass-card p-5">
              <h3 className="font-bold text-[hsl(var(--text-primary))] flex items-center gap-2 mb-4">
                <Medal size={16} className="text-yellow-400" />
                <span>Champions</span>
                <div className="flex items-center gap-1 ml-auto text-[10px] text-[hsl(var(--text-muted))]">
                  <Globe size={10} /> {countryCode}
                </div>
              </h3>
              <div className="space-y-3">
                {records.slice(0, 4).map((rec, i) => (
                  <div key={i} className="p-3 rounded-xl bg-[hsl(var(--bg-elevated))] border border-[hsl(var(--border-subtle))]">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm">{rec.sport.split(' ')[0]}</span>
                      <p className="text-xs font-bold text-[hsl(var(--text-primary))]">{rec.athlete}</p>
                    </div>
                    <p className="text-[10px] text-[hsl(var(--text-secondary))] line-clamp-2">{rec.achievement}</p>
                    <p className="text-[9px] text-[hsl(var(--text-muted))] mt-1">{rec.country}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Knowledge Relevance */}
            <div className="glass-card p-5 border-l-4 border-emerald-400">
              <h3 className="font-bold text-[hsl(var(--text-primary))] flex items-center gap-2 mb-3">
                <Target size={16} className="text-emerald-400" />
                Why Sports Matters
              </h3>
              <div className="space-y-2 text-xs text-[hsl(var(--text-secondary))]">
                <p>• Sports events are part of <strong className="text-[hsl(var(--text-primary))]">General Awareness</strong> in most competitive exams</p>
                <p>• Major {CY} events: FIFA World Cup, IPL, ICC T20 World Cup, Commonwealth Games</p>
                <p>• India's medal tally and sports governance frequently appear in GS-1 & Current Affairs</p>
                <p>• Khelo India, TOPS scheme, SAI — sports policy is GS-2 territory</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

import React, { useState, useEffect, useCallback } from 'react';
import AppLayout from '../../components/layout/AppLayout';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { 
  MapPin, TrendingUp, Clock, RefreshCw, Globe2, Newspaper
} from 'lucide-react';
import { api } from '../../api/client';
import type { Article } from '../../types';
import toast from 'react-hot-toast';
import { formatDistanceToNow } from 'date-fns';

// Journalism type badge helper
const JOURNALISM_BADGES: Record<string, { label: string; color: string; bg: string; emoji: string }> = {
  breaking: { label: 'BREAKING', color: '#ef4444', bg: 'rgba(239,68,68,0.15)', emoji: '🔴' },
  developing: { label: 'DEVELOPING', color: '#f97316', bg: 'rgba(249,115,22,0.15)', emoji: '🟠' },
  exclusive: { label: 'EXCLUSIVE', color: '#eab308', bg: 'rgba(234,179,8,0.15)', emoji: '🟡' },
  analysis: { label: 'ANALYSIS', color: '#a855f7', bg: 'rgba(168,85,247,0.15)', emoji: '🟣' },
  factcheck: { label: 'FACT-CHECK', color: '#22c55e', bg: 'rgba(34,197,94,0.15)', emoji: '🟢' },
  opinion: { label: 'OPINION', color: '#94a3b8', bg: 'rgba(148,163,184,0.15)', emoji: '⚪' },
  explainer: { label: 'EXPLAINER', color: '#6b7280', bg: 'rgba(107,114,128,0.15)', emoji: '📋' },
  report: { label: 'DATA REPORT', color: '#06b6d4', bg: 'rgba(6,182,212,0.15)', emoji: '📊' },
};

function inferJournalismType(title: string): string {
  const lower = title.toLowerCase();
  if (lower.includes('breaking') || lower.includes('just in') || lower.includes('alert')) return 'breaking';
  if (lower.includes('fact check') || lower.includes('fact-check') || lower.includes('truth')) return 'factcheck';
  if (lower.includes('analysis') || lower.includes('why') || lower.includes('how') || lower.includes('impact')) return 'analysis';
  if (lower.includes('exclusive')) return 'exclusive';
  if (lower.includes('explainer') || lower.includes('what is') || lower.includes('explained')) return 'explainer';
  if (lower.includes('opinion') || lower.includes('editorial')) return 'opinion';
  if (lower.includes('data') || lower.includes('survey') || lower.includes('report')) return 'report';
  return 'developing';
}

function JournalismBadge({ title }: { title: string }) {
  const type = inferJournalismType(title);
  const badge = JOURNALISM_BADGES[type] || JOURNALISM_BADGES.developing;
  return (
    <span
      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold"
      style={{ background: badge.bg, color: badge.color }}
    >
      {badge.emoji} {badge.label}
    </span>
  );
}

const TrendingLocal: React.FC = () => {
  const user = useSelector((state: RootState) => state.auth.user);
  const [articles, setArticles] = useState<Article[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  const [activeCategory, setActiveCategory] = useState('all');

  // Get user's country from profile, default to India
  const userWithCountry = user as (typeof user & { country_code?: string; country?: string }) | null;
  const countryCode = userWithCountry?.country_code || 'IN';
  const countryName = userWithCountry?.country || 'India';

  const COUNTRY_FLAGS: Record<string, string> = {
    IN: '🇮🇳', US: '🇺🇸', GB: '🇬🇧', CA: '🇨🇦', AU: '🇦🇺',
    DE: '🇩🇪', FR: '🇫🇷', JP: '🇯🇵', CN: '🇨🇳', BR: '🇧🇷',
  };

  const flag = COUNTRY_FLAGS[countryCode] || '🌐';

  const CATEGORIES = [
    { id: 'all', label: 'All' },
    { id: 'national', label: 'Politics' },
    { id: 'economy', label: 'Economy' },
    { id: 'science', label: 'Science' },
    { id: 'sports', label: 'Sports' },
    { id: 'entertainment', label: 'Entertainment' },
    { id: 'health', label: 'Health' },
  ];

  const loadArticles = useCallback(async () => {
    setIsLoading(true);
    try {
      const category = activeCategory === 'all' ? undefined : activeCategory;
      const response = await api.news.getLive({ country: countryCode, category, limit: 30 });
      setArticles(response.articles || []);
      setLastUpdated(new Date());
    } catch {
      toast.error('Failed to load local trending news');
    } finally {
      setIsLoading(false);
    }
  }, [activeCategory, countryCode]);

  useEffect(() => { loadArticles(); }, [loadArticles]);

  // Auto-refresh every 5 minutes
  useEffect(() => {
    const interval = setInterval(loadArticles, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [loadArticles]);

  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* ── Header ── */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-black text-white flex items-center gap-2">
              <MapPin size={22} className="text-blue-400" />
              {flag} Trending in {countryName}
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Live · Updated {formatDistanceToNow(lastUpdated, { addSuffix: true })}
            </p>
          </div>
          <button
            onClick={loadArticles}
            disabled={isLoading}
            className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 text-sm transition-all"
          >
            <RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>

        {/* ── Category Tabs ── */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
          {CATEGORIES.map(cat => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-all ${
                activeCategory === cat.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* ── Trending Topics Strip ── */}
        <div className="glass-card p-4 border border-white/5 mb-6">
          <div className="flex items-center gap-2 mb-3">
            <TrendingUp size={15} className="text-blue-400" />
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Trending Topics</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {(articles.slice(0, 8).map(a => a.title?.split(' ').slice(0, 3).join(' '))).filter(Boolean).map((topic, i) => (
              <span key={i} className="px-3 py-1 bg-white/5 rounded-full text-xs text-slate-300 border border-white/5 hover:border-blue-500/30 hover:text-white cursor-pointer transition-all">
                #{topic}
              </span>
            ))}
          </div>
        </div>

        {/* ── Articles Grid ── */}
        {isLoading ? (
          <div className="grid gap-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="glass-card p-4 border border-white/5 animate-pulse">
                <div className="h-4 bg-white/10 rounded mb-2 w-3/4" />
                <div className="h-3 bg-white/5 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : articles.length > 0 ? (
          <div className="grid gap-3">
            {articles.map((article, index) => (
              <div
                key={index}
                onClick={() => article.url && window.open(article.url, '_blank')}
                className="glass-card p-4 border border-white/5 hover:border-blue-500/20 transition-all cursor-pointer group"
              >
                <div className="flex gap-4">
                  {/* Rank number */}
                  <div className="w-8 h-8 rounded-lg bg-blue-600/20 flex items-center justify-center shrink-0">
                    <span className="text-xs font-black text-blue-400">#{index + 1}</span>
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                      <JournalismBadge title={article.title || ''} />
                      {article.source && (
                        <span className="text-[10px] text-slate-500 flex items-center gap-1">
                          <Newspaper size={9} />
                          {typeof article.source === 'string' ? article.source : (article.source as {name?: string})?.name || ''}
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm font-semibold text-white group-hover:text-blue-300 transition-colors leading-tight line-clamp-2">
                      {article.title}
                    </h3>
                    {article.summary && (
                      <p className="text-xs text-slate-400 mt-1 line-clamp-1">{article.summary}</p>
                    )}
                    <div className="flex items-center gap-3 mt-2 text-[10px] text-slate-500">
                      {article.published_at && (
                        <span className="flex items-center gap-1">
                          <Clock size={9} />
                          {formatDistanceToNow(new Date(article.published_at), { addSuffix: true })}
                        </span>
                      )}
                      {article.category && (
                        <span className="px-1.5 py-0.5 bg-white/5 rounded">
                          {article.category}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Thumbnail */}
                  {article.image_url && (
                    <img
                      src={article.image_url}
                      alt=""
                      className="w-16 h-16 rounded-lg object-cover shrink-0"
                      onError={e => (e.currentTarget.style.display = 'none')}
                    />
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <Globe2 size={40} className="mx-auto mb-3 text-slate-600" />
            <p className="text-slate-400">No trending articles found. Try a different category.</p>
          </div>
        )}
      </div>
    </AppLayout>
  );
};

export default TrendingLocal;

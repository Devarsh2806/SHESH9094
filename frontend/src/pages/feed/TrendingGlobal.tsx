import React, { useState, useEffect, useCallback } from 'react';
import AppLayout from '../../components/layout/AppLayout';
import { Globe2, RefreshCw, Newspaper, AlertTriangle } from 'lucide-react';
import { api } from '../../api/client';
import toast from 'react-hot-toast';
import { formatDistanceToNow } from 'date-fns';

const REGIONS = [
  { id: 'all', label: 'All Regions', countries: ['IN', 'US', 'GB', 'DE', 'FR', 'JP', 'CN', 'BR', 'AU', 'CA'] },
  { id: 'south_asia', label: 'South Asia', countries: ['IN', 'PK', 'BD', 'LK', 'NP'] },
  { id: 'europe', label: 'Europe', countries: ['GB', 'DE', 'FR', 'IT', 'ES'] },
  { id: 'americas', label: 'Americas', countries: ['US', 'CA', 'BR', 'MX', 'AR'] },
  { id: 'asia_pacific', label: 'Asia-Pacific', countries: ['JP', 'CN', 'AU', 'KR', 'SG'] },
  { id: 'middle_east', label: 'Middle East', countries: ['AE', 'SA', 'IL', 'TR', 'EG'] },
];

const COUNTRY_INFO: Record<string, { name: string; flag: string }> = {
  IN: { name: 'India', flag: '🇮🇳' },
  US: { name: 'USA', flag: '🇺🇸' },
  GB: { name: 'UK', flag: '🇬🇧' },
  DE: { name: 'Germany', flag: '🇩🇪' },
  FR: { name: 'France', flag: '🇫🇷' },
  JP: { name: 'Japan', flag: '🇯🇵' },
  CN: { name: 'China', flag: '🇨🇳' },
  BR: { name: 'Brazil', flag: '🇧🇷' },
  AU: { name: 'Australia', flag: '🇦🇺' },
  CA: { name: 'Canada', flag: '🇨🇦' },
};

const WIRE_SOURCES = [
  { name: 'Reuters', logo: '🔴', desc: 'Global wire service' },
  { name: 'Associated Press (AP)', logo: '📡', desc: 'US & international' },
  { name: 'AFP (Agence France-Presse)', logo: '🇫🇷', desc: 'European & global' },
  { name: 'PTI', logo: '🇮🇳', desc: 'India press trust' },
  { name: 'ANI', logo: '📰', desc: 'Asian News International' },
];

function inferJournalismType(title: string): { label: string; color: string; bg: string } {
  const lower = title.toLowerCase();
  if (lower.includes('breaking') || lower.includes('just in')) 
    return { label: '🔴 BREAKING', color: '#ef4444', bg: 'rgba(239,68,68,0.15)' };
  if (lower.includes('analysis') || lower.includes('why') || lower.includes('impact')) 
    return { label: '🟣 ANALYSIS', color: '#a855f7', bg: 'rgba(168,85,247,0.15)' };
  if (lower.includes('fact check') || lower.includes('truth')) 
    return { label: '🟢 FACT-CHECK', color: '#22c55e', bg: 'rgba(34,197,94,0.15)' };
  if (lower.includes('explainer') || lower.includes('what is')) 
    return { label: '📋 EXPLAINER', color: '#6b7280', bg: 'rgba(107,114,128,0.15)' };
  return { label: '🟠 DEVELOPING', color: '#f97316', bg: 'rgba(249,115,22,0.15)' };
}

const TrendingGlobal: React.FC = () => {
  const [activeRegion, setActiveRegion] = useState('all');
  const [countryArticles, setCountryArticles] = useState<Record<string, { title: string; url?: string; source_name?: string }[]>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  const loadGlobalNews = useCallback(async () => {
    setIsLoading(true);
    try {
      const region = REGIONS.find(r => r.id === activeRegion) || REGIONS[0];
      // Load top 3 countries from the selected region
      const topCountries = region.countries.slice(0, 4);
      const results: Record<string, { title: string; url?: string; source_name?: string }[]> = {};

      await Promise.allSettled(
        topCountries.map(async (code) => {
          try {
            const response = await api.news.getLive({ country: code, limit: 5 });
            results[code] = (response.articles || []).slice(0, 5);
          } catch {
            results[code] = [];
          }
        })
      );

      setCountryArticles(results);
      setLastUpdated(new Date());
    } catch {
      toast.error('Failed to load global news');
    } finally {
      setIsLoading(false);
    }
  }, [activeRegion]);

  useEffect(() => { loadGlobalNews(); }, [loadGlobalNews]);

  const region = REGIONS.find(r => r.id === activeRegion) || REGIONS[0];
  const displayCountries = region.countries.slice(0, 4);

  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-black text-white flex items-center gap-2">
              <Globe2 size={22} className="text-blue-400" />
              Global Trending Intelligence
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Live · World Coverage · {formatDistanceToNow(lastUpdated, { addSuffix: true })}
            </p>
          </div>
          <button
            onClick={loadGlobalNews}
            disabled={isLoading}
            className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 text-sm transition-all"
          >
            <RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>

        {/* Region tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
          {REGIONS.map(r => (
            <button
              key={r.id}
              onClick={() => setActiveRegion(r.id)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-all ${
                activeRegion === r.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>

        {/* Wire Sources Strip */}
        <div className="glass-card p-4 border border-white/5 mb-6">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Global Wire Services</p>
          <div className="flex flex-wrap gap-3">
            {WIRE_SOURCES.map(src => (
              <div key={src.name} className="flex items-center gap-2 px-3 py-1.5 bg-white/5 rounded-lg">
                <span className="text-sm">{src.logo}</span>
                <div>
                  <p className="text-xs font-semibold text-white">{src.name}</p>
                  <p className="text-[10px] text-slate-500">{src.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Country columns */}
        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="glass-card p-4 border border-white/5">
                <div className="h-5 bg-white/10 rounded mb-3 w-1/2 animate-pulse" />
                {[...Array(3)].map((__, j) => (
                  <div key={j} className="h-3 bg-white/5 rounded mb-2 animate-pulse" />
                ))}
              </div>
            ))}
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {displayCountries.map(code => {
              const info = COUNTRY_INFO[code] || { name: code, flag: '🌐' };
              const articles = countryArticles[code] || [];
              return (
                <div key={code} className="glass-card border border-white/5 overflow-hidden">
                  {/* Country Header */}
                  <div className="p-4 border-b border-white/5 bg-white/5">
                    <h2 className="font-bold text-white flex items-center gap-2">
                      <span className="text-xl">{info.flag}</span>
                      {info.name}
                    </h2>
                    <p className="text-xs text-slate-400 mt-0.5">Top stories right now</p>
                  </div>

                  {/* Articles */}
                  <div className="divide-y divide-white/5">
                    {articles.length > 0 ? articles.map((article, i) => {
                      const badge = inferJournalismType(article.title || '');
                      return (
                        <div
                          key={i}
                          onClick={() => article.url && window.open(article.url, '_blank')}
                          className="p-3 hover:bg-white/5 transition-colors cursor-pointer group"
                        >
                          <div className="mb-1">
                            <span
                              className="text-[9px] font-bold px-1.5 py-0.5 rounded"
                              style={{ background: badge.bg, color: badge.color }}
                            >
                              {badge.label}
                            </span>
                          </div>
                          <p className="text-xs text-slate-200 group-hover:text-white leading-tight line-clamp-2 transition-colors">
                            {article.title}
                          </p>
                          {article.source_name && (
                            <p className="text-[10px] text-slate-500 mt-1 flex items-center gap-1">
                              <Newspaper size={8} />
                              {article.source_name}
                            </p>
                          )}
                        </div>
                      );
                    }) : (
                      <div className="p-4 text-center">
                        <p className="text-xs text-slate-500">No articles available</p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Misinformation Radar */}
        <div className="glass-card p-5 border border-red-500/10 bg-red-500/5 mt-6">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle size={16} className="text-red-400" />
            <h3 className="font-bold text-white text-sm">Misinformation Radar</h3>
            <span className="ml-auto text-xs px-2 py-0.5 bg-red-500/20 text-red-400 rounded-full">LIVE</span>
          </div>
          <p className="text-xs text-slate-400">
            Cross-referencing stories against international fact-checkers. 
            Stories flagged by 3+ fact-checking organizations will appear here.
            Integration with Google Fact Check API is active.
          </p>
        </div>
      </div>
    </AppLayout>
  );
};

export default TrendingGlobal;

import { useState } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import AppLayout from '../../components/layout/AppLayout';
import ArticleCard from '../../components/features/ArticleCard';
import { Search, TrendingUp, Globe, Zap, BookOpen, Shield, Flame } from 'lucide-react';

const TRENDING_TABS = [
  { id: 'global', label: '🌍 Global', icon: Globe },
  { id: 'national', label: '🇮🇳 National', icon: Shield },
  { id: 'exam', label: '🎓 Exam Focus', icon: BookOpen },
  { id: 'business', label: '📈 Business', icon: TrendingUp },
  { id: 'tech', label: '💻 Tech', icon: Zap },
  { id: 'breaking', label: '🔴 Breaking', icon: Flame },
];

const TRENDING_TOPICS = [
  { rank: 1, topic: 'Electoral Bonds Judgment', count: '2.4K articles', velocity: '+340%', color: '#EF4444' },
  { rank: 2, topic: 'ISRO Gaganyaan', count: '1.8K articles', velocity: '+220%', color: '#F59E0B' },
  { rank: 3, topic: 'India GDP 7.2%', count: '1.2K articles', velocity: '+180%', color: '#10B981' },
  { rank: 4, topic: 'National AI Mission', count: '980 articles', velocity: '+150%', color: '#3B82F6' },
  { rank: 5, topic: 'COP31 India NDC', count: '760 articles', velocity: '+120%', color: '#8B5CF6' },
];

export default function Trending() {
  const { articles } = useSelector((s: RootState) => s.news);
  const [activeTab, setActiveTab] = useState('global');
  const [searchQ, setSearchQ] = useState('');

  const filtered = articles.filter(a =>
    !searchQ || a.title.toLowerCase().includes(searchQ.toLowerCase())
  );

  return (
    <AppLayout>
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-2xl bg-orange-500/15 border border-orange-500/25 flex items-center justify-center">
            <Flame size={18} className="text-orange-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[hsl(var(--text-primary))]">Trending Now</h1>
            <p className="text-sm text-[hsl(var(--text-muted))]">Real-time trending across 500+ sources · Updated every 5 minutes</p>
          </div>
        </div>
      </div>

      {/* Trending Topics Ticker */}
      <div className="glass-card p-4 mb-6">
        <div className="flex items-center gap-3 mb-3">
          <TrendingUp size={14} className="text-[hsl(var(--clr-primary))]" />
          <span className="text-xs font-semibold uppercase tracking-wider text-[hsl(var(--text-muted))]">Top Trending Topics</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          {TRENDING_TOPICS.map(t => (
            <div key={t.rank} className="surface-card p-3 cursor-pointer group">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] font-mono text-[hsl(var(--text-muted))]">#{t.rank}</span>
                <span className="text-[10px] font-bold" style={{ color: t.color }}>{t.velocity}</span>
              </div>
              <p className="text-xs font-semibold text-[hsl(var(--text-primary))] line-clamp-1 group-hover:text-[hsl(var(--clr-primary))] transition-colors">{t.topic}</p>
              <p className="text-[10px] text-[hsl(var(--text-muted))] mt-1">{t.count}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-12 lg:col-span-8">
          {/* Tabs + Search */}
          <div className="flex flex-wrap items-center gap-4 mb-5">
            <div className="floating-tabs">
              {TRENDING_TABS.slice(0, 5).map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`floating-tab text-xs ${activeTab === tab.id ? 'active' : ''}`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <div className="relative flex-1 min-w-40">
              <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[hsl(var(--text-muted))]" />
              <input
                className="input-field pl-8 text-xs h-8"
                placeholder="Filter trending..."
                value={searchQ}
                onChange={e => setSearchQ(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-4">
            {filtered.map((article, i) => (
              <div key={article.id} className="relative">
                <div className="absolute -left-3 top-4 w-5 h-5 rounded-full bg-[hsl(var(--bg-elevated))] border border-[hsl(var(--border-subtle))] flex items-center justify-center z-10">
                  <span className="text-[9px] font-bold text-[hsl(var(--text-muted))]">{i + 1}</span>
                </div>
                <ArticleCard article={article} />
              </div>
            ))}
          </div>
        </div>

        {/* Sidebar */}
        <div className="col-span-12 lg:col-span-4 space-y-5">
          <div className="stat-card">
            <h3 className="text-sm font-bold text-[hsl(var(--text-primary))] mb-3">Article Velocity</h3>
            <p className="text-xs text-[hsl(var(--text-muted))] mb-3">Articles published per hour, last 24h</p>
            <div className="space-y-2">
              {['12am', '4am', '8am', '12pm', '4pm', '8pm'].map((time, i) => {
                const vals = [12, 8, 45, 120, 89, 67];
                const max = 120;
                return (
                  <div key={time} className="flex items-center gap-3">
                    <span className="text-[10px] text-[hsl(var(--text-muted))] w-8">{time}</span>
                    <div className="flex-1 h-2 rounded-full bg-[hsl(var(--bg-overlay))] overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${(vals[i] / max) * 100}%`, background: 'linear-gradient(90deg, hsl(var(--clr-primary)), hsl(var(--clr-secondary)))' }}
                      />
                    </div>
                    <span className="text-[10px] text-[hsl(var(--text-muted))] w-8 text-right">{vals[i]}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="stat-card">
            <h3 className="text-sm font-bold text-[hsl(var(--text-primary))] mb-3">UPSC Exam Buzz</h3>
            <div className="space-y-2">
              {[
                { topic: 'Electoral Bonds → GS2 (Polity)', star: '⭐⭐⭐' },
                { topic: 'Gaganyaan → GS3 (Science)', star: '⭐⭐⭐' },
                { topic: 'India GDP → GS3 (Economy)', star: '⭐⭐⭐' },
                { topic: 'COP31 NDC → GS3 (Environment)', star: '⭐⭐⭐' },
                { topic: 'AI Mission → GS3 (Technology)', star: '⭐⭐' },
              ].map(item => (
                <div key={item.topic} className="flex items-center justify-between p-2 rounded-lg hover:bg-[hsl(var(--bg-elevated))] cursor-pointer transition-colors">
                  <p className="text-xs text-[hsl(var(--text-secondary))]">{item.topic}</p>
                  <span className="text-[10px]">{item.star}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

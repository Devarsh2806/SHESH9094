import { useState, useEffect } from 'react';
import AppLayout from '../../components/layout/AppLayout';
import { api } from '../../api/client';
import type { Source } from '../../types';
import {
  Newspaper, Globe, ExternalLink,
  Search, Filter, ShieldCheck
} from 'lucide-react';

export default function Sources() {
  const [sources, setSources] = useState<Source[]>([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    api.intelligence.getSources()
      .then((data: unknown) => {
        // Guard: ensure data is always an array regardless of API response shape
        setSources(Array.isArray(data) ? data as Source[] : []);
        setIsLoading(false);
      })
      .catch((err: Error) => {
        console.error("Node directory syncing failed", err);
        setIsLoading(false);
      });
  }, []);

  const filtered = sources.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.region.toLowerCase().includes(search.toLowerCase())
  );
  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 mb-4">
            <Globe size={14} className="text-emerald-400" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-400">Node Directory</span>
          </div>
          <h1 className="text-4xl font-black text-[hsl(var(--text-primary))]">Global Sources</h1>
          <p className="text-[hsl(var(--text-muted))] mt-2 max-w-xl mx-auto text-sm">
            Tracking 500+ intelligence nodes across 195 countries. Every source is vetted by our bias-neutralization engine.
          </p>
        </div>

        <div className="flex flex-col md:flex-row items-center gap-4 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[hsl(var(--text-muted))]" size={16} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search global news nodes..."
              className="w-full bg-[hsl(var(--bg-elevated))] border border-[hsl(var(--border-subtle))] rounded-2xl py-3 pl-12 pr-4 text-sm text-[hsl(var(--text-primary))] outline-none focus:border-[hsl(var(--clr-primary)/0.5)] transition-all"
            />
          </div>
          <button className="btn-ghost gap-2 bg-[hsl(var(--bg-elevated))] py-3 px-6">
            <Filter size={16} /> Filter Region
          </button>
        </div>

        <div className="grid gap-4">
          {isLoading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-24 rounded-3xl bg-[hsl(var(--bg-elevated))] animate-pulse" />
            ))
          ) : filtered.length === 0 ? (
            <div className="py-24 text-center glass-card">
              <p className="text-[hsl(var(--text-muted))] italic">No nodes matching your search criteria were found in the intelligence matrix.</p>
            </div>
          ) : filtered.map((source) => (
            <div
              key={source.name}
              className="glass-card p-6 flex flex-col md:flex-row items-center justify-between gap-6 hover:border-[hsl(var(--clr-primary)/0.3)] transition-all group"
            >
              <div className="flex items-center gap-6">
                <div className="w-14 h-14 rounded-2xl bg-[hsl(var(--bg-elevated))] flex items-center justify-center border border-[hsl(var(--border-subtle))] group-hover:bg-[hsl(var(--clr-primary)/0.1)] transition-colors">
                  <Newspaper size={24} className="text-[hsl(var(--text-muted))] group-hover:text-[hsl(var(--clr-primary))]" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[hsl(var(--text-primary))] flex items-center gap-2">
                    {source.name}
                    {((source.reliability ?? 0) || (source.credibility ?? 0)) >= 95 && <ShieldCheck size={16} className="text-emerald-400" />}
                  </h3>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-[10px] text-[hsl(var(--text-muted))] uppercase tracking-widest">{source.region}</span>
                    <span className="w-1 h-1 rounded-full bg-[hsl(var(--border-subtle))]" />
                    <span className="badge badge-muted text-[9px]">{source.type || 'General'}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-12 w-full md:w-auto">
                <div className="hidden sm:block text-center min-w-[80px]">
                  <p className="text-[10px] text-[hsl(var(--text-muted))] uppercase tracking-widest mb-1">Reliability</p>
                  <p className="text-sm font-bold text-emerald-400">{source.reliability || source.credibility}%</p>
                </div>
                <div className="hidden sm:block text-center min-w-[80px]">
                  <p className="text-[10px] text-[hsl(var(--text-muted))] uppercase tracking-widest mb-1">Bias</p>
                  <p className={`text-sm font-bold ${source.bias === 'Neutral' || source.bias === 'Minimal' ? 'text-blue-400' : 'text-yellow-400'}`}>{source.bias}</p>
                </div>
                <button className="p-3 rounded-xl bg-[hsl(var(--bg-elevated))] text-[hsl(var(--text-muted))] hover:text-white transition-colors border border-[hsl(var(--border-subtle))]">
                  <ExternalLink size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppLayout>
  );
}

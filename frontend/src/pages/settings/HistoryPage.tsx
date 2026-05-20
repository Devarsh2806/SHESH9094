import React, { useState, useEffect, useCallback } from 'react';
import AppLayout from '../../components/layout/AppLayout';
import {
  History, BookOpen, Search, Bookmark,
  Brain, Clock,
  BarChart2, ChevronRight, Eye
} from 'lucide-react';
import { formatDistanceToNow, parseISO } from 'date-fns';
import apiClient from '../../api/client';

type HistoryTab = 'reading' | 'search' | 'saved' | 'ai';

interface ReadingRow {
  id: number;
  title: string;
  source: string;
  readAt: string | null;
  percent: number;
  timeSpentMinutes: number;
}

interface SearchRow {
  query: string;
  at: string | null;
  results: number;
}

interface SavedRow {
  id: number;
  title: string;
  savedAt: string | null;
}

interface AiRow {
  query: string;
  at: string | null;
}

interface HistoryPayload {
  reading: ReadingRow[];
  searches: SearchRow[];
  saved: SavedRow[];
  aiQueries: AiRow[];
}

const HistoryPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<HistoryTab>('reading');
  const [searchFilter, setSearchFilter] = useState('');
  const [history, setHistory] = useState<HistoryPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await apiClient.get<{ success: boolean; data: HistoryPayload }>(
        '/user/history'
      );
      if (!data.success || !data.data) {
        throw new Error('Invalid history response');
      }
      setHistory(data.data);
    } catch (e: unknown) {
      const msg = e && typeof e === 'object' && 'response' in e
        ? String((e as { response?: { data?: { detail?: string } } }).response?.data?.detail || 'Failed to load history')
        : 'Failed to load history';
      setError(msg);
      setHistory({ reading: [], searches: [], saved: [], aiQueries: [] });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const h = history ?? { reading: [], searches: [], saved: [], aiQueries: [] };

  const tabs = [
    { id: 'reading' as HistoryTab, label: 'Reading', icon: BookOpen, count: h.reading.length },
    { id: 'search' as HistoryTab, label: 'Searches', icon: Search, count: h.searches.length },
    { id: 'saved' as HistoryTab, label: 'Saved', icon: Bookmark, count: h.saved.length },
    { id: 'ai' as HistoryTab, label: 'AI Queries', icon: Brain, count: h.aiQueries.length },
  ];

  const totalReadingTime = h.reading.reduce((acc, r) => acc + (r.timeSpentMinutes || 0), 0);
  const completedArticles = h.reading.filter((r) => r.percent === 100).length;
  const partialArticles = h.reading.filter((r) => r.percent < 100 && r.percent > 0).length;

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-black text-white flex items-center gap-2 mb-1">
            <History size={22} className="text-blue-400" />
            Interaction History
          </h1>
          <p className="text-sm text-slate-400">
            Activity from your account — reading events, searches, bookmarks, and AI prompts.
          </p>
        </div>

        {error && (
          <div className="mb-4 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm">
            {error}
          </div>
        )}

        {loading && (
          <p className="text-slate-400 text-sm mb-4">Loading history…</p>
        )}

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {[
            { label: 'Articles Read', value: h.reading.length, icon: BookOpen, color: '#3b82f6' },
            { label: 'Reading Time', value: `${totalReadingTime} min`, icon: Clock, color: '#22c55e' },
            { label: 'Completed', value: completedArticles, icon: Eye, color: '#a855f7' },
            { label: 'In Progress', value: partialArticles, icon: BarChart2, color: '#f59e0b' },
          ].map((stat) => (
            <div key={stat.label} className="glass-card p-4 border border-white/5 text-center">
              <stat.icon size={18} className="mx-auto mb-1.5" style={{ color: stat.color }} />
              <div className="text-xl font-black text-white">{stat.value}</div>
              <div className="text-xs text-slate-500">{stat.label}</div>
            </div>
          ))}
        </div>

        <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-all ${
                activeTab === tab.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white'
              }`}
            >
              <tab.icon size={15} />
              {tab.label}
              <span className="px-1.5 py-0.5 bg-white/10 rounded text-xs">{tab.count}</span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 mb-4">
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              placeholder={`Filter ${activeTab} history...`}
              className="w-full bg-white/5 border border-white/10 rounded-xl py-2 pl-9 pr-4 text-sm text-white outline-none focus:border-blue-500/50"
            />
          </div>
          <button
            type="button"
            onClick={() => load()}
            className="text-xs text-blue-400 hover:text-blue-300 px-3 py-2 rounded-xl bg-blue-500/10"
          >
            Refresh
          </button>
        </div>

        {activeTab === 'reading' && (
          <div className="space-y-3">
            {h.reading.length === 0 && !loading && (
              <p className="text-slate-500 text-sm">No reading events yet. Open articles while signed in to build this timeline.</p>
            )}
            {h.reading
              .filter((r) => !searchFilter || r.title.toLowerCase().includes(searchFilter.toLowerCase()))
              .map((item) => (
                <div key={item.id} className="glass-card p-4 border border-white/5 hover:border-blue-500/20 transition-all group">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <h3 className="text-sm font-semibold text-white group-hover:text-blue-300 line-clamp-1 transition-colors">
                        {item.title}
                      </h3>
                      <div className="flex items-center gap-3 mt-1 text-xs text-slate-500">
                        <span>{item.source}</span>
                        {item.readAt && (
                          <span className="flex items-center gap-1">
                            <Clock size={9} />
                            {formatDistanceToNow(parseISO(item.readAt), { addSuffix: true })}
                          </span>
                        )}
                        <span>{item.timeSpentMinutes} min</span>
                      </div>
                      <div className="mt-2 flex items-center gap-2">
                        <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{
                              width: `${item.percent}%`,
                              background: item.percent === 100 ? '#22c55e' : '#3b82f6',
                            }}
                          />
                        </div>
                        <span className="text-[10px] text-slate-500">{item.percent}%</span>
                      </div>
                    </div>
                    <ChevronRight size={14} className="text-slate-400 shrink-0" />
                  </div>
                </div>
              ))}
          </div>
        )}

        {activeTab === 'search' && (
          <div className="space-y-2">
            {h.searches.length === 0 && !loading && (
              <p className="text-slate-500 text-sm">No logged searches yet. Search the news feed while signed in.</p>
            )}
            {h.searches
              .filter((s) => !searchFilter || s.query.toLowerCase().includes(searchFilter.toLowerCase()))
              .map((item, i) => (
                <div
                  key={`${item.query}-${i}`}
                  className="glass-card p-4 border border-white/5 flex items-center gap-3 group hover:border-blue-500/20 transition-all"
                >
                  <Search size={16} className="text-slate-500 shrink-0" />
                  <div className="flex-1">
                    <p className="text-sm text-white">{item.query}</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {item.at ? formatDistanceToNow(parseISO(item.at), { addSuffix: true }) : ''}
                      {item.at ? ' · ' : ''}
                      {item.results} results
                    </p>
                  </div>
                </div>
              ))}
          </div>
        )}

        {activeTab === 'saved' && (
          <div className="space-y-3">
            {h.saved.length === 0 && !loading && (
              <p className="text-slate-500 text-sm">No bookmarks yet.</p>
            )}
            {h.saved
              .filter((s) => !searchFilter || s.title.toLowerCase().includes(searchFilter.toLowerCase()))
              .map((item) => (
                <div key={item.id} className="glass-card p-4 border border-white/5 flex items-center gap-3 group">
                  <Bookmark size={16} className="text-yellow-400 shrink-0" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-white">{item.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {item.savedAt
                        ? `Saved ${formatDistanceToNow(parseISO(item.savedAt), { addSuffix: true })}`
                        : 'Saved'}
                    </p>
                  </div>
                  <ChevronRight size={14} className="text-slate-400 shrink-0" />
                </div>
              ))}
          </div>
        )}

        {activeTab === 'ai' && (
          <div className="space-y-3">
            {h.aiQueries.length === 0 && !loading && (
              <p className="text-slate-500 text-sm">No AI prompts logged yet. Use Counselor or AI Assistant while signed in.</p>
            )}
            {h.aiQueries
              .filter((q) => !searchFilter || q.query.toLowerCase().includes(searchFilter.toLowerCase()))
              .map((item, i) => (
                <div key={`${item.query}-${i}`} className="glass-card p-4 border border-white/5 group hover:border-blue-500/20 transition-all">
                  <div className="flex items-start gap-3">
                    <Brain size={16} className="text-purple-400 mt-0.5 shrink-0" />
                    <div className="flex-1">
                      <p className="text-sm text-white leading-relaxed">{item.query}</p>
                      <p className="text-xs text-slate-500 mt-1">
                        {item.at ? formatDistanceToNow(parseISO(item.at), { addSuffix: true }) : ''}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        )}

        <div className="mt-6 p-4 glass-card border border-white/5">
          <p className="text-xs text-slate-500 text-center">
            Your history is loaded from the database for your account only.
          </p>
        </div>
      </div>
    </AppLayout>
  );
};

export default HistoryPage;

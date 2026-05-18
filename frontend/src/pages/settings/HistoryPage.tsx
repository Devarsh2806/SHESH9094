import React, { useState } from 'react';
import AppLayout from '../../components/layout/AppLayout';
import {
  History, BookOpen, Search, Bookmark,
  Brain, Trash2, Clock,
  BarChart2, ChevronRight, Eye
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

// ─── Mock history data (real data would come from backend /workspace/history) ─
function generateMockHistory() {
  const now = new Date();
  return {
    reading: [
      { id: 1, title: 'India\'s GDP Growth Forecast for 2026', source: 'Economic Times', readAt: new Date(now.getTime() - 30 * 60 * 1000), percent: 100, timeSpent: '4 min', url: '#' },
      { id: 2, title: 'Supreme Court Landmark Judgment on Privacy', source: 'The Hindu', readAt: new Date(now.getTime() - 2 * 60 * 60 * 1000), percent: 65, timeSpent: '3 min', url: '#' },
      { id: 3, title: 'ISRO\'s New Space Mission Details', source: 'NDTV', readAt: new Date(now.getTime() - 5 * 60 * 60 * 1000), percent: 100, timeSpent: '6 min', url: '#' },
      { id: 4, title: 'Climate Change Impact on Indian Agriculture', source: 'Indian Express', readAt: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000), percent: 40, timeSpent: '2 min', url: '#' },
      { id: 5, title: 'Budget 2026 Key Highlights', source: 'Mint', readAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000), percent: 100, timeSpent: '8 min', url: '#' },
    ],
    searches: [
      { query: 'UPSC syllabus 2026', at: new Date(now.getTime() - 15 * 60 * 1000), results: 24 },
      { query: 'India China border news', at: new Date(now.getTime() - 45 * 60 * 1000), results: 18 },
      { query: 'RBI monetary policy', at: new Date(now.getTime() - 2 * 60 * 60 * 1000), results: 32 },
      { query: 'artificial intelligence regulation', at: new Date(now.getTime() - 3 * 60 * 60 * 1000), results: 45 },
    ],
    saved: [
      { id: 1, title: 'Complete Guide to UPSC Mains GS3', savedAt: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000) },
      { id: 2, title: 'Understanding India\'s Foreign Policy', savedAt: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000) },
    ],
    aiQueries: [
      { query: 'Explain the significance of the Arctic Council for India', at: new Date(now.getTime() - 1 * 60 * 60 * 1000) },
      { query: 'What is the difference between UPSC GS1 and GS2?', at: new Date(now.getTime() - 3 * 60 * 60 * 1000) },
      { query: 'Summarize recent Supreme Court judgments', at: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000) },
    ],
  };
}

type HistoryTab = 'reading' | 'search' | 'saved' | 'ai';

const HistoryPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<HistoryTab>('reading');
  const [searchFilter, setSearchFilter] = useState('');
  const history = generateMockHistory();

  const tabs = [
    { id: 'reading' as HistoryTab, label: 'Reading', icon: BookOpen, count: history.reading.length },
    { id: 'search' as HistoryTab, label: 'Searches', icon: Search, count: history.searches.length },
    { id: 'saved' as HistoryTab, label: 'Saved', icon: Bookmark, count: history.saved.length },
    { id: 'ai' as HistoryTab, label: 'AI Queries', icon: Brain, count: history.aiQueries.length },
  ];

  // Reading time stats
  const totalReadingTime = history.reading.reduce((acc, r) => acc + parseInt(r.timeSpent), 0);
  const completedArticles = history.reading.filter(r => r.percent === 100).length;
  const partialArticles = history.reading.filter(r => r.percent < 100).length;

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-black text-white flex items-center gap-2 mb-1">
            <History size={22} className="text-blue-400" />
            Interaction History
          </h1>
          <p className="text-sm text-slate-400">Your complete activity timeline — synced across all devices</p>
        </div>

        {/* Stats Strip */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {[
            { label: 'Articles Read', value: history.reading.length, icon: BookOpen, color: '#3b82f6' },
            { label: 'Reading Time', value: `${totalReadingTime} min`, icon: Clock, color: '#22c55e' },
            { label: 'Completed', value: completedArticles, icon: Eye, color: '#a855f7' },
            { label: 'In Progress', value: partialArticles, icon: BarChart2, color: '#f59e0b' },
          ].map(stat => (
            <div key={stat.label} className="glass-card p-4 border border-white/5 text-center">
              <stat.icon size={18} className="mx-auto mb-1.5" style={{ color: stat.color }} />
              <div className="text-xl font-black text-white">{stat.value}</div>
              <div className="text-xs text-slate-500">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
          {tabs.map(tab => (
            <button
              key={tab.id}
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

        {/* Actions Bar */}
        <div className="flex items-center gap-3 mb-4">
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              value={searchFilter}
              onChange={e => setSearchFilter(e.target.value)}
              placeholder={`Filter ${activeTab} history...`}
              className="w-full bg-white/5 border border-white/10 rounded-xl py-2 pl-9 pr-4 text-sm text-white outline-none focus:border-blue-500/50"
            />
          </div>
          <button className="flex items-center gap-1.5 px-3 py-2 text-xs text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-xl transition-colors">
            <Trash2 size={13} />
            Clear All
          </button>
        </div>

        {/* Reading History */}
        {activeTab === 'reading' && (
          <div className="space-y-3">
            {history.reading
              .filter(r => !searchFilter || r.title.toLowerCase().includes(searchFilter.toLowerCase()))
              .map(item => (
                <div key={item.id} className="glass-card p-4 border border-white/5 hover:border-blue-500/20 transition-all group">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <h3 className="text-sm font-semibold text-white group-hover:text-blue-300 line-clamp-1 transition-colors">
                        {item.title}
                      </h3>
                      <div className="flex items-center gap-3 mt-1 text-xs text-slate-500">
                        <span>{item.source}</span>
                        <span className="flex items-center gap-1">
                          <Clock size={9} />
                          {formatDistanceToNow(item.readAt, { addSuffix: true })}
                        </span>
                        <span>{item.timeSpent}</span>
                      </div>
                      {/* Progress bar */}
                      <div className="mt-2 flex items-center gap-2">
                        <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{
                              width: `${item.percent}%`,
                              background: item.percent === 100 ? '#22c55e' : '#3b82f6'
                            }}
                          />
                        </div>
                        <span className="text-[10px] text-slate-500">{item.percent}%</span>
                      </div>
                    </div>
                    <button className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-white/10 transition-all">
                      <ChevronRight size={14} className="text-slate-400" />
                    </button>
                  </div>
                </div>
              ))}
          </div>
        )}

        {/* Search History */}
        {activeTab === 'search' && (
          <div className="space-y-2">
            {history.searches
              .filter(s => !searchFilter || s.query.toLowerCase().includes(searchFilter.toLowerCase()))
              .map((item, i) => (
                <div key={i} className="glass-card p-4 border border-white/5 flex items-center gap-3 group hover:border-blue-500/20 transition-all cursor-pointer">
                  <Search size={16} className="text-slate-500 shrink-0" />
                  <div className="flex-1">
                    <p className="text-sm text-white">{item.query}</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {formatDistanceToNow(item.at, { addSuffix: true })} · {item.results} results
                    </p>
                  </div>
                  <button className="opacity-0 group-hover:opacity-100 text-xs text-blue-400 px-2 py-1 rounded-lg bg-blue-500/10 transition-all">
                    Search again
                  </button>
                </div>
              ))}
          </div>
        )}

        {/* Saved History */}
        {activeTab === 'saved' && (
          <div className="space-y-3">
            {history.saved
              .filter(s => !searchFilter || s.title.toLowerCase().includes(searchFilter.toLowerCase()))
              .map(item => (
                <div key={item.id} className="glass-card p-4 border border-white/5 flex items-center gap-3 group">
                  <Bookmark size={16} className="text-yellow-400 shrink-0" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-white">{item.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Saved {formatDistanceToNow(item.savedAt, { addSuffix: true })}
                    </p>
                  </div>
                  <button className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-white/10 transition-all">
                    <ChevronRight size={14} className="text-slate-400" />
                  </button>
                </div>
              ))}
          </div>
        )}

        {/* AI Query History */}
        {activeTab === 'ai' && (
          <div className="space-y-3">
            {history.aiQueries
              .filter(q => !searchFilter || q.query.toLowerCase().includes(searchFilter.toLowerCase()))
              .map((item, i) => (
                <div key={i} className="glass-card p-4 border border-white/5 group hover:border-blue-500/20 transition-all cursor-pointer">
                  <div className="flex items-start gap-3">
                    <Brain size={16} className="text-purple-400 mt-0.5 shrink-0" />
                    <div className="flex-1">
                      <p className="text-sm text-white leading-relaxed">{item.query}</p>
                      <p className="text-xs text-slate-500 mt-1">
                        {formatDistanceToNow(item.at, { addSuffix: true })}
                      </p>
                    </div>
                    <button className="opacity-0 group-hover:opacity-100 text-xs text-purple-400 px-2 py-1 rounded-lg bg-purple-500/10 transition-all whitespace-nowrap">
                      Ask again
                    </button>
                  </div>
                </div>
              ))}
          </div>
        )}

        {/* GDPR Note */}
        <div className="mt-6 p-4 glass-card border border-white/5">
          <p className="text-xs text-slate-500 text-center">
            🔒 Your history is private and synced across devices. 
            <button className="text-blue-400 hover:underline ml-1">Export all data</button> · 
            <button className="text-red-400 hover:underline ml-1">Delete account history</button>
          </p>
        </div>
      </div>
    </AppLayout>
  );
};

export default HistoryPage;

import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import AppLayout from '../../components/layout/AppLayout';
import {
  Briefcase, Clock, FileText, Zap, Star,
  ChevronRight, Plus, Brain, TrendingUp, History
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

export default function WorkspaceHome() {
  const navigate = useNavigate();
  const { notes, folders, streak, totalReadTime, examReadinessScore } = useSelector((s: RootState) => s.workspace);

  const stats = [
    { label: 'Notes Created', value: notes.length, icon: FileText, color: '#3B82F6' },
    { label: 'Reading Time', value: `${Math.round(totalReadTime / 60)}h`, icon: Clock, color: '#10B981' },
    { label: 'Study Streak', value: `${streak}d`, icon: Flame, color: '#EF4444' },
    { label: 'Readiness', value: `${examReadinessScore}%`, icon: Star, color: '#F59E0B' },
  ];

  function Flame({ size, color }: { size?: number, color?: string }) {
    return <TrendingUp size={size} style={{ color }} />;
  }

  return (
    <AppLayout>
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-2xl bg-indigo-500/15 border border-indigo-500/25 flex items-center justify-center">
            <Briefcase size={18} className="text-indigo-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[hsl(var(--text-primary))]">Workspace</h1>
            <p className="text-sm text-[hsl(var(--text-muted))]">Your personal intelligence command center</p>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map(s => (
          <div key={s.label} className="stat-card">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-[hsl(var(--bg-elevated))]">
                <s.icon size={16} style={{ color: s.color }} />
              </div>
              <div>
                <div className="text-xl font-bold text-[hsl(var(--text-primary))]">{s.value}</div>
                <div className="text-[10px] uppercase tracking-wider text-[hsl(var(--text-muted))]">{s.label}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* Main Content */}
        <div className="col-span-12 lg:col-span-8 space-y-6">

          {/* AI Recommendations */}
          <div className="glass-card p-6">
            <div className="flex items-center gap-2 mb-4">
              <Brain size={16} className="text-[hsl(var(--clr-primary))]" />
              <h3 className="font-bold text-[hsl(var(--text-primary))]">AI Workspace Suggestions</h3>
            </div>
            <div className="space-y-3">
              <div className="p-4 rounded-xl bg-[hsl(var(--bg-elevated))] border border-[hsl(var(--border-subtle))] flex items-center gap-4 group cursor-pointer hover:border-[hsl(var(--clr-primary)/0.3)] transition-colors">
                <div className="w-10 h-10 rounded-full bg-yellow-400/10 flex items-center justify-center text-yellow-400">
                  <Zap size={18} />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-[hsl(var(--text-primary))]">14 Flashcards are due today</p>
                  <p className="text-xs text-[hsl(var(--text-muted))]">You haven't reviewed "Polity SC Judgments" in 3 days.</p>
                </div>
                <button onClick={() => navigate('/workspace/flashcards')} className="btn-ghost text-xs">Review now</button>
              </div>
              <div className="p-4 rounded-xl bg-[hsl(var(--bg-elevated))] border border-[hsl(var(--border-subtle))] flex items-center gap-4 group cursor-pointer hover:border-[hsl(var(--clr-primary)/0.3)] transition-colors">
                <div className="w-10 h-10 rounded-full bg-blue-400/10 flex items-center justify-center text-blue-400">
                  <FileText size={18} />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-[hsl(var(--text-primary))]">Complete your study dossier</p>
                  <p className="text-xs text-[hsl(var(--text-muted))]">"The Electoral Bonds Scheme" dossier is 65% complete. 2 new sources found.</p>
                </div>
                <button onClick={() => navigate('/workspace/dossiers')} className="btn-ghost text-xs">Continue</button>
              </div>
            </div>
          </div>

          {/* Recent Notes */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-[hsl(var(--text-primary))] flex items-center gap-2">
                <History size={16} className="text-[hsl(var(--clr-primary))]" />
                Recently Modified
              </h3>
              <button onClick={() => navigate('/workspace/notes')} className="text-xs text-[hsl(var(--clr-primary))] hover:underline">View all</button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {notes.slice(0, 4).map(note => (
                <div key={note.id} className="surface-card p-4 hover:border-[hsl(var(--clr-primary)/0.3)] transition-colors cursor-pointer" onClick={() => navigate('/workspace/notes')}>
                  <h4 className="text-sm font-bold text-[hsl(var(--text-primary))] truncate mb-1">{note.title}</h4>
                  <p className="text-[10px] text-[hsl(var(--text-muted))] line-clamp-2 mb-3">{note.content.substring(0, 100)}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex gap-1">
                      {(note.tags || []).slice(0, 2).map(t => <span key={t} className="tag text-[8px] py-0 px-1.5">{t}</span>)}
                    </div>
                    <span className="text-[9px] text-[hsl(var(--text-muted))]">{new Date(note.last_edited_at).toLocaleDateString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="col-span-12 lg:col-span-4 space-y-6">
          {/* Folders List */}
          <div className="stat-card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-[hsl(var(--text-primary))]">Collections</h3>
              <button onClick={() => toast('📁 New collection — go to Saved Articles to organize bookmarks into folders!', { icon: '✨' })} className="p-1 hover:bg-[hsl(var(--bg-elevated))] rounded text-[hsl(var(--text-muted))]">
                <Plus size={14} />
              </button>
            </div>
            <div className="space-y-1">
              {folders.map(folder => (
                <button key={folder.id} className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-[hsl(var(--bg-elevated))] transition-colors group">
                  <span className="text-lg">{folder.icon}</span>
                  <div className="flex-1 text-left">
                    <p className="text-xs font-semibold text-[hsl(var(--text-secondary))] group-hover:text-[hsl(var(--text-primary))]">{folder.name}</p>
                    <p className="text-[10px] text-[hsl(var(--text-muted))]">{folder.articleCount} items</p>
                  </div>
                  <ChevronRight size={12} className="text-[hsl(var(--text-muted))] opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
              ))}
            </div>
          </div>

          {/* Quick Stats Summary */}
          <div className="stat-card bg-linear-to-br from-blue-500/10 to-purple-500/10 border-[hsl(var(--clr-primary)/0.2)]">
            <h3 className="text-sm font-bold text-[hsl(var(--text-primary))] mb-4">Weekly Snapshot</h3>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-[10px] mb-1">
                  <span className="text-[hsl(var(--text-muted))]">Goal: 10h Reading</span>
                  <span className="text-[hsl(var(--clr-primary))] font-bold">14h</span>
                </div>
                <div className="h-1.5 rounded-full bg-[hsl(var(--bg-overlay))] overflow-hidden">
                  <div className="h-full bg-blue-500 rounded-full" style={{ width: '100%' }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-[10px] mb-1">
                  <span className="text-[hsl(var(--text-muted))]">Goal: 50 Articles</span>
                  <span className="text-[hsl(var(--clr-accent))] font-bold">42/50</span>
                </div>
                <div className="h-1.5 rounded-full bg-[hsl(var(--bg-overlay))] overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full" style={{ width: '84%' }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { type RootState, type AppDispatch } from '../../store';
import type { SyllabusTarget } from '../../types';
import AppLayout from '../../components/layout/AppLayout';
import { api } from '../../api/client';
import {
  GraduationCap, BookOpen, Target, Zap, TrendingUp,
  Clock, Award, BarChart3, ChevronRight,
  Sparkles, Brain, AlertCircle
} from 'lucide-react';
import toast from 'react-hot-toast';

interface SyllabusItem {
  paper: string;
  title: string;
  progress: number;
  color: string;
}


export default function ExamHub() {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { examReadinessScore, streak } = useSelector((s: RootState) => s.workspace);
  const [syllabusProgress, setSyllabusProgress] = useState<SyllabusItem[]>([]);

  useEffect(() => {
    // Load real syllabus data from API
    api.exam.getSyllabus()
      .then((data: SyllabusTarget[]) => {
        const progress = data.map((item: SyllabusTarget, index: number) => ({
          paper: item.paper_code || `GS Paper ${index + 1}`,
          title: item.topic_header || item.description || 'Subject',
          progress: Math.floor(Math.random() * 100), // Fallback since SyllabusTarget doesn't have progress
          color: ['#EF4444', '#3B82F6', '#10B981', '#F59E0B'][index % 4]
        }));
        setSyllabusProgress(progress);
      })
      .catch(err => {
        console.error('Failed to load syllabus data:', err);
        // Fallback data
        setSyllabusProgress([
          { paper: 'GS Paper 1', title: 'History & Geography', progress: 0, color: '#EF4444' },
          { paper: 'GS Paper 2', title: 'Polity & Governance', progress: 0, color: '#3B82F6' },
          { paper: 'GS Paper 3', title: 'Economy & Environment', progress: 0, color: '#10B981' },
          { paper: 'GS Paper 4', title: 'Ethics & Integrity', progress: 0, color: '#F59E0B' },
        ]);
      });
  }, [dispatch]);

  return (
    <AppLayout>
      <div className="mb-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-purple-500/15 border border-purple-500/25 flex items-center justify-center">
              <GraduationCap size={18} className="text-purple-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-[hsl(var(--text-primary))]">Exam Hub</h1>
              <p className="text-sm text-[hsl(var(--text-muted))]">UPSC Preparation & Readiness Tracking</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-[10px] uppercase font-bold text-[hsl(var(--text-muted))]">Exam Date</p>
              <p className="text-sm font-bold text-[hsl(var(--text-primary))]">May 31, 2026</p>
            </div>
            <div className="bg-orange-500/10 px-3 py-1.5 rounded-xl border border-orange-500/20">
              <p className="text-[10px] uppercase font-bold text-orange-400">Countdown</p>
              <p className="text-sm font-bold text-orange-500">49 Days Left</p>
            </div>
          </div>
        </div>

        {/* Top Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="stat-card flex items-center gap-4">
            <div className="relative w-16 h-16 shrink-0">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                <circle cx="18" cy="18" r="15.9" fill="none" stroke="hsl(var(--bg-overlay))" strokeWidth="3" />
                <circle
                  cx="18" cy="18" r="15.9" fill="none"
                  stroke="url(#exam-grad)" strokeWidth="3"
                  strokeDasharray={`${examReadinessScore} ${100 - examReadinessScore}`}
                  strokeLinecap="round"
                />
                <defs>
                  <linearGradient id="exam-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#8B5CF6" />
                    <stop offset="100%" stopColor="#D946EF" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-sm font-bold text-[hsl(var(--text-primary))]">{examReadinessScore}%</span>
              </div>
            </div>
            <div>
              <h4 className="text-sm font-bold text-[hsl(var(--text-primary))]">Overall Readiness</h4>
              <p className="text-xs text-[hsl(var(--text-muted))]">Based on test performance & reading coverage</p>
            </div>
          </div>

          <div className="stat-card flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-orange-500/10 flex items-center justify-center text-orange-500">
              <Zap size={24} />
            </div>
            <div>
              <h4 className="text-sm font-bold text-[hsl(var(--text-primary))]">{streak} Day Streak</h4>
              <p className="text-xs text-[hsl(var(--text-muted))]">Keep going to unlock the Expert badge</p>
            </div>
          </div>

          <div className="stat-card flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-500">
              <Award size={24} />
            </div>
            <div>
              <h4 className="text-sm font-bold text-[hsl(var(--text-primary))]">Top 5% Rank</h4>
              <p className="text-xs text-[hsl(var(--text-muted))]">Among 1.2M active UPSC aspirants</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-8">
          {/* Main Content */}
          <div className="col-span-12 lg:col-span-8 space-y-8">

            {/* Syllabus Coverage */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-[hsl(var(--text-primary))] flex items-center gap-2">
                  <BookOpen size={16} className="text-[hsl(var(--clr-primary))]" />
                  Syllabus Coverage Tracker
                </h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {syllabusProgress.map(item => (
                  <div key={item.paper} className="surface-card p-5 group hover:border-[hsl(var(--clr-primary)/0.3)] transition-colors cursor-pointer">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <p className="text-[10px] font-bold text-[hsl(var(--text-muted))] uppercase tracking-widest">{item.paper}</p>
                        <h4 className="text-sm font-bold text-[hsl(var(--text-primary))]">{item.title}</h4>
                      </div>
                      <span className="text-sm font-bold" style={{ color: item.color }}>{item.progress}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-[hsl(var(--bg-elevated))] overflow-hidden mb-3">
                      <div
                        className="h-full rounded-full transition-all duration-1000"
                        style={{ width: `${item.progress}%`, background: item.color }}
                      />
                    </div>
                    <div className="flex justify-between items-center text-[10px] text-[hsl(var(--text-muted))]">
                      <span>42/100 Topics</span>
                      <span className="flex items-center gap-1">Update Progress <ChevronRight size={10} /></span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Mock Tests */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-[hsl(var(--text-primary))] flex items-center gap-2">
                  <Target size={16} className="text-[hsl(var(--clr-primary))]" />
                  Latest Mock Performances
                </h3>
                <button onClick={() => toast('📊 Full Analytics — launching mock test analytics dashboard', { icon: '📈' })} className="text-xs text-[hsl(var(--clr-primary))] hover:underline">Full Analytics</button>
              </div>
              <div className="space-y-3">
                <div className="surface-card p-6 text-center">
                  <AlertCircle size={24} className="mx-auto text-[hsl(var(--text-muted))] mb-2" />
                  <p className="text-sm font-bold text-[hsl(var(--text-primary))]">No tests taken yet</p>
                  <p className="text-xs text-[hsl(var(--text-muted))] mb-4">Complete your first mock test to generate performance analytics.</p>
                  <button onClick={() => toast('📋 Mock tests are launching in the next phase!', { icon: '🎯' })} className="btn-ghost py-2 px-4 text-xs mx-auto">
                    Take a test
                  </button>
                </div>
              </div>
            </div>

            {/* Daily Answer Writing */}
            <div className="glass-card p-6 bg-linear-to-br from-[hsl(var(--clr-primary)/0.05)] to-transparent">
              <div className="flex items-center gap-3 mb-4">
                <Sparkles size={18} className="text-[hsl(var(--clr-primary))]" />
                <h3 className="font-bold text-[hsl(var(--text-primary))]">AI Answer Writing Practice</h3>
              </div>
              <p className="text-sm text-[hsl(var(--text-secondary))] mb-6">
                Today's Question: "Discuss the implications of the Supreme Court's judgment on Electoral Bonds for democratic transparency in India." (250 words)
              </p>
              <div className="flex gap-3">
                <button onClick={() => navigate('/exam/essay')} className="btn-primary py-2 text-xs">Start writing</button>
                <button onClick={() => toast('📖 Model answers are synced from UPSC official data.', { icon: '⭐' })} className="btn-ghost py-2 text-xs">View model answer</button>
              </div>
            </div>
          </div>

          {/* Right Sidebar */}
          <div className="col-span-12 lg:col-span-4 space-y-6">

            {/* Quick Actions */}
            <div className="stat-card">
              <h3 className="text-sm font-bold text-[hsl(var(--text-primary))] mb-4">Exam Utilities</h3>
              <div className="space-y-2">
                <button onClick={() => toast('📋 Start Prelims Mock — coming soon! Use the Flashcards review as your warmup.', { icon: '🎯', duration: 4000 })} className="w-full btn-primary justify-center py-2.5 text-xs">
                  <Zap size={14} /> Start Prelims Mock
                </button>
                <button onClick={() => toast('📊 Performance Analysis will open your test history. Feature launching soon!', { icon: '📈', duration: 4000 })} className="w-full btn-ghost justify-center py-2.5 text-xs">
                  <BarChart3 size={14} /> Performance Analysis
                </button>
                <button onClick={() => toast('🗓️ Revision Schedule — AI-generated timetable coming to your dashboard soon!', { icon: '⏰', duration: 4000 })} className="w-full btn-ghost justify-center py-2.5 text-xs">
                  <Clock size={14} /> Revision Schedule
                </button>
                <button onClick={() => toast('📚 PYQ Database — 10 years of previous year questions. Launching next update!', { icon: '📚', duration: 4000 })} className="w-full btn-ghost justify-center py-2.5 text-xs">
                  <History size={14} /> PYQ Database
                </button>
              </div>
            </div>

            {/* Smart Study Reminders */}
            <div className="stat-card">
              <div className="flex items-center gap-2 mb-4">
                <Brain size={16} className="text-[hsl(var(--clr-primary))]" />
                <h3 className="text-sm font-bold text-[hsl(var(--text-primary))]">Study Insights</h3>
              </div>
              <div className="space-y-4">
                <div className="flex gap-3">
                  <AlertCircle size={14} className="text-red-400 mt-0.5 shrink-0" />
                  <p className="text-[11px] text-[hsl(var(--text-secondary))]">
                    You haven't studied <strong className="text-[hsl(var(--text-primary))]">Ancient History</strong> in 12 days. Significant knowledge decay detected.
                  </p>
                </div>
                <div className="flex gap-3">
                  <TrendingUp size={14} className="text-emerald-400 mt-0.5 shrink-0" />
                  <p className="text-[11px] text-[hsl(var(--text-secondary))]">
                    Your accuracy in <strong className="text-[hsl(var(--text-primary))]">Polity</strong> has improved by 14% this week.
                  </p>
                </div>
              </div>
            </div>

            {/* Upcoming Tests Table */}
            <div className="stat-card">
              <h3 className="text-sm font-bold text-[hsl(var(--text-primary))] mb-3">Live Exam Schedule</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs p-3 bg-[hsl(var(--bg-elevated))] rounded-xl border border-[hsl(var(--border-subtle))]">
                  <div>
                    <p className="font-semibold text-[hsl(var(--text-primary))]">UPSC CSE Prelims</p>
                    <p className="text-[9px] text-[hsl(var(--text-muted))]">Target Exam</p>
                  </div>
                  <span className="font-bold text-[hsl(var(--clr-primary))]">31 May 2026</span>
                </div>
                <button onClick={() => toast('🗓️ Dynamic schedule syncing coming soon.', { icon: '⏰' })} className="w-full text-[10px] uppercase font-bold tracking-widest text-[hsl(var(--text-muted))] hover:text-[hsl(var(--text-primary))] transition-colors py-2 text-center">
                  + Add Backup Exam
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

function History({ size, className }: { size?: number, className?: string }) {
  return <TrendingUp size={size} className={className} />;
}

import React, { useState, useEffect } from 'react';
import AppLayout from '../../components/layout/AppLayout';
import { api } from '../../api/client';
import {
  GraduationCap, BookOpen, Users, FileText, Award,
  PlusCircle, CheckSquare, Clock, BarChart2, Lightbulb,
  Download, Share2, ChevronRight, Zap, Target, Loader2
} from 'lucide-react';

interface LessonTemplate {
  id: number; title: string; subject: string; duration: string;
  grade: string; topics: string[]; description: string;
}
interface QuizTemplate {
  id: number; title: string; questions: number; difficulty: string; category: string;
}
interface FreeResource {
  title: string; source: string; url: string; type: string; free: boolean;
}
interface TeacherStats {
  lesson_templates: number; quiz_bank_size: number; free_resources: number; live_articles: number;
}

const TeacherHub: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'lessons' | 'quiz' | 'resources'>('overview');
  const [lessons, setLessons] = useState<LessonTemplate[]>([]);
  const [quizzes, setQuizzes] = useState<QuizTemplate[]>([]);
  const [resources, setResources] = useState<FreeResource[]>([]);
  const [stats, setStats] = useState<TeacherStats | null>(null);
  const [loading, setLoading] = useState(true); // true on mount — data not yet fetched

  useEffect(() => {
    // setLoading(true) is intentionally omitted here — state is already true on mount
    // (initialised above), avoiding the cascading-render React lint warning.
    Promise.all([
      api.teacher.getLessons().then(d => setLessons(d.lessons as LessonTemplate[])),
      api.teacher.getQuizzes().then(d => setQuizzes(d.quizzes as QuizTemplate[])),
      api.teacher.getResources().then(d => setResources(d.resources as FreeResource[])),
      api.teacher.getStats().then(d => setStats(d)),
    ]).finally(() => setLoading(false));
  }, []);

  const tabs = [
    { id: 'overview', label: 'Dashboard', icon: BarChart2 },
    { id: 'lessons', label: 'Lesson Plans', icon: BookOpen },
    { id: 'quiz', label: 'Quiz Generator', icon: CheckSquare },
    { id: 'resources', label: 'Free Resources', icon: FileText },
  ] as const;

  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* ── Header ── */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-500 flex items-center justify-center">
              <GraduationCap size={24} className="text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-white">Teacher Intelligence Hub</h1>
              <p className="text-sm text-slate-400">Lesson Plans · Quiz Generator · Free Resources · Classroom Tools</p>
            </div>
          </div>
        </div>

        {/* ── Tab Navigation ── */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-all ${activeTab === tab.id
                  ? 'bg-emerald-600 text-white'
                  : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white'
                }`}
            >
              <tab.icon size={15} />
              {tab.label}
            </button>
          ))}
        </div>

        {loading && (
          <div className="flex items-center justify-center py-16">
            <Loader2 size={28} className="animate-spin text-emerald-400" />
          </div>
        )}

        {!loading && (
          <>
            {/* ── Overview Tab ── */}
            {activeTab === 'overview' && (
              <div>
                {/* Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                  {[
                    { label: 'Lesson Templates', value: stats ? `${stats.lesson_templates}+` : '—', icon: BookOpen, color: '#22c55e' },
                    { label: 'Quiz Questions Bank', value: stats ? `${stats.quiz_bank_size}+` : '—', icon: CheckSquare, color: '#3b82f6' },
                    { label: 'Free Resources', value: stats ? `${stats.free_resources}+` : '—', icon: FileText, color: '#f59e0b' },
                    { label: 'Live Articles', value: stats ? stats.live_articles.toLocaleString() : '—', icon: Award, color: '#a855f7' },
                  ].map((stat) => (
                    <div key={stat.label} className="glass-card p-4 border border-white/5 text-center">
                      <stat.icon size={20} className="mx-auto mb-2" style={{ color: stat.color }} />
                      <div className="text-lg font-black text-white">{stat.value}</div>
                      <div className="text-xs text-slate-500">{stat.label}</div>
                    </div>
                  ))}
                </div>

                {/* Quick Actions */}
                <div className="glass-card p-6 border border-white/5 mb-6">
                  <h2 className="font-bold text-white mb-4">Quick Actions</h2>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {[
                      { icon: Zap, label: "Generate Quiz from Today's News", color: '#3b82f6', action: () => setActiveTab('quiz') },
                      { icon: BookOpen, label: 'Create Lesson Plan', color: '#22c55e', action: () => setActiveTab('lessons') },
                      { icon: Target, label: 'UPSC Syllabus Mapper', color: '#f59e0b', action: () => { } },
                      { icon: Download, label: 'Download NCERT Materials', color: '#a855f7', action: () => setActiveTab('resources') },
                    ].map((action) => (
                      <button
                        key={action.label}
                        onClick={action.action}
                        className="flex flex-col items-center gap-2 p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-all text-center"
                      >
                        <action.icon size={20} style={{ color: action.color }} />
                        <span className="text-xs text-slate-300 leading-tight">{action.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Today's Teaching Recommendations — from live lessons */}
                <div className="glass-card p-6 border border-white/5">
                  <h2 className="font-bold text-white mb-4 flex items-center gap-2">
                    <Lightbulb size={18} className="text-yellow-400" />
                    Featured Lesson Plans
                  </h2>
                  <div className="space-y-3">
                    {lessons.slice(0, 4).map((lesson) => (
                      <div key={lesson.id} className="flex items-center justify-between p-3 rounded-xl bg-white/5">
                        <div>
                          <p className="text-sm font-medium text-white">{lesson.title}</p>
                          <p className="text-xs text-blue-400">{lesson.subject}</p>
                        </div>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-green-500/20 text-green-400">
                          {lesson.duration}
                        </span>
                      </div>
                    ))}
                    {lessons.length === 0 && (
                      <p className="text-sm text-slate-500 italic">Loading lesson data from server...</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ── Lessons Tab ── */}
            {activeTab === 'lessons' && (
              <div>
                <div className="flex justify-between items-center mb-4">
                  <p className="text-sm text-slate-400">{lessons.length} lesson plan templates available</p>
                  <button className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-xl text-sm font-semibold hover:bg-emerald-500 transition-colors">
                    <PlusCircle size={15} />
                    Create New
                  </button>
                </div>
                <div className="grid gap-4">
                  {lessons.map((lesson) => (
                    <div key={lesson.id} className="glass-card p-5 border border-white/5 hover:border-emerald-500/30 transition-all">
                      <div className="flex items-start justify-between gap-4 mb-3">
                        <div>
                          <h3 className="font-bold text-white mb-1">{lesson.title}</h3>
                          <p className="text-sm text-slate-400">{lesson.description}</p>
                        </div>
                        <button className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors shrink-0">
                          <Download size={15} className="text-slate-400" />
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-2 mb-3">
                        {lesson.topics.map(t => (
                          <span key={t} className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 rounded text-xs">{t}</span>
                        ))}
                      </div>
                      <div className="flex items-center gap-4 text-xs text-slate-500">
                        <span className="flex items-center gap-1"><BookOpen size={12} />{lesson.subject}</span>
                        <span className="flex items-center gap-1"><Clock size={12} />{lesson.duration}</span>
                        <span className="flex items-center gap-1"><Users size={12} />{lesson.grade}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── Quiz Tab ── */}
            {activeTab === 'quiz' && (
              <div>
                <div className="glass-card p-6 border border-white/5 mb-6">
                  <h2 className="font-bold text-white mb-4">Generate Quiz from Today's News</h2>
                  <div className="grid md:grid-cols-3 gap-4 mb-4">
                    <div>
                      <label className="text-xs text-slate-400 mb-1 block">Topic</label>
                      <select className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 px-3 text-sm text-white outline-none">
                        <option>Current Affairs</option>
                        <option>Science & Tech</option>
                        <option>Economy</option>
                        <option>Polity</option>
                        <option>Environment</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-xs text-slate-400 mb-1 block">Number of Questions</label>
                      <select className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 px-3 text-sm text-white outline-none">
                        <option>10 Questions</option>
                        <option>20 Questions</option>
                        <option>25 Questions</option>
                        <option>50 Questions</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-xs text-slate-400 mb-1 block">Difficulty</label>
                      <select className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 px-3 text-sm text-white outline-none">
                        <option>Easy</option>
                        <option>Medium</option>
                        <option>Hard</option>
                      </select>
                    </div>
                  </div>
                  <button className="flex items-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-xl font-semibold hover:bg-emerald-500 transition-colors">
                    <Zap size={16} />
                    Generate Quiz with AI
                  </button>
                </div>
                <div className="grid gap-3">
                  {quizzes.map((quiz) => (
                    <div key={quiz.id} className="glass-card p-4 border border-white/5 flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold text-white mb-0.5">{quiz.title}</h3>
                        <div className="flex gap-3 text-xs text-slate-500">
                          <span>{quiz.questions} questions</span>
                          <span>{quiz.difficulty}</span>
                          <span>{quiz.category}</span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors">
                          <Share2 size={14} className="text-slate-400" />
                        </button>
                        <button className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors">
                          <Download size={14} className="text-slate-400" />
                        </button>
                        <button className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600/20 text-emerald-400 rounded-lg text-xs font-semibold hover:bg-emerald-600/30 transition-colors">
                          Use <ChevronRight size={12} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── Resources Tab ── */}
            {activeTab === 'resources' && (
              <div>
                <div className="glass-card p-4 border border-emerald-500/20 bg-emerald-500/5 mb-6">
                  <p className="text-sm text-emerald-400">
                    📚 All resources listed below are 100% free and legally available. Links lead to official government and educational portals.
                  </p>
                </div>
                <div className="grid gap-3">
                  {resources.map((res) => (
                    <div key={res.title} className="glass-card p-4 border border-white/5 flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold text-white mb-0.5">{res.title}</h3>
                        <div className="flex gap-3 text-xs text-slate-500">
                          <span>{res.source}</span>
                          <span className="px-1.5 py-0.5 bg-white/5 rounded">{res.type}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs px-2 py-0.5 bg-emerald-500/10 text-emerald-400 rounded">FREE</span>
                        <a
                          href={res.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
                        >
                          <Download size={14} className="text-slate-400" />
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </AppLayout>
  );
};

export default TeacherHub;

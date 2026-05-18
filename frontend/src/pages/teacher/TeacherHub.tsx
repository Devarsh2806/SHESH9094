import React, { useState } from 'react';
import AppLayout from '../../components/layout/AppLayout';
import {
  GraduationCap, BookOpen, Users, FileText, Award, 
  PlusCircle, CheckSquare, Clock, BarChart2, Lightbulb,
  Download, Share2, ChevronRight, Zap, Target
} from 'lucide-react';

// ─── Mock lesson data (populated until backend integration) ───────────────────
const LESSON_TEMPLATES = [
  {
    id: 1, title: 'Current Affairs Discussion Template',
    subject: 'Social Studies / GS', duration: '45 min',
    grade: 'Class 9-12', topics: ['Recent Events', 'Critical Thinking', 'News Literacy'],
    description: 'A structured lesson plan for discussing recent news events with students, developing critical analysis skills.'
  },
  {
    id: 2, title: 'Media Literacy & Fake News Detection',
    subject: 'Language Arts / GS', duration: '60 min',
    grade: 'Class 8-12', topics: ['Source Credibility', 'Fact-Checking', 'Digital Literacy'],
    description: 'Teach students to evaluate news sources, identify bias, and distinguish credible reporting from misinformation.'
  },
  {
    id: 3, title: 'UPSC Current Affairs Weekly Review',
    subject: 'UPSC Preparation', duration: '90 min',
    grade: 'Undergraduate+', topics: ['GS1', 'GS2', 'GS3', 'Environment', 'Economy'],
    description: 'Weekly review session structure for coaching centers covering all UPSC GS papers with current affairs integration.'
  },
  {
    id: 4, title: 'Economics in Today\'s News',
    subject: 'Economics', duration: '50 min',
    grade: 'Class 11-12', topics: ['GDP', 'Inflation', 'Monetary Policy', 'Trade'],
    description: 'Connect economic theory to real current events using live examples from financial news.'
  },
];

const QUIZ_TEMPLATES = [
  { id: 1, title: 'Weekly Current Affairs Quiz', questions: 10, difficulty: 'Medium', category: 'Current Affairs' },
  { id: 2, title: 'UPSC Prelims MCQ Set', questions: 25, difficulty: 'Hard', category: 'UPSC' },
  { id: 3, title: 'Science & Technology News Quiz', questions: 15, difficulty: 'Easy', category: 'Science' },
  { id: 4, title: 'Geography Events Quiz', questions: 12, difficulty: 'Medium', category: 'Geography' },
];

const RESOURCES = [
  { title: 'NCERTs — All Classes All Subjects', source: 'ncert.nic.in', type: 'Textbook', free: true },
  { title: 'PRS Legislative Research Reports', source: 'prsindia.org', type: 'Policy', free: true },
  { title: 'Economic Survey 2024-25', source: 'mospi.gov.in', type: 'Government', free: true },
  { title: 'RBI Annual Report 2024', source: 'rbi.org.in', type: 'Finance', free: true },
  { title: 'India Year Book 2025', source: 'publications.gov.in', type: 'Reference', free: true },
];

const TeacherHub: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'lessons' | 'quiz' | 'resources'>('overview');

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
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-all ${
                activeTab === tab.id
                  ? 'bg-emerald-600 text-white'
                  : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white'
              }`}
            >
              <tab.icon size={15} />
              {tab.label}
            </button>
          ))}
        </div>

        {/* ── Overview Tab ── */}
        {activeTab === 'overview' && (
          <div>
            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              {[
                { label: 'Lesson Templates', value: '50+', icon: BookOpen, color: '#22c55e' },
                { label: 'Quiz Questions Bank', value: '500+', icon: CheckSquare, color: '#3b82f6' },
                { label: 'Free Resources', value: '200+', icon: FileText, color: '#f59e0b' },
                { label: 'Free Materials', value: 'NCERT + Gov', icon: Award, color: '#a855f7' },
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
                  { icon: Zap, label: 'Generate Quiz from Today\'s News', color: '#3b82f6' },
                  { icon: BookOpen, label: 'Create Lesson Plan', color: '#22c55e' },
                  { icon: Target, label: 'UPSC Syllabus Mapper', color: '#f59e0b' },
                  { icon: Download, label: 'Download NCERT Materials', color: '#a855f7' },
                ].map((action) => (
                  <button
                    key={action.label}
                    className="flex flex-col items-center gap-2 p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-all text-center"
                  >
                    <action.icon size={20} style={{ color: action.color }} />
                    <span className="text-xs text-slate-300 leading-tight">{action.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Today's Teaching Recommendations */}
            <div className="glass-card p-6 border border-white/5">
              <h2 className="font-bold text-white mb-4 flex items-center gap-2">
                <Lightbulb size={18} className="text-yellow-400" />
                Today's Teaching Recommendations
              </h2>
              <div className="space-y-3">
                {[
                  { topic: 'AI & Machine Learning Impact on Employment', gs: 'GS3 — Technology', relevance: 'High' },
                  { topic: 'India\'s Space Programme Updates', gs: 'GS3 — Space Technology', relevance: 'High' },
                  { topic: 'Climate Change Summit Outcomes', gs: 'GS3 — Environment', relevance: 'Medium' },
                  { topic: 'Supreme Court Recent Judgments', gs: 'GS2 — Polity', relevance: 'High' },
                ].map((rec) => (
                  <div key={rec.topic} className="flex items-center justify-between p-3 rounded-xl bg-white/5">
                    <div>
                      <p className="text-sm font-medium text-white">{rec.topic}</p>
                      <p className="text-xs text-blue-400">{rec.gs}</p>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      rec.relevance === 'High' 
                        ? 'bg-green-500/20 text-green-400' 
                        : 'bg-yellow-500/20 text-yellow-400'
                    }`}>
                      {rec.relevance}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── Lessons Tab ── */}
        {activeTab === 'lessons' && (
          <div>
            <div className="flex justify-between items-center mb-4">
              <p className="text-sm text-slate-400">{LESSON_TEMPLATES.length} lesson plan templates available</p>
              <button className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-xl text-sm font-semibold hover:bg-emerald-500 transition-colors">
                <PlusCircle size={15} />
                Create New
              </button>
            </div>
            <div className="grid gap-4">
              {LESSON_TEMPLATES.map((lesson) => (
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
              {QUIZ_TEMPLATES.map((quiz) => (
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
              {RESOURCES.map((res) => (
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
                    <button className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors">
                      <Download size={14} className="text-slate-400" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
};

export default TeacherHub;

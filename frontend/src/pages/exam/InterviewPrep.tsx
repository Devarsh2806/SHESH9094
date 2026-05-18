import React, { useState, useEffect } from 'react';
import AppLayout from '../../components/layout/AppLayout';
import { Mic, BookOpen, Clock, Target, Sparkles, ChevronRight, Brain, Star, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../api/client';
import toast from 'react-hot-toast';

interface Question {
  id: number;
  topic: string;
  question: string;
  level: string;
  time: string;
}

interface Stats {
  questionsPracticed: number;
  avgAnswerTime: string;
  personalityScore: number;
}

interface QuestionResponse {
  id?: number;
  topic?: string;
  subject?: string;
  question?: string;
  text?: string;
  level?: string;
  difficulty?: string;
  time?: string;
}

const InterviewPrep: React.FC = () => {
  const navigate = useNavigate();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [stats, setStats] = useState<Stats>({
    questionsPracticed: 0,
    avgAnswerTime: '0 min',
    personalityScore: 0
  });
  const [loading, setLoading] = useState(true);
  const [mockLoading, setMockLoading] = useState(false);

  useEffect(() => {
    // Load practice questions from API
    const loadData = async () => {
      try {
        // Load practice questions
        const questionsData = await api.exam.getPractice('interview');
        const formattedQuestions = questionsData.map((q: QuestionResponse, index: number) => ({
          id: q.id || index + 1,
          topic: q.topic || q.subject || 'General',
          question: q.question || q.text || 'Practice question',
          level: q.level || q.difficulty || 'Medium',
          time: q.time || `${Math.floor(Math.random() * 10) + 5} min`
        }));
        setQuestions(formattedQuestions);

        // Load user stats
        const userStats = await api.analytics.getSummary();
        setStats({
          questionsPracticed: userStats.interviewQuestions || 0,
          avgAnswerTime: userStats.avgInterviewTime || '6.2 min',
          personalityScore: userStats.personalityScore || 78
        });

        setLoading(false);
      } catch (error) {
        console.error('Failed to load interview data:', error);
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const handleStartMockInterview = async () => {
    setMockLoading(true);
    try {
      // Call API to start mock interview session
      const response = await api.ai.chat('Start UPSC personality test mock interview session');
      toast.success('AI Mock Interview session started!', { icon: '🎙️' });
      // Navigate to interview session or open modal
      navigate('/interview/session', { state: { sessionData: response } });
    } catch (error) {
      console.error('Failed to start mock interview:', error);
      toast.error('Unable to start mock interview. Please try again.');
    } finally {
      setMockLoading(false);
    }
  };
  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-rose-500/15 border border-rose-500/25 flex items-center justify-center">
              <Mic size={22} className="text-rose-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-[hsl(var(--text-primary))]">Interview Prep</h1>
              <p className="text-sm text-[hsl(var(--text-muted))]">UPSC Personality Test & IAS Mains Answer Writing</p>
            </div>
          </div>
          <button onClick={handleStartMockInterview} disabled={mockLoading} className="btn-primary">
            {mockLoading ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />} 
            {mockLoading ? 'Starting...' : 'Start AI Mock Interview'}
          </button>
        </div>

        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: 'Questions Practiced', value: stats.questionsPracticed.toString(), icon: Target, color: '#3B82F6' },
            { label: 'Avg. Answer Time', value: stats.avgAnswerTime, icon: Clock, color: '#10B981' },
            { label: 'Personality Score', value: `${stats.personalityScore}%`, icon: Star, color: '#F59E0B' },
          ].map(s => (
            <div key={s.label} className="stat-card text-center">
              <s.icon size={22} className="mx-auto mb-2" style={{ color: s.color }} />
              <div className="text-2xl font-bold text-[hsl(var(--text-primary))]">{s.value}</div>
              <div className="text-xs text-[hsl(var(--text-muted))] mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>

        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-bold text-[hsl(var(--text-primary))] flex items-center gap-2">
            <BookOpen size={16} className="text-[hsl(var(--clr-primary))]" /> Practice Questions
          </h3>
          <span className="badge badge-primary text-[10px]">Updated Daily</span>
        </div>
        <div className="space-y-3">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-[hsl(var(--clr-primary))]" />
                <p className="text-sm text-[hsl(var(--text-muted))]">Loading practice questions...</p>
              </div>
            </div>
          ) : questions.length > 0 ? (
            questions.map((q) => (
              <div key={q.id} className="surface-card p-5 hover:border-[hsl(var(--clr-primary)/0.3)] transition-colors cursor-pointer group">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-[hsl(var(--clr-primary)/0.1)] flex items-center justify-center shrink-0 border border-[hsl(var(--clr-primary)/0.2)]">
                    <Brain size={16} className="text-[hsl(var(--clr-primary))]" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="badge badge-muted text-[9px]">{q.topic}</span>
                      <span className={`badge text-[9px] ${q.level === 'Hard' ? 'badge-danger' : q.level === 'Medium' ? 'badge-warning' : 'badge-success'}`}>{q.level}</span>
                      <span className="text-[10px] text-[hsl(var(--text-muted))] flex items-center gap-0.5"><Clock size={9} /> {q.time}</span>
                    </div>
                    <p className="text-sm text-[hsl(var(--text-primary))] leading-relaxed">{q.question}</p>
                  </div>
                  <button onClick={() => navigate('/workspace/notes')} className="btn-ghost text-xs opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                    Answer <ChevronRight size={12} />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-12">
              <BookOpen className="w-12 h-12 mx-auto mb-4 text-[hsl(var(--text-muted))]" />
              <p className="text-sm text-[hsl(var(--text-muted))]">No practice questions available</p>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
};

export default InterviewPrep;

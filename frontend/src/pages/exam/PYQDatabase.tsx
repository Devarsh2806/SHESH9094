import React, { useState, useEffect } from 'react';
import AppLayout from '../../components/layout/AppLayout';
import { BookOpen, Calendar, TrendingUp, Search, ChevronRight, AlertTriangle, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '../../api/client';
import { useNavigate } from 'react-router-dom';

interface PYQItem {
  id: number;
  year: number;
  paper: string;
  topic: string;
  q: string;
  marks: number;
}

interface PYQResponse {
  id?: number;
  year?: number;
  paper?: string;
  topic?: string;
  subject?: string;
  question?: string;
  text?: string;
  marks?: number;
}

const PYQDatabase: React.FC = () => {
  const navigate = useNavigate();
  const [yearFilter, setYearFilter] = useState('ALL');
  const [paperFilter, setPaperFilter] = useState('ALL');
  const [searchQ, setSearchQ] = useState('');
  const [pyqData, setPyqData] = useState<PYQItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load PYQ data from API
    api.exam.getPractice('pyq')
      .then((data: PYQResponse[]) => {
        const formattedData = data.map((item: PYQResponse, index: number) => ({
          id: item.id || index + 1,
          year: item.year || 2023,
          paper: item.paper || 'GS Paper 1',
          topic: item.topic || item.subject || 'General',
          q: item.question || item.text || 'Question text here',
          marks: item.marks || 15
        }));
        setPyqData(formattedData);
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to load PYQ data:', err);
        setLoading(false);
      });
  }, []);

  const years = ['ALL', '2023', '2022', '2021', '2020', '2019', '2018'];
  const papers = ['ALL', 'GS Paper 1', 'GS Paper 2', 'GS Paper 3', 'GS Paper 4', 'CSAT'];

  const filtered = pyqData.filter(q => {
    const matchYear = yearFilter === 'ALL' || q.year.toString() === yearFilter;
    const matchPaper = paperFilter === 'ALL' || q.paper === paperFilter;
    const matchSearch = !searchQ || q.q.toLowerCase().includes(searchQ.toLowerCase()) || q.topic.toLowerCase().includes(searchQ.toLowerCase());
    return matchYear && matchPaper && matchSearch;
  });

  const handlePracticeQuestion = async (question: PYQItem) => {
    try {
      // Create a note with the question for practice
      await api.workspace.notes.create({
        title: `${question.paper} - ${question.topic}`,
        content: `Year: ${question.year}\nMarks: ${question.marks}\n\nQuestion: ${question.q}\n\nWrite your answer here...`,
        article_id: undefined
      });
      toast.success('Question added to your Notes workspace!', { icon: '✍️' });
      navigate('/workspace/notes');
    } catch (error) {
      console.error('Failed to add question to notes:', error);
      toast.error('Failed to add question to notes.');
    }
  };

  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/25 flex items-center justify-center">
              <BookOpen size={22} className="text-amber-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-[hsl(var(--text-primary))]">PYQ Database</h1>
              <p className="text-sm text-[hsl(var(--text-muted))]">10 Years of UPSC Previous Year Questions — Searchable & Analyzed</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs text-[hsl(var(--text-muted))]">
            <TrendingUp size={14} className="text-emerald-400" />
            <span>1,240+ questions indexed</span>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3 mb-6">
          <div className="relative flex-1 min-w-50">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[hsl(var(--text-muted))]" />
            <input className="input-field pl-9 text-sm py-2" placeholder="Search questions..." value={searchQ} onChange={e => setSearchQ(e.target.value)} />
          </div>
          <div className="flex gap-2 flex-wrap">
            {years.map(y => (
              <button key={y} onClick={() => setYearFilter(y)} className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${yearFilter === y ? 'bg-[hsl(var(--clr-primary))] text-white' : 'bg-[hsl(var(--bg-elevated))] text-[hsl(var(--text-muted))] hover:text-[hsl(var(--text-primary))]'}`}>{y}</button>
            ))}
          </div>
          <div className="flex gap-2 flex-wrap min-w-50">
            {papers.map(p => (
              <button key={p} onClick={() => setPaperFilter(p)} className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${paperFilter === p ? 'bg-purple-600 text-white' : 'bg-[hsl(var(--bg-elevated))] text-[hsl(var(--text-muted))] hover:text-[hsl(var(--text-primary))]'}`}>{p.replace('GS Paper ', 'GS')}</button>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-[hsl(var(--clr-primary))]" />
                <p className="text-sm text-[hsl(var(--text-muted))]">Loading PYQ database...</p>
              </div>
            </div>
          ) : filtered.map((q) => (
            <div key={q.id} className="surface-card p-5 group hover:border-[hsl(var(--clr-primary)/0.3)] transition-colors cursor-pointer">
              <div className="flex items-start gap-4">
                <div className="shrink-0 text-center">
                  <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
                    <Calendar size={16} className="text-amber-400" />
                  </div>
                  <p className="text-[10px] font-bold text-amber-400 mt-1">{q.year}</p>
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <span className="badge badge-muted text-[9px]">{q.paper}</span>
                    <span className="badge badge-warning text-[9px]">{q.topic}</span>
                    <span className="text-[10px] text-[hsl(var(--text-muted))]">{q.marks} marks</span>
                  </div>
                  <p className="text-sm text-[hsl(var(--text-primary))] leading-relaxed">{q.q}</p>
                </div>
                <button onClick={() => handlePracticeQuestion(q)} className="btn-ghost text-xs opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                  Practice <ChevronRight size={12} />
                </button>
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="text-center py-16 text-[hsl(var(--text-muted))]">
              <AlertTriangle size={32} className="mx-auto mb-3 opacity-40" />
              <p>No questions match your filters. Try a broader search.</p>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
};

export default PYQDatabase;

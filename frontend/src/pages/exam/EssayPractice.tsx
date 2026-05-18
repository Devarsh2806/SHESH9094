import React, { useState, useEffect } from 'react';
import AppLayout from '../../components/layout/AppLayout';
import { PenTool, ChevronRight, Sparkles, CheckCircle, Send, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '../../api/client';

interface EssayTopic {
  id: number;
  title: string;
  prompt: string;
  type: string;
  difficulty: string;
}

interface EssayTopicResponse {
  id?: number;
  title?: string;
  topic?: string;
  prompt?: string;
  question?: string;
  type?: string;
  category?: string;
  difficulty?: string;
}

const EssayPractice: React.FC = () => {
  const [selected, setSelected] = useState<number | null>(null);
  const [essay, setEssay] = useState('');
  const [topics, setTopics] = useState<EssayTopic[]>([]);
  const [loading, setLoading] = useState(true);
  const [grading, setGrading] = useState(false);
  const [saving, setSaving] = useState(false);
  const wordCount = essay.trim() ? essay.trim().split(/\s+/).length : 0;

  useEffect(() => {
    // Load essay topics from API
    api.exam.getPractice('essay')
      .then((data: EssayTopicResponse[]) => {
        const formattedTopics = data.map((item: EssayTopicResponse, index: number) => ({
          id: item.id || index + 1,
          title: item.title || item.topic || 'Essay Topic',
          prompt: item.prompt || item.question || 'Write an essay on this topic.',
          type: item.type || item.category || 'General',
          difficulty: item.difficulty || 'Medium'
        }));
        setTopics(formattedTopics);
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to load essay topics:', err);
        // Fallback topics
        setTopics([
          { id: 1, title: 'Technology & Ethics', prompt: '"Artificial Intelligence is both a promise and a peril for developing nations." Critically examine.', type: 'Philosophical', difficulty: 'Hard' },
          { id: 2, title: 'Public Policy', prompt: '"Good governance is the art of balancing conflicting interests." Analyze with reference to Indian context.', type: 'Policy', difficulty: 'Medium' },
        ]);
        setLoading(false);
      });
  }, []);

  const handleGradeEssay = async () => {
    if (!essay.trim()) {
      toast.error('Please write your essay first');
      return;
    }
    
    setGrading(true);
    try {
      await api.ai.chat(`Grade this UPSC essay: ${essay}`);
      toast.success('Essay graded successfully!', { icon: '🎯' });
      // You could display the grade in a modal or update state
    } catch (error) {
      console.error('Failed to grade essay:', error);
      toast.error('Failed to grade essay. Please try again.');
    } finally {
      setGrading(false);
    }
  };

  const handleGetStructureTip = async () => {
    try {
      await api.ai.chat('Give me a structure tip for UPSC essay writing');
      toast.success('Structure tip generated!', { icon: '🧠' });
    } catch (error) {
      console.error('Failed to get structure tip:', error);
      toast.error('Failed to get structure tip.');
    }
  };

  const handleSaveEssay = async () => {
    if (!essay.trim()) {
      toast.error('Please write your essay first');
      return;
    }
    
    setSaving(true);
    try {
      const selectedTopic = topics.find(t => t.id === selected);
      await api.workspace.notes.create({
        title: selectedTopic?.title || 'Essay Practice',
        content: essay,
        article_id: undefined
      });
      toast.success('Essay saved to your Notes workspace!', { icon: '💾' });
    } catch (error) {
      console.error('Failed to save essay:', error);
      toast.error('Failed to save essay.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto">
        {selected === null ? (
          <>
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center">
                  <PenTool size={22} className="text-emerald-400" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-[hsl(var(--text-primary))]">Essay Practice</h1>
                  <p className="text-sm text-[hsl(var(--text-muted))]">UPSC Mains Essay Paper — AI-graded with feedback</p>
                </div>
              </div>
              <div className="stat-card py-2 px-4 text-center">
                <p className="text-lg font-bold text-[hsl(var(--clr-primary))]">1000–1200</p>
                <p className="text-[10px] text-[hsl(var(--text-muted))]">Target words</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
              {loading ? (
                <div className="col-span-2 flex items-center justify-center py-12">
                  <Loader2 className="w-8 h-8 animate-spin text-[hsl(var(--clr-primary))]" />
                </div>
              ) : (
                topics.map(t => (
                <div key={t.id} onClick={() => setSelected(t.id)} className="surface-card p-5 cursor-pointer hover:border-[hsl(var(--clr-primary)/0.4)] transition-all group">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="badge badge-muted text-[9px]">{t.type}</span>
                    <span className={`badge text-[9px] ${t.difficulty === 'Hard' ? 'badge-danger' : 'badge-warning'}`}>{t.difficulty}</span>
                  </div>
                  <h4 className="font-bold text-[hsl(var(--text-primary))] mb-2 text-sm">{t.title}</h4>
                  <p className="text-xs text-[hsl(var(--text-secondary))] leading-relaxed line-clamp-2">{t.prompt}</p>
                  <button className="mt-3 text-xs text-[hsl(var(--clr-primary))] flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    Start Writing <ChevronRight size={12} />
                  </button>
                </div>
              ))
              )}
            </div>
          </>
        ) : (
          <div className="flex flex-col gap-5">
            <div className="flex items-center justify-between">
              <button onClick={() => setSelected(null)} className="btn-ghost text-xs">← Back to Topics</button>
              <div className="flex items-center gap-4">
                <span className={`text-xs font-bold ${wordCount > 1200 ? 'text-red-400' : wordCount > 800 ? 'text-emerald-400' : 'text-[hsl(var(--text-muted))]'}`}>
                  {wordCount} / 1200 words
                </span>
                <div className="h-1.5 w-32 rounded-full bg-[hsl(var(--bg-overlay))] overflow-hidden">
                  <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${Math.min((wordCount / 1200) * 100, 100)}%` }} />
                </div>
                <button onClick={handleGradeEssay} disabled={grading} className="btn-primary text-xs py-1.5">
                  {grading ? <Loader2 size={12} className="animate-spin" /> : <Send size={12} />} 
                  {grading ? 'Grading...' : 'Submit for AI Grading'}
                </button>
              </div>
            </div>

            <div className="glass-card p-4 border-l-4 border-l-[hsl(var(--clr-primary))]">
              <p className="text-sm text-[hsl(var(--text-secondary))] italic leading-relaxed">
                {topics.find(t => t.id === selected)?.prompt}
              </p>
            </div>

            <textarea
              value={essay}
              onChange={e => setEssay(e.target.value)}
              placeholder="Begin your essay here... Write an engaging introduction, develop your arguments with examples, and conclude with a forward-looking statement."
              className="w-full h-[50vh] bg-[hsl(var(--bg-surface))] border border-[hsl(var(--border-subtle))] rounded-2xl p-6 text-sm text-[hsl(var(--text-primary))] leading-8 resize-none outline-none focus:border-[hsl(var(--clr-primary))] transition-colors placeholder:text-[hsl(var(--text-muted))]"
            />

            <div className="flex gap-3">
              <button onClick={handleGetStructureTip} className="btn-ghost text-xs">
                <Sparkles size={12} /> AI Structure Tips
              </button>
              <button onClick={handleSaveEssay} disabled={saving} className="btn-ghost text-xs">
                {saving ? <Loader2 size={12} className="animate-spin" /> : <CheckCircle size={12} />} 
                {saving ? 'Saving...' : 'Save Draft'}
              </button>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
};

export default EssayPractice;

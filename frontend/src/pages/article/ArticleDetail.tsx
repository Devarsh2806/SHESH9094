import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../../store';
import { markAsRead } from '../../store/newsSlice';
import { saveArticle, unsaveArticle } from '../../store/workspaceSlice';
import AppLayout from '../../components/layout/AppLayout';
import { api } from '../../api/client';
import { CredibilityBadge, BiasBar } from '../../components/ui/ArticleCard';
import toast from 'react-hot-toast';
import {
  Clock, BookmarkPlus, BookmarkCheck, Share2, Headphones,
  Brain, ChevronLeft, Star, Copy,
  CheckCircle, X, Lock as LockIcon, Crown
} from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { getMediaURL } from '../../api/client';

import type { Article, Comment as ArticleComment } from '../../types';

export default function ArticleReader() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { articles } = useSelector((s: RootState) => s.news);
  const { savedArticleIds } = useSelector((s: RootState) => s.workspace);
  const { user } = useSelector((s: RootState) => s.auth);

  const fallbackArticle: Article = {
    id: 0,
    title: 'Archive Node Not Found',
    summary: 'The requested intelligence record could not be retrieved from the matrix.',
    category: 'General',
    source: 'SHESH9094 Sentinel',
    readTime: 0,
    publishedAt: new Date().toISOString(),
    upscRelevance: 0,
    tags: [],
    credibilityScore: 0,
    biasScore: 0
  };

  const [fetchedArticle, setFetchedArticle] = useState<Article | null>(null);
  const [articleLoading, setArticleLoading] = useState(false);
  const [articleNotFound, setArticleNotFound] = useState(false);

  // First try Redux store (instant), then fall back to backend fetch
  const reduxArticle = articles.find(a => a.id === (id ? Number(id) : 0));
  // fallbackArticle is used here — resolves the "assigned but never used" lint error
  const article: Article = fetchedArticle || reduxArticle || fallbackArticle;
  const isSaved = savedArticleIds.includes(article.id);

  // Fetch from backend if not in Redux store
  useEffect(() => {
    if (!reduxArticle && id && Number(id) > 0) {
      setArticleLoading(true);
      api.news.getArticle(Number(id))
        .then(data => { setFetchedArticle(data); setArticleNotFound(false); })
        .catch(() => setArticleNotFound(true))
        .finally(() => setArticleLoading(false));
    }
  }, [id, reduxArticle]);

  const [readProgress, setReadProgress] = useState(0);
  const [copied, setCopied] = useState(false);
  const [showAISummary, setShowAISummary] = useState(true);
  const [comments, setComments] = useState<ArticleComment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [isGeneratingCard, setIsGeneratingCard] = useState(false);

  // ── DIAMOND INTELLIGENCE STATE ──
  const [aiAnalysis, setAiAnalysis] = useState<Partial<Article> | null>(null);
  const [translatedText, setTranslatedText] = useState<string | null>(null);

  // DIAMOND: Role-Aware Initial Intelligence Depth
  const [summaryLevel, setSummaryLevel] = useState(() => {
    if (user?.role_clearance === 'STUDENT') return 'School';
    if (['ASPIRANT', 'EXPERT', 'SCHOLAR'].includes(user?.role_clearance || '')) return 'Expert';
    return 'Standard';
  });

  const summaryLevels = ['School', 'Standard', 'Advanced', 'Expert'];

  // Intelligence Matrix: Maps the AI-generated depth layers to the UI
  const summaries: Record<string, string> = {
    'School': aiAnalysis?.summary_school || article.summary_school || 'Simplified analysis node unavailable for this archive.',
    'Standard': aiAnalysis?.ai_summary || article.smart_summary || article.ai_summary || article.summary || 'Summary matrix not found.',
    'Advanced': aiAnalysis?.summary_expert || article.summary_expert || article.summary || 'Advanced node mapping failed.',
    'Expert': aiAnalysis?.summary_expert || aiAnalysis?.ai_summary || article.summary_expert || article.ai_summary || 'Highest depth analysis selected.'
  };

  useEffect(() => {
    if (article.id) {
      Promise.all([
        api.social.getComments(Number(article.id)).then(cms => setComments(cms as ArticleComment[])),
        api.ai.summarize(Number(article.id), summaryLevel.toLowerCase()).then(setAiAnalysis),
        api.analytics.logAction('READ_ARTICLE')
      ]);
    }
  }, [article.id, summaryLevel]);

  const handleTranslate = async (lang: string) => {
    try {
      const res = await api.ai.translate(article.summary || article.content_text || '', lang);
      setTranslatedText(res.translated_text);
      toast.success(`Translated to ${lang}`);
    } catch {
      toast.error("Translation failed.");
    }
  };

  const handleListen = async () => {
    toast.loading("Generating audio briefing...");
    try {
      const res = await api.media.generateBriefing(article.summary || article.content_text || '');
      const audio = new Audio(getMediaURL(res.audio_url));
      audio.play();
      toast.success("Audio handshake complete.");
    } catch {
      toast.error("Audio synthesis failed.");
    }
  };

  const handleBookmark = async () => {
    try {
      await api.workspace.bookmarks.toggle(Number(article.id));
      if (isSaved) dispatch(unsaveArticle(article.id));
      else dispatch(saveArticle(article.id));
      toast.success(isSaved ? "Article unpinned." : "Article pinned to workspace.");
    } catch {
      toast.error("Bookmark fail.");
    }
  };

  const handleGenerateFlashcard = async () => {
    setIsGeneratingCard(true);
    try {
      await api.workspace.flashcards.generate(Number(article.id));
      toast.success("AI Flashcards bound to your workspace!");
    } catch {
      toast.error("Flashcard generation failed.");
    } finally {
      setIsGeneratingCard(false);
    }
  };

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.is_premium) {
      navigate('/pricing');
      return;
    }
    if (!newComment.trim()) return;
    try {
      const resp = await api.social.postComment(Number(article.id), newComment);
      setComments([resp as ArticleComment, ...comments]);
      setNewComment('');
      toast.success("Perspective shared.");
    } catch {
      toast.error("Comment fail.");
    }
  };

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const progress = (el.scrollTop / (el.scrollHeight - el.clientHeight)) * 100;
    setReadProgress(Math.min(100, progress));
    if (progress > 80) dispatch(markAsRead(article.id));
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <AppLayout>
      {/* Reading Progress */}
      <div className="reading-progress" style={{ width: `${readProgress}%` }} />

      {/* Back nav */}
      <button onClick={() => navigate(-1)} className="btn-ghost text-xs mb-6 flex items-center gap-2">
        <ChevronLeft size={14} /> Back to feed
      </button>

      {/* Article Loading State */}
      {articleLoading && (
        <div className="max-w-4xl mx-auto space-y-4 animate-pulse">
          <div className="h-8 bg-[hsl(var(--bg-elevated))] rounded w-3/4" />
          <div className="h-4 bg-[hsl(var(--bg-elevated))] rounded w-1/2" />
          <div className="h-64 bg-[hsl(var(--bg-elevated))] rounded" />
        </div>
      )}

      {/* Article Not Found State */}
      {articleNotFound && !articleLoading && (
        <div className="max-w-4xl mx-auto text-center py-16 glass-card">
          <p className="text-4xl font-black text-[hsl(var(--text-muted))] mb-4">404</p>
          <p className="text-lg font-bold text-[hsl(var(--text-primary))] mb-2">Intelligence Node Not Found</p>
          <p className="text-sm text-[hsl(var(--text-muted))] mb-6">Article #{id} does not exist in the matrix.</p>
          <button onClick={() => navigate('/explore')} className="btn-primary">Browse Articles</button>
        </div>
      )}

      {!articleLoading && !articleNotFound && (
        <div className="grid grid-cols-12 gap-6">

          {/* ── Main Article ── */}
          <div
            className="col-span-12 lg:col-span-7 xl:col-span-8"
            onScroll={handleScroll}
          >
            {/* Hero image */}
            {article.imageUrl && (
              <div className="relative h-72 rounded-2xl overflow-hidden mb-6">
                <img
                  src={article.imageUrl}
                  alt={article.title}
                  className="w-full h-full object-cover"
                  onError={(e) => (e.currentTarget.parentElement!.style.display = 'none')}
                />
                <div className="absolute inset-0 bg-linear-to-t from-[hsl(var(--bg-base))] via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 flex gap-2 flex-wrap">
                  <span className="badge badge-muted">{article.category}</span>
                  <CredibilityBadge score={article.credibilityScore} />
                  {article.isBreaking && <span className="badge badge-danger pulse-glow">🔴 Breaking</span>}
                </div>
              </div>
            )}

            {/* Title */}
            <h1 className="text-2xl md:text-3xl font-bold text-[hsl(var(--text-primary))] leading-tight mb-4">
              {article.title}
            </h1>

            {/* Meta */}
            <div className="flex flex-wrap items-center gap-4 mb-6 pb-6 border-b border-[hsl(var(--border-subtle))]">
              <span className="text-sm font-semibold text-[hsl(var(--clr-primary))]">{typeof article.source === 'string' ? article.source : (article.source as { name?: string })?.name || 'Unknown'}</span>
              {article.author && <span className="text-sm text-[hsl(var(--text-muted))]">by {article.author}</span>}
              <span className="flex items-center gap-1 text-sm text-[hsl(var(--text-muted))]">
                <Clock size={13} /> {article.readTime} min read
              </span>
              <span className="text-sm text-[hsl(var(--text-muted))]">
                {new Date(article.publishedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
              </span>
              <div className="flex items-center gap-2">
                {Array.from({ length: article.upscRelevance || 0 }).map((_, i) => (
                  <Star key={i} size={12} className="text-yellow-400 fill-yellow-400" />
                ))}
                <span className="text-xs text-[hsl(var(--text-muted))]">UPSC relevance</span>
              </div>
            </div>

            {/* Tags */}
            <div className="flex gap-2 flex-wrap mb-6">
              {(article.tags || []).map(tag => <span key={tag} className="tag">{tag}</span>)}
            </div>

            {/* Article body */}
            <div className="prose prose-sm max-w-none">
              <p className="text-base text-[hsl(var(--text-primary))] leading-8 mb-5 font-medium">
                {article.summary}
              </p>

              <div className="text-[hsl(var(--text-secondary))] leading-8 mb-4 text-base whitespace-pre-wrap">
                {article.content_text || article.summary || 'Intelligence node content is being synchronized...'}
              </div>
            </div>


            {/* ── Social Debate (Comments) ── */}
            <div className="mt-12 pt-8 border-t border-[hsl(var(--border-subtle))]">
              <div className="flex items-center gap-3 mb-6">
                <span className="text-xl">💬</span>
                <h3 className="text-xl font-bold text-[hsl(var(--text-primary))]">Social Debate</h3>
                <span className="badge badge-muted text-[10px] ml-auto">{comments.length} participants</span>
              </div>

              {/* Post Comment */}
              <form onSubmit={handlePostComment} className="mb-8 p-1 rounded-2xl bg-linear-to-r from-blue-500/20 to-purple-500/20 relative">
                {!user?.is_premium && (
                  <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[hsl(var(--bg-surface))/0.4] backdrop-blur-[2px] rounded-2xl cursor-pointer" onClick={() => navigate('/pricing')}>
                    <Crown size={24} className="text-[hsl(var(--clr-primary))] mb-2" />
                    <p className="text-sm font-bold text-[hsl(var(--text-primary))]">Diamond Member Only</p>
                    <p className="text-[10px] text-[hsl(var(--text-muted))]">Join the global social debate thread</p>
                  </div>
                )}
                <div className="bg-[hsl(var(--bg-elevated))] rounded-[calc(1rem-2px)] p-4">
                  <textarea
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Contribute your analytical perspective..."
                    className="w-full bg-transparent border-none outline-none text-sm text-[hsl(var(--text-primary))] resize-none h-20"
                  />
                  <div className="flex justify-between items-center mt-3 pt-3 border-t border-[hsl(var(--border-subtle))]">
                    <p className="text-[10px] text-[hsl(var(--text-muted))]">Encourage healthy intellectual debate.</p>
                    <button type="submit" className="btn-primary text-xs py-1.5 px-6">Post Marker</button>
                  </div>
                </div>
              </form>

              {/* Comment List */}
              <div className="space-y-6">
                {comments.length === 0 ? (
                  <div className="text-center py-12 opacity-50">
                    <p className="text-sm">No markers yet. Be the first to start the debate.</p>
                  </div>
                ) : (
                  comments.map((c) => (
                    <div key={c.id} className="flex gap-4 group">
                      <div className="w-10 h-10 rounded-full bg-linear-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-xs shrink-0">
                        {c.user_name?.[0] || 'U'}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-sm font-bold text-[hsl(var(--text-primary))]">{c.user_name}</span>
                          <span className="text-[10px] text-[hsl(var(--text-muted))]">• {new Date(c.created_at).toLocaleDateString()}</span>
                        </div>
                        <p className="text-sm text-[hsl(var(--text-secondary))] leading-relaxed">{c.content}</p>
                        <div className="flex items-center gap-4 mt-3">
                          <button className="text-[10px] text-[hsl(var(--text-muted))] hover:text-[hsl(var(--clr-primary))] flex items-center gap-1">
                            <span className="rotate-0 text-xs text-[hsl(var(--clr-primary))]">▲</span> {c.upvotes} Upvotes
                          </button>
                          <button className="text-[10px] text-[hsl(var(--text-muted))] hover:text-[hsl(var(--clr-primary))] uppercase font-bold tracking-tighter">Reply</button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* ── Right Sidebar ── */}
          <div className="col-span-12 lg:col-span-5 xl:col-span-4">
            {/* Floating toolbar */}
            <div className="sticky top-20 space-y-4">
              {/* Action bar */}
              <div className="glass-card p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-[hsl(var(--text-muted))] mb-3">Article Actions</p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={handleBookmark}
                    className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 transition-colors ${isSaved ? 'bg-[hsl(var(--clr-primary)/0.12)] text-[hsl(var(--clr-primary))] border border-[hsl(var(--clr-primary)/0.25)]' : 'bg-[hsl(var(--bg-elevated))] text-[hsl(var(--text-secondary))] border border-[hsl(var(--border-subtle))]'}`}
                  >
                    {isSaved ? <BookmarkCheck size={13} /> : <BookmarkPlus size={13} />}
                    {isSaved ? 'Saved' : 'Save'}
                  </button>
                  <button
                    onClick={handleListen}
                    className="p-3 rounded-xl text-xs font-semibold flex items-center gap-2 bg-[hsl(var(--bg-elevated))] text-[hsl(var(--text-secondary))] border border-[hsl(var(--border-subtle))] hover:border-[hsl(var(--border-default))] transition-colors"
                  >
                    <Headphones size={13} /> Listen
                  </button>
                  <button onClick={handleCopy} className="p-3 rounded-xl text-xs font-semibold flex items-center gap-2 bg-[hsl(var(--bg-elevated))] text-[hsl(var(--text-secondary))] border border-[hsl(var(--border-subtle))] hover:border-[hsl(var(--border-default))] transition-colors">
                    {copied ? <CheckCircle size={13} className="text-emerald-400" /> : <Copy size={13} />}
                    {copied ? 'Copied!' : 'Copy Link'}
                  </button>
                  <button className="p-3 rounded-xl text-xs font-semibold flex items-center gap-2 bg-[hsl(var(--bg-elevated))] text-[hsl(var(--text-secondary))] border border-[hsl(var(--border-subtle))] hover:border-[hsl(var(--border-default))] transition-colors">
                    <Share2 size={13} /> Share
                  </button>
                </div>
              </div>

              {/* AI Summary Panel */}
              <div className="glass-card p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Brain size={15} className="text-[hsl(var(--clr-primary))]" />
                    <span className="text-sm font-bold text-[hsl(var(--text-primary))]">AI Summary</span>
                  </div>
                  <button onClick={() => setShowAISummary(!showAISummary)} className="text-[hsl(var(--text-muted))] hover:text-[hsl(var(--text-primary))]">
                    {showAISummary ? <X size={13} /> : <Brain size={13} />}
                  </button>
                </div>

                {showAISummary && (
                  <>
                    <div className="floating-tabs mb-3 flex-wrap">
                      {summaryLevels.map(level => (
                        <button
                          key={level}
                          onClick={() => setSummaryLevel(level)}
                          className={`floating-tab text-[10px] py-1 px-2 ${summaryLevel === level ? 'active' : ''}`}
                        >
                          {level}
                        </button>
                      ))}
                    </div>
                    <div className="relative">
                      <p className={`text-xs text-[hsl(var(--text-secondary))] leading-relaxed animate-fade-in ${(summaryLevel === 'Expert' || summaryLevel === 'Advanced') && !user?.is_premium ? 'blur-[3px] select-none' : ''}`}>
                        {summaries[summaryLevel]}
                      </p>
                      {(summaryLevel === 'Expert' || summaryLevel === 'Advanced') && !user?.is_premium && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4">
                          <LockIcon size={16} className="text-[hsl(var(--clr-primary))] mb-2" />
                          <p className="text-[10px] font-bold text-[hsl(var(--text-primary))] uppercase tracking-widest mb-2">Diamond Insight</p>
                          <button
                            onClick={() => navigate('/pricing')}
                            className="px-4 py-1.5 rounded-lg bg-[hsl(var(--clr-primary))] text-white text-[9px] font-bold hover:bg-[hsl(var(--clr-primary)/0.8)] transition-all"
                          >
                            Upgrade to Unlock
                          </button>
                        </div>
                      )}
                    </div>
                    <button
                      onClick={handleGenerateFlashcard}
                      disabled={isGeneratingCard}
                      className="mt-3 text-[10px] text-[hsl(var(--clr-primary))] hover:underline disabled:opacity-50"
                    >
                      {isGeneratingCard ? '✨ Ripping intelligence...' : '✨ Generate Flashcard from this'}
                    </button>
                  </>
                )}
              </div>


              {/* Bias Analysis */}
              <div className="surface-card p-4">
                <h3 className="text-sm font-bold text-[hsl(var(--text-primary))] mb-3">Bias Analysis</h3>
                <BiasBar score={aiAnalysis?.bias_score || article.biasScore} />
                <p className="text-xs text-[hsl(var(--text-muted))] mt-2">
                  Cognitive bias detected in framing and source selection.
                </p>
                <div className="flex gap-2 mt-2">
                  {['Hindi', 'Spanish', 'French', 'Marathi'].map(lang => (
                    <button
                      key={lang}
                      onClick={() => handleTranslate(lang)}
                      className="text-[9px] px-2 py-0.5 rounded-full bg-[hsl(var(--bg-elevated))] text-[hsl(var(--text-muted))] hover:text-[hsl(var(--clr-primary))]"
                    >
                      {lang}
                    </button>
                  ))}
                </div>
                {translatedText && (
                  <div className="mt-4 p-3 rounded-xl bg-[hsl(var(--clr-primary)/0.05)] border border-[hsl(var(--clr-primary)/0.1)] animate-enter">
                    <p className="text-[11px] font-bold text-[hsl(var(--clr-primary))] mb-1 uppercase tracking-tighter">Translated Intelligence</p>
                    <p className="text-xs text-[hsl(var(--text-secondary))] leading-relaxed">{translatedText}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}

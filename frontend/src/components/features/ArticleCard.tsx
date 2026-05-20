import { useSelector, useDispatch } from 'react-redux';
import { useState } from 'react';
import type { RootState } from '../../store';
import type { Article } from '../../types';
import { toggleBookmark } from '../../store/newsSlice';
import { Clock, Bookmark, BookmarkCheck, Star, ExternalLink } from 'lucide-react';

interface ArticleCardProps {
  article: Article;
  variant?: 'default' | 'compact' | 'featured';
}

// Safely extract source name — DB returns source as object {name, url, id}, RSS returns string
function getSourceName(source: unknown): string {
  if (!source) return 'Unknown';
  if (typeof source === 'string') return source;
  if (typeof source === 'object' && source !== null) {
    const s = source as Record<string, unknown>;
    return (s.name as string) || (s.source_name as string) || 'Unknown';
  }
  return 'Unknown';
}

// Safely normalize an article from either DB format or live RSS format
function normalizeArticle(article: Article) {
  return {
    id: article.id ?? 0,
    title: article.title ?? 'Untitled',
    // Field name compatibility: DB uses camelCase, RSS returns snake_case
    category: article.category ?? (article.categories as {name:string}[])?.[0]?.name ?? 'General',
    source: getSourceName(article.source ?? (article as unknown as Record<string, unknown>).source_name),
    summary: article.summary ?? article.ai_summary ?? article.smart_summary ?? '',
    publishedAt: article.publishedAt ?? article.published_at ?? new Date().toISOString(),
    credibilityScore: article.credibilityScore ?? article.credibility ?? 70,
    biasScore: typeof article.biasScore === 'number' ? article.biasScore : (typeof article.bias_score === 'number' ? article.bias_score / 100 - 0.5 : 0),
    readTime: article.readTime ?? article.read_time ?? 3,
    upscRelevance: Math.min(5, Math.floor((article.upscRelevance ?? article.relevance_score ?? 50) / 20)),
    isBreaking: article.isBreaking ?? false,
    isTrending: article.isTrending ?? false,
    imageUrl: article.imageUrl ?? article.image_url ?? null,
    url: article.url ?? article.source_url ?? '#',
    tags: Array.isArray(article.tags) ? article.tags : [],
    gs_paper: article.gs_paper ?? '',
  };
}

function CredibilityBadge({ score }: { score: number }) {
  const cls = score >= 80 ? 'credibility-high' : score >= 55 ? 'credibility-medium' : 'credibility-low';
  const label = score >= 80 ? 'High' : score >= 55 ? 'Medium' : 'Low';
  const emoji = score >= 80 ? '✓' : score >= 55 ? '⚠' : '✗';
  return (
    <span className={`badge ${cls}`}>
      {emoji} {score}% {label}
    </span>
  );
}

function BiasBar({ score }: { score: number }) {
  const pct = ((score + 1) / 2) * 100;
  const label = score < -0.3 ? 'Left' : score > 0.3 ? 'Right' : 'Center';
  const color = score < -0.3 ? '#3B82F6' : score > 0.3 ? '#EF4444' : '#10B981';
  return (
    <div className="flex items-center gap-2">
      <span className="text-[10px] text-[hsl(var(--text-muted))]">Bias:</span>
      <div className="relative h-1.5 w-16 rounded-full bg-[hsl(var(--bg-overlay))] overflow-hidden">
        <div
          className="absolute h-full w-1.5 rounded-full transition-all"
          style={{ left: `${Math.max(0, Math.min(100, pct))}%`, background: color, transform: 'translateX(-50%)' }}
        />
      </div>
      <span className="text-[10px]" style={{ color }}>{label}</span>
    </div>
  );
}

export { CredibilityBadge, BiasBar };

export default function ArticleCard({ article, variant = 'default' }: ArticleCardProps) {
  const dispatch = useDispatch();
  const bookmarked = useSelector((s: RootState) => s.news.bookmarked);
  const [now] = useState(() => Date.now());

  // Normalize to handle both DB and live RSS field names
  const a = normalizeArticle(article);
  const isBookmarked = bookmarked.includes(a.id);

  const timeAgo = (iso: string) => {
    try {
      const publishedTime = new Date(iso).getTime();
      if (isNaN(publishedTime)) return 'Just now';
      const diff = now - publishedTime;
      if (diff < 0) return 'Just now';
      const h = Math.floor(diff / 3600000);
      const m = Math.floor(diff / 60000);
      if (h > 24) return `${Math.floor(h / 24)}d ago`;
      if (h > 0) return `${h}h ago`;
      if (m > 0) return `${m}m ago`;
      return 'Just now';
    } catch {
      return '';
    }
  };

  const handleOpen = () => {
    if (a.url && a.url !== '#') {
      window.open(a.url, '_blank', 'noopener');
    }
  };

  if (variant === 'compact') {
    return (
      <div
        className="article-card flex gap-3 p-3 cursor-pointer"
        onClick={handleOpen}
      >
        {a.imageUrl && (
          <img 
            src={a.imageUrl} 
            alt="" 
            className="w-16 h-16 rounded-lg object-cover shrink-0" 
            loading="lazy" 
            onError={(e) => (e.currentTarget.style.display = 'none')}
          />
        )}
        <div className="flex-1 min-w-0">
          <p className="text-xs text-[hsl(var(--text-muted))] mb-1">{a.source} · {timeAgo(a.publishedAt)}</p>
          <h3 className="text-sm font-semibold text-[hsl(var(--text-primary))] line-clamp-2 leading-snug">{a.title}</h3>
        </div>
      </div>
    );
  }

  if (variant === 'featured') {
    return (
      <div
        className="article-card overflow-hidden cursor-pointer group"
        onClick={handleOpen}
      >
        {a.imageUrl && (
          <div className="relative h-48 -mx-5 -mt-5 mb-4 overflow-hidden">
            <img
              src={a.imageUrl}
              alt={a.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              loading="lazy"
              onError={(e) => {
                e.currentTarget.parentElement!.style.display = 'none';
              }}
            />
            <div className="absolute inset-0 bg-linear-to-t from-[hsl(var(--bg-surface))] via-transparent to-transparent" />
            <div className="absolute bottom-3 left-4 flex gap-2">
              {a.isBreaking && (
                <span className="badge badge-danger text-[10px] animate-pulse">🔴 Breaking</span>
              )}
              {a.isTrending && (
                <span className="badge badge-warning text-[10px]">🔥 Trending</span>
              )}
            </div>
          </div>
        )}
        <div>
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className="badge badge-muted text-[10px]">{a.category}</span>
            <CredibilityBadge score={a.credibilityScore} />
            {a.gs_paper && <span className="badge badge-primary text-[9px]">{a.gs_paper}</span>}
          </div>
          <h3 className="font-bold text-[hsl(var(--text-primary))] leading-snug mb-2 line-clamp-2 group-hover:text-[hsl(var(--clr-primary))] transition-colors">
            {a.title}
          </h3>
          <p className="text-sm text-[hsl(var(--text-secondary))] line-clamp-2 leading-relaxed mb-3">
            {a.summary}
          </p>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 text-[hsl(var(--text-muted))]">
              <span className="text-xs">{a.source}</span>
              <span className="text-xs">{timeAgo(a.publishedAt)}</span>
              <span className="flex items-center gap-1 text-xs"><Clock size={10} />{a.readTime}m</span>
            </div>
            <div className="flex gap-0.5">
              {Array.from({ length: Math.max(0, Math.min(5, a.upscRelevance)) }).map((_, i) => (
                <Star key={i} size={10} className="text-yellow-400 fill-yellow-400" />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Default card
  return (
    <div className="article-card group cursor-pointer" onClick={handleOpen}>
      <div className="flex gap-4">
        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className="badge badge-muted text-[10px]">{a.category}</span>
            <CredibilityBadge score={a.credibilityScore} />
            {a.isBreaking && <span className="badge badge-danger text-[10px] pulse-glow">🔴 Breaking</span>}
            {a.isTrending && <span className="badge badge-warning text-[10px]">🔥 Trending</span>}
          </div>

          <h3 className="font-semibold text-[hsl(var(--text-primary))] leading-snug mb-2 line-clamp-2 group-hover:text-[hsl(var(--clr-primary))] transition-colors">
            {a.title}
          </h3>

          <p className="text-sm text-[hsl(var(--text-secondary))] line-clamp-2 leading-relaxed mb-3">
            {a.summary}
          </p>

          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-3 text-[hsl(var(--text-muted))]">
              <span className="text-xs font-medium">{a.source}</span>
              <span className="text-xs">{timeAgo(a.publishedAt)}</span>
              <span className="flex items-center gap-1 text-xs"><Clock size={10} /> {a.readTime} min</span>
            </div>
            <div className="flex items-center gap-2">
              <BiasBar score={a.biasScore} />
              <div className="flex items-center gap-0.5">
                {Array.from({ length: Math.max(0, Math.min(5, a.upscRelevance)) }).map((_, i) => (
                  <Star key={i} size={10} className="text-yellow-400 fill-yellow-400" />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Image + Actions */}
        <div className="flex flex-col gap-3 items-end shrink-0">
          {a.imageUrl && (
            <img
              src={a.imageUrl}
              alt={a.title}
              className="w-24 h-20 rounded-xl object-cover group-hover:scale-105 transition-transform duration-500"
              loading="lazy"
              onError={(e) => (e.currentTarget.style.display = 'none')}
            />
          )}
          <div className="flex gap-1" onClick={e => e.stopPropagation()}>
            <button
              onClick={() => dispatch(toggleBookmark(a.id))}
              className={`p-1.5 rounded-lg transition-colors ${isBookmarked ? 'text-[hsl(var(--clr-primary))] bg-[hsl(var(--clr-primary)/0.1)]' : 'text-[hsl(var(--text-muted))] hover:bg-[hsl(var(--bg-elevated))]'}`}
            >
              {isBookmarked ? <BookmarkCheck size={14} /> : <Bookmark size={14} />}
            </button>
            {a.url && a.url !== '#' && (
              <a
                href={a.url}
                target="_blank"
                rel="noopener noreferrer"
                className="p-1.5 rounded-lg text-[hsl(var(--text-muted))] hover:bg-[hsl(var(--bg-elevated))] transition-colors"
              >
                <ExternalLink size={14} />
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Tags — only show if present */}
      {a.tags.length > 0 && (
        <div className="flex gap-2 mt-3 flex-wrap">
          {a.tags.slice(0, 4).map(tag => (
            <span key={tag} className="tag text-[10px] py-0.5 px-2">{tag}</span>
          ))}
        </div>
      )}
    </div>
  );
}

import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import AppLayout from '../../components/layout/AppLayout';
import ArticleCard from '../../components/features/ArticleCard';
import { BookMarked, Search, Filter, Grid, List as ListIcon, FolderPlus } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

export default function SavedArticles() {
  const navigate = useNavigate();
  const { savedArticleIds } = useSelector((s: RootState) => s.workspace);
  const { articles } = useSelector((s: RootState) => s.news);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQ, setSearchQ] = useState('');

  const savedArticles = articles.filter(a => savedArticleIds.includes(a.id));
  const getSourceStr = (s: unknown) => typeof s === 'string' ? s : (s as {name?:string})?.name || '';
  const filtered = savedArticles.filter(a =>
    a.title.toLowerCase().includes(searchQ.toLowerCase()) ||
    getSourceStr(a.source).toLowerCase().includes(searchQ.toLowerCase())
  );

  return (
    <AppLayout>
      <div className="mb-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center">
              <BookMarked size={18} className="text-emerald-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-[hsl(var(--text-primary))]">Saved Articles</h1>
              <p className="text-sm text-[hsl(var(--text-muted))]">Explore your personal library of curated news</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="bg-[hsl(var(--bg-elevated))] p-1 rounded-lg border border-[hsl(var(--border-subtle))] flex">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-md transition-colors ${viewMode === 'grid' ? 'bg-[hsl(var(--clr-primary)/0.1)] text-[hsl(var(--clr-primary))]' : 'text-[hsl(var(--text-muted))] hover:text-[hsl(var(--text-primary))]'}`}
              >
                <Grid size={16} />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-1.5 rounded-md transition-colors ${viewMode === 'list' ? 'bg-[hsl(var(--clr-primary)/0.1)] text-[hsl(var(--clr-primary))]' : 'text-[hsl(var(--text-muted))] hover:text-[hsl(var(--text-primary))]'}`}
              >
                <ListIcon size={16} />
              </button>
            </div>
            <button onClick={() => toast('📂 Collections let you organise saved articles by topic — multi-folder management coming soon!', { icon: '➕', duration: 4000 })} className="btn-primary py-2 px-4 text-xs">
              <FolderPlus size={14} /> New Collection
            </button>
          </div>
        </div>

        {/* Search and Filter */}
        <div className="flex gap-4 mb-8">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[hsl(var(--text-muted))]" />
            <input
              className="input-field pl-11 py-2.5 text-sm"
              placeholder="Search in saved articles..."
              value={searchQ}
              onChange={e => setSearchQ(e.target.value)}
            />
          </div>
          <button onClick={() => toast('🔧 Filters: Use the search bar to filter by title or source. Category filters coming soon!', { icon: '🔍', duration: 4000 })} className="btn-ghost py-2.5 px-4 text-sm flex items-center gap-2">
            <Filter size={14} /> Filters
          </button>
        </div>

        {filtered.length > 0 ? (
          <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 gap-6' : 'space-y-4'}>
            {filtered.map(article => (
              <ArticleCard key={article.id} article={article} variant={viewMode === 'grid' ? 'default' : 'compact'} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-[hsl(var(--bg-surface))] rounded-3xl border border-dashed border-[hsl(var(--border-subtle))]">
            <div className="w-16 h-16 rounded-full bg-[hsl(var(--bg-elevated))] flex items-center justify-center mx-auto mb-4">
              <BookMarked size={24} className="text-[hsl(var(--text-muted))]" />
            </div>
            <h3 className="text-lg font-bold text-[hsl(var(--text-primary))] mb-2">No articles saved yet</h3>
            <p className="text-sm text-[hsl(var(--text-muted))] mb-6 max-w-xs mx-auto">
              Articles you bookmark will appear here for deep study and reference.
            </p>
            <button className="btn-primary" onClick={() => navigate('/explore')}>
              Explore Articles
            </button>
          </div>
        )}
      </div>
    </AppLayout>
  );
}

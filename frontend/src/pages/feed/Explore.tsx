import { useState, useEffect } from 'react';
import AppLayout from '../../components/layout/AppLayout';
import ArticleCard from '../../components/features/ArticleCard';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { Search, Compass, Sparkles, Loader2 } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { api } from '../../api/client';
import type { Article } from '../../types';

const CATEGORIES_GRID = [
  { name: 'Polity & Governance', icon: '⚖️', count: 245, color: '#3B82F6', upsc: 'GS2' },
  { name: 'Economy', icon: '📊', count: 312, color: '#10B981', upsc: 'GS3' },
  { name: 'Science & Tech', icon: '🔬', count: 198, color: '#8B5CF6', upsc: 'GS3' },
  { name: 'Environment', icon: '🌿', count: 167, color: '#34D399', upsc: 'GS3' },
  { name: 'International Relations', icon: '🌍', count: 289, color: '#F59E0B', upsc: 'GS2' },
  { name: 'History & Culture', icon: '🏛️', count: 134, color: '#EF4444', upsc: 'GS1' },
  { name: 'Geography', icon: '🗺️', count: 98, color: '#06B6D4', upsc: 'GS1' },
  { name: 'Social Issues', icon: '👥', count: 156, color: '#EC4899', upsc: 'GS2' },
  { name: 'Defence & Security', icon: '🛡️', count: 143, color: '#6366F1', upsc: 'GS3' },
  { name: 'Agriculture', icon: '🌾', count: 112, color: '#84CC16', upsc: 'GS3' },
  { name: 'Sports', icon: '🏅', count: 89, color: '#F97316', upsc: 'GS1' },
  { name: 'Awards & Honours', icon: '🏆', count: 67, color: '#EAB308', upsc: 'GS1' },
];




export default function Explore() {
  const { articles } = useSelector((s: RootState) => s.news);
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const initialQ = queryParams.get('q') || '';

  const [searchQ, setSearchQ] = useState(initialQ);
  const [searchResults, setSearchResults] = useState<Article[]>([]);
  const [selectedCat, setSelectedCat] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (initialQ) {
      handleSearch(initialQ);
    }
  }, [initialQ]);

  const handleSearch = async (q: string) => {
    if (!q.trim()) return;
    setLoading(true);
    try {
      const { articles } = await api.news.search(q);
      setSearchResults(articles);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const displayed = searchResults.length > 0
    ? searchResults
    : (selectedCat
      ? articles.filter(a => a.category.toLowerCase().includes(selectedCat.toLowerCase()))
      : articles);

  return (
    <AppLayout>
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-2xl bg-blue-500/15 border border-blue-500/25 flex items-center justify-center">
            <Compass size={18} className="text-blue-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[hsl(var(--text-primary))]">Explore</h1>
            <p className="text-sm text-[hsl(var(--text-muted))]">Discover news by category, topic, and interest</p>
          </div>
        </div>
      </div>

      {/* Search */}
      <form
        className="relative mb-8 max-w-2xl"
        onSubmit={(e) => { e.preventDefault(); handleSearch(searchQ); }}
      >
        <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[hsl(var(--text-muted))]" />
        <input
          className="input-field pl-11 py-3 text-sm"
          placeholder="Search topics, articles, events..."
          value={searchQ}
          onChange={e => setSearchQ(e.target.value)}
        />
        <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 btn-primary text-xs py-1.5 px-4 flex items-center gap-2">
          {loading && <Loader2 size={12} className="animate-spin" />}
          Search
        </button>
      </form>

      {/* Editor's Picks — Live from article feed */}
      {articles.length > 0 && (
        <div className="mb-8">
          <h2 className="font-bold text-[hsl(var(--text-primary))] mb-3 flex items-center gap-2">
            <Sparkles size={15} className="text-[hsl(var(--clr-primary))]" /> Editor's Picks
          </h2>
          <div className="flex flex-wrap gap-2">
            {articles.slice(0, 5).map(article => (
              <button
                key={article.id}
                className="tag active"
                onClick={() => { setSearchQ(article.title); handleSearch(article.title); }}
              >
                {article.title.length > 50 ? article.title.substring(0, 50) + '...' : article.title}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Categories Grid */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-[hsl(var(--text-primary))]">Browse by Category</h2>
          {selectedCat && (
            <button onClick={() => setSelectedCat(null)} className="text-xs text-[hsl(var(--clr-primary))] hover:underline">
              Clear filter
            </button>
          )}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {CATEGORIES_GRID.map(cat => {
            const displayCount = articles.filter(a => a.category.toLowerCase().includes(cat.name.split(' ')[0].toLowerCase())).length;

            return (
              <button
                key={cat.name}
                onClick={() => setSelectedCat(selectedCat === cat.name ? null : cat.name)}
                className={`p-4 rounded-2xl text-center transition-all group ${selectedCat === cat.name ? 'ring-2 ring-[hsl(var(--clr-primary))]' : ''}`}
                style={{
                  background: selectedCat === cat.name ? `${cat.color}22` : 'hsl(var(--bg-surface))',
                  border: `1px solid ${selectedCat === cat.name ? cat.color + '44' : 'hsl(var(--border-subtle))'}`,
                }}
              >
                <div className="text-2xl mb-2">{cat.icon}</div>
                <p className="text-[10px] font-semibold text-[hsl(var(--text-primary))] line-clamp-2 leading-tight mb-1">{cat.name}</p>
                <p className="text-[9px] text-[hsl(var(--text-muted))]">{displayCount} nodes</p>
                <span
                  className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full mt-1 inline-block`}
                  style={{ background: `${cat.color}20`, color: cat.color }}
                >
                  {cat.upsc}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Articles */}
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-bold text-[hsl(var(--text-primary))]">
          {searchResults.length > 0 ? `Search Results (${searchResults.length})` : (selectedCat ? `Category: ${selectedCat}` : 'Latest Intelligence')}
        </h2>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {displayed.map(article => (
          <ArticleCard key={article.id} article={article} />
        ))}
      </div>
    </AppLayout>
  );
}

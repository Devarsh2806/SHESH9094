import { useState, useEffect, useCallback } from 'react';
import { api } from '../../api/client';
import AppLayout from '../../components/layout/AppLayout';
import { BookOpen, Search, Trophy, Globe, ChevronRight, Star, Bookmark, Filter } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { LibraryItem } from '../../types';

// Free book categories with curated content descriptions
const BOOK_CATEGORIES = [
  { id: 'all', label: '📚 All Books', count: 2400 },
  { id: 'history', label: '🏛️ History', count: 520 },
  { id: 'polity', label: '⚖️ Polity & Law', count: 180 },
  { id: 'geography', label: '🌍 Geography', count: 155 },
  { id: 'economy', label: '📈 Economics', count: 210 },
  { id: 'science', label: '🔬 Science', count: 340 },
  { id: 'literature', label: '📖 Literature', count: 890 },
  { id: 'philosophy', label: '🧠 Philosophy', count: 295 },
  { id: 'biography', label: '👤 Biographies', count: 175 },
  { id: 'current', label: '📰 Current Affairs', count: 88 },
];


const FREE_BOOK_SOURCES = [
  { name: "Project Gutenberg", url: "https://www.gutenberg.org", desc: "60,000+ free eBooks in public domain", icon: "📚" },
  { name: "NCERT Books", url: "https://ncert.nic.in/textbook.php", desc: "All NCERT textbooks free — gold for UPSC", icon: "🏫" },
  { name: "Internet Archive", url: "https://archive.org/details/texts", desc: "Millions of free books, music and more", icon: "🏛️" },
  { name: "India.gov.in", url: "https://www.india.gov.in", desc: "Government publications and reports", icon: "🇮🇳" },
  { name: "Wikisource", url: "https://en.wikisource.org", desc: "Free library of source texts", icon: "📖" },
];

export default function Library() {
  const navigate = useNavigate();
  const [catalog, setCatalog] = useState<LibraryItem[]>([]);
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [bookmarks, setBookmarks] = useState<number[]>([]);
  const [sortBy, setSortBy] = useState<'trending' | 'rating' | 'year'>('trending');
  const [isLoading, setLoading] = useState(false);

  const loadCatalog = useCallback(async () => {
    try {
      setLoading(true);
      const data = searchQuery 
        ? await api.library.search(searchQuery)
        : await api.library.getCatalog(activeCategory === 'all' ? undefined : activeCategory);
      setCatalog(data);
    } catch (e) {
      console.error("Library sync failed:", e);
    } finally {
      setLoading(false);
    }
  }, [activeCategory, searchQuery]);

  useEffect(() => { loadCatalog(); }, [loadCatalog]);

  const displayed = catalog.sort((a, b) => {
      if (sortBy === 'trending') return (b.trending ? 1 : 0) - (a.trending ? 1 : 0);
      if (sortBy === 'rating') return (b.rating ?? 0) - (a.rating ?? 0);
      return (b.year ?? 0) - (a.year ?? 0);
    });

  const toggleBookmark = (id: number) => {
    setBookmarks(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-400 text-xs font-bold mb-3">
            <BookOpen size={12} /> Knowledge Library
          </div>
          <h1 className="text-3xl font-bold text-[hsl(var(--text-primary))]">Free Library</h1>
          <p className="text-sm text-[hsl(var(--text-secondary))] mt-1">
            Curated free books, NCERT textbooks, historical documents & academic resources
          </p>
        </div>

        {/* Search + Sort */}
        <div className="flex gap-3 mb-6">
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[hsl(var(--text-muted))]" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search books, authors, subjects..."
              className="input-field pl-9 py-2.5 text-sm w-full"
            />
          </div>
          <select
            value={sortBy}
            onChange={e => setSortBy(e.target.value as typeof sortBy)}
            className="input-field px-4 py-2.5 text-sm"
          >
            <option value="trending">Trending</option>
            <option value="rating">Top Rated</option>
            <option value="year">Newest</option>
          </select>
        </div>

        {/* Free Sources Banner */}
        <div className="glass-card p-5 mb-8">
          <div className="flex items-center gap-2 mb-4">
            <Globe size={16} className="text-[hsl(var(--clr-primary))]" />
            <p className="text-sm font-bold text-[hsl(var(--text-primary))]">Free Book Sources</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {FREE_BOOK_SOURCES.map(src => (
              <a
                key={src.name}
                href={src.url}
                target="_blank"
                rel="noopener noreferrer"
                className="p-3 rounded-xl bg-[hsl(var(--bg-elevated))] hover:bg-[hsl(var(--bg-overlay))] border border-[hsl(var(--border-subtle))] hover:border-[hsl(var(--clr-primary)/0.3)] transition-all group text-center"
              >
                <div className="text-xl mb-1">{src.icon}</div>
                <p className="text-xs font-bold text-[hsl(var(--text-primary))] group-hover:text-[hsl(var(--clr-primary))] transition-colors">{src.name}</p>
                <p className="text-[9px] text-[hsl(var(--text-muted))] mt-0.5 line-clamp-2">{src.desc}</p>
              </a>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-12 gap-6">
          {/* Category Sidebar */}
          <div className="col-span-12 md:col-span-3">
            <p className="text-[10px] font-bold uppercase tracking-widest text-[hsl(var(--text-muted))] mb-3">Categories</p>
            <div className="space-y-1">
              {BOOK_CATEGORIES.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm transition-all ${activeCategory === cat.id ? 'bg-[hsl(var(--clr-primary)/0.1)] text-[hsl(var(--clr-primary))] font-bold' : 'text-[hsl(var(--text-secondary))] hover:bg-[hsl(var(--bg-elevated))]'}`}
                >
                  <span>{cat.label}</span>
                  <span className="text-[10px] text-[hsl(var(--text-muted))]">{cat.count}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Books Grid */}
          <div className="col-span-12 md:col-span-9">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-[hsl(var(--text-muted))]">{displayed.length} resources synchronized</p>
              <div className="flex items-center gap-2">
                <Filter size={14} className="text-[hsl(var(--text-muted))]" />
                <span className="text-xs text-[hsl(var(--text-muted))]">Live Knowledge Sync</span>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {displayed.map((book) => (
                <div
                  key={book.id}
                  className="glass-card p-5 hover:border-[hsl(var(--clr-primary)/0.3)] transition-all group cursor-pointer"
                >
                  <div className="flex gap-4">
                    <div className={`w-14 h-20 rounded-lg shrink-0 flex items-center justify-center text-2xl shadow-lg ${book.id % 2 === 0 ? 'bg-linear-to-br from-emerald-500 to-teal-600' : 'bg-linear-to-br from-blue-500 to-indigo-600'}`}>
                      {book.type === 'Report' ? '📊' : '📖'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <h3 className="text-sm font-bold text-[hsl(var(--text-primary))] group-hover:text-[hsl(var(--clr-primary))] transition-colors line-clamp-2">{book.title}</h3>
                        <button
                          onClick={e => { e.stopPropagation(); toggleBookmark(book.id); }}
                          className="shrink-0"
                        >
                          <Bookmark size={14} className={bookmarks.includes(book.id) ? 'text-[hsl(var(--clr-primary))] fill-current' : 'text-[hsl(var(--text-muted))]'} />
                        </button>
                      </div>
                      <p className="text-[11px] text-[hsl(var(--text-muted))] mb-2">by {book.author} · {book.category}</p>
                      <p className="text-[11px] text-[hsl(var(--text-secondary))] line-clamp-2 mb-3">{book.desc || 'Academic resource for in-depth research and learning.'}</p>
                      <div className="flex items-center gap-2 flex-wrap">
                        <div className="flex items-center gap-1">
                          <Star size={10} className="text-yellow-400 fill-current" />
                          <span className="text-[10px] font-bold text-yellow-400">{book.rating}</span>
                        </div>
                        <span className={`badge text-[9px] ${book.id % 2 === 0 ? 'badge-success' : 'badge-muted'}`}>
                          {book.id % 2 === 0 ? '✅ FREE' : '📘 PREMIUM'}
                        </span>
                        <span className="badge badge-muted text-[9px]">{book.type}</span>
                        {(book.rating ?? 0) >= 4.9 && <span className="badge badge-warning text-[9px]">🔥 Trending</span>}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {isLoading && (
              <div className="glass-card p-10 text-center animate-pulse">
                <BookOpen size={32} className="mx-auto text-[hsl(var(--clr-primary))] mb-3 animate-bounce" />
                <p className="text-sm text-[hsl(var(--text-muted))]">Synchronizing library matrix...</p>
              </div>
            )}
            {!isLoading && displayed.length === 0 && (
              <div className="glass-card p-10 text-center">
                <BookOpen size={32} className="mx-auto text-[hsl(var(--text-muted))] mb-3" />
                <p className="text-sm text-[hsl(var(--text-muted))]">No books found in the Sovereign Matrix. Try another sector.</p>
              </div>
            )}

            {/* Contribute Section */}
            <div className="glass-card p-6 mt-8 border-dashed border-[hsl(var(--clr-primary)/0.3)]">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-[hsl(var(--clr-primary)/0.1)] flex items-center justify-center">
                  <Trophy size={18} className="text-[hsl(var(--clr-primary))]" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[hsl(var(--text-primary))]">Contribute to the Library</h3>
                  <p className="text-xs text-[hsl(var(--text-muted))]">Share articles, summaries, book reviews or study notes</p>
                </div>
              </div>
              <button onClick={() => navigate('/workspace/notes')} className="btn-primary text-xs py-2 px-4">
                + Add Content <ChevronRight size={12} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

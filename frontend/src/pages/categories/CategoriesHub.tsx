import { useState, useEffect } from 'react';
import AppLayout from '../../components/layout/AppLayout';
import { api } from '../../api/client';
import {
  BookOpen, Brain, TrendingUp,
  MapPin, Landmark, FlaskConical,
  CheckCircle2, Plus, Globe
} from 'lucide-react';

interface Category {
  id: string;
  name: string;
  count: number;
  desc?: string;
  description?: string;
}

export default function Categories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [followed, setFollowed] = useState<string[]>(['polity', 'economy']);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    api.intelligence.getCategories()
      .then((data: Category[]) => {
        setCategories(data);
        setIsLoading(false);
      })
      .catch((err: Error) => {
        console.error("Hub calibration failed", err);
        setIsLoading(false);
      });
  }, []);

  const getIcon = (name: string) => {
    const n = name.toLowerCase();
    if (n.includes('polity')) return Landmark;
    if (n.includes('economy')) return TrendingUp;
    if (n.includes('ir') || n.includes('international')) return Globe;
    if (n.includes('science')) return FlaskConical;
    if (n.includes('env')) return MapPin;
    if (n.includes('ethic')) return Brain;
    return BookOpen;
  };

  const toggleFollow = (id: string) => {
    setFollowed(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 mb-4">
              <BookOpen size={14} className="text-blue-400" />
              <span className="text-[10px] font-bold uppercase tracking-widest text-blue-400">Intelligence Matrix</span>
            </div>
            <h1 className="text-4xl font-black text-[hsl(var(--text-primary))]">Category Hub</h1>
            <p className="text-[hsl(var(--text-muted))] mt-2">Personalize your feed by following specific GS-Paper nodes.</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-[10px] font-bold uppercase tracking-widest text-[hsl(var(--text-muted))]">Active Filters</p>
              <p className="text-sm font-bold text-white">{followed.length} Nodes Active</p>
            </div>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {isLoading ? (
            Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-64 rounded-3xl bg-[hsl(var(--bg-elevated))] animate-pulse" />
            ))
          ) : categories.length === 0 ? (
            <div className="col-span-full py-24 text-center glass-card">
              <p className="text-[hsl(var(--text-muted))]">Intelligence nodes are currently offline. Check back shortly.</p>
            </div>
          ) : categories.map((cat) => {
            const isFollowed = followed.includes(cat.id);
            const Icon = getIcon(cat.name);
            return (
              <div
                key={cat.id}
                className={`group relative p-6 rounded-3xl border transition-all duration-300 ${isFollowed ? 'bg-[hsl(var(--bg-elevated))] border-[hsl(var(--clr-primary)/0.3)] shadow-2xl' : 'bg-[hsl(var(--bg-surface))] border-[hsl(var(--border-subtle))] hover:border-[hsl(var(--clr-primary)/0.2)]'}`}
              >
                <div className="flex items-start justify-between mb-6">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all ${isFollowed ? 'bg-[hsl(var(--clr-primary))] text-white scale-110' : 'bg-[hsl(var(--bg-elevated))] text-[hsl(var(--text-muted))]'}`}>
                    <Icon size={24} />
                  </div>
                  <button
                    onClick={() => toggleFollow(cat.id)}
                    className={`p-2 rounded-full transition-all ${isFollowed ? 'bg-emerald-500/10 text-emerald-400' : 'bg-[hsl(var(--bg-elevated))] text-[hsl(var(--text-muted))] hover:text-white'}`}
                  >
                    {isFollowed ? <CheckCircle2 size={18} /> : <Plus size={18} />}
                  </button>
                </div>

                <h3 className="text-lg font-bold text-[hsl(var(--text-primary))] group-hover:text-[hsl(var(--clr-primary))] transition-colors">{cat.name}</h3>
                <p className="text-xs text-[hsl(var(--text-muted))] leading-relaxed mt-2 mb-6 h-10 line-clamp-2">
                  {cat.desc || cat.description}
                </p>

                <div className="pt-4 border-t border-[hsl(var(--border-subtle))] flex items-center justify-between">
                  <span className="text-[10px] font-bold text-[hsl(var(--text-muted))] uppercase tracking-widest">{cat.count} Articles</span>
                  {isFollowed && (
                    <div className="flex items-center gap-1">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      <span className="text-[9px] font-bold text-emerald-400 uppercase">Live Feed</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AppLayout>
  );
}

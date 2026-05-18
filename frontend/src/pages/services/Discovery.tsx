import { useState, useEffect } from 'react';
import { Sparkles, TrendingUp, Radio, Zap, Globe, Shield, Cpu, Activity } from 'lucide-react';
import AppLayout from '../../components/layout/AppLayout';
import { api } from '../../api/client';
import { motion } from 'framer-motion';

interface Trend {
  id: number;
  topic: string;
  momentum: number;
  category: string;
}

export default function Discovery() {
  const [trends, setTrends] = useState<Trend[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.intelligence.discovery()
      .then(data => {
        setTrends(data.trends);
        setLoading(false);
      })
      .catch(err => {
        console.error('Discovery Hub Failure:', err);
        setLoading(false);
      });
  }, []);

  const getIconForCategory = (cat: string) => {
    switch (cat.toLowerCase()) {
      case 'security': return <Shield className="text-red-400" size={20} />;
      case 'technology': return <Cpu className="text-blue-400" size={20} />;
      case 'finance': return <Globe className="text-emerald-400" size={20} />;
      case 'education': return <Radio className="text-purple-400" size={20} />;
      default: return <Activity className="text-indigo-400" size={20} />;
    }
  };

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Hero Section */}
        <div className="relative overflow-hidden rounded-3xl p-8 border border-white/10 bg-linear-to-br from-indigo-600/20 via-purple-600/10 to-transparent">
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-indigo-500/20 rounded-full blur-[100px] animate-pulse"></div>
          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[10px] font-bold uppercase tracking-widest">
                <Sparkles size={12} />
                Neural Discovery Active
              </div>
              <h1 className="text-4xl md:text-5xl font-black tracking-tight text-[hsl(var(--text-primary))]">
                Intelligence <span className="text-transparent bg-clip-text bg-linear-to-r from-indigo-400 to-purple-400">Discovery</span>
              </h1>
              <p className="text-lg text-[hsl(var(--text-secondary))] max-w-xl font-light leading-relaxed">
                Interrogating the global matrix for emerging high-impact geopolitical and technical trends before they hit the mainland.
              </p>
            </div>
            <div className="w-full md:w-auto flex gap-4">
              <div className="glass-card p-6 flex flex-col items-center gap-2 min-w-[120px]">
                <span className="text-3xl font-black text-indigo-400">{trends.length}</span>
                <span className="text-[10px] font-bold uppercase text-[hsl(var(--text-muted))]">Active Nodes</span>
              </div>
              <div className="glass-card p-6 flex flex-col items-center gap-2 min-w-[120px]">
                <span className="text-3xl font-black text-purple-400">95%</span>
                <span className="text-[10px] font-bold uppercase text-[hsl(var(--text-muted))]">Precision</span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {loading ? (
            Array(4).fill(0).map((_, i) => (
              <div key={i} className="glass-card h-48 animate-pulse"></div>
            ))
          ) : (
            trends.map((trend, index) => (
              <motion.div
                key={trend.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="surface-card p-6 group hover:border-indigo-500/50 transition-all cursor-pointer relative overflow-hidden"
              >
                <div className="absolute -right-4 -bottom-4 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity">
                  {getIconForCategory(trend.category)}
                  <div className="scale-[5]"></div>
                </div>
                
                <div className="flex items-center justify-between mb-6">
                  <div className={`p-3 rounded-2xl bg-[hsl(var(--bg-elevated))] border border-[hsl(var(--border-subtle))] group-hover:scale-110 transition-transform`}>
                    {getIconForCategory(trend.category)}
                  </div>
                  <div className="text-right">
                    <div className="flex items-center gap-1 text-emerald-400 font-black text-lg">
                      <TrendingUp size={16} />
                      {(trend.momentum * 100).toFixed(0)}%
                    </div>
                    <div className="text-[9px] font-bold text-[hsl(var(--text-muted))] uppercase tracking-tighter">Momentum</div>
                  </div>
                </div>

                <h3 className="text-lg font-bold text-[hsl(var(--text-primary))] group-hover:text-indigo-400 transition-colors line-clamp-2">
                  {trend.topic}
                </h3>
                
                <div className="mt-6 flex items-center justify-between pt-4 border-t border-[hsl(var(--border-subtle))]">
                  <span className="text-[10px] font-bold text-[hsl(var(--text-muted))] uppercase tracking-widest">{trend.category}</span>
                  <div className="w-2 h-2 rounded-full bg-indigo-500 animate-ping"></div>
                </div>
              </motion.div>
            ))
          )}
        </div>

        {/* Global Intelligence Pulse */}
        <div className="glass-card p-8 border border-white/5 bg-slate-900/40 relative z-10">
          <div className="flex items-center gap-3 mb-8">
            <Radio className="text-indigo-400 animate-pulse" size={20} />
            <h2 className="text-xl font-bold">Global Intelligence Pulse</h2>
          </div>
          
          <div className="space-y-6">
            {trends.length > 0 ? trends.slice(0, 3).map((trend, i) => (
              <div key={trend.id} className="flex gap-6 p-4 rounded-2xl hover:bg-white/5 transition-colors group">
                <div className="text-xs font-mono text-indigo-500 pt-1 shrink-0">0{i + 1}:00:00</div>
                <div className="space-y-1 overflow-hidden">
                  <h4 className="font-bold text-[hsl(var(--text-primary))] group-hover:text-indigo-400 transition-colors truncate">
                    Structural anomaly detected in {trend.category} vector.
                  </h4>
                  <p className="text-xs text-[hsl(var(--text-muted))] font-light">
                    Intelligence node for "{trend.topic}" shows {Math.round(trend.momentum * 100)}% momentum surge. Matrix synchronization recommended.
                  </p>
                </div>
                <div className="shrink-0 pt-1">
                  <Zap size={14} className="text-amber-500/40 group-hover:text-amber-500 transition-colors" />
                </div>
              </div>
            )) : (
              <p className="text-xs text-[hsl(var(--text-muted))] font-light italic">Calibrating pulse with global matrix...</p>
            )}
          </div>
        </div>

      </div>
    </AppLayout>
  );
}

import { useState, useEffect } from 'react';
import { GraduationCap, BookOpen, Target, CheckCircle2, Search, Filter, Layers, BookMarked } from 'lucide-react';
import AppLayout from '../../components/layout/AppLayout';
import { api } from '../../api/client';
import type { SyllabusTarget } from '../../types';
import { motion, AnimatePresence } from 'framer-motion';

export default function Syllabus() {
  const [syllabus, setSyllabus] = useState<SyllabusTarget[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');
  const [search, setSearch] = useState('');

  useEffect(() => {
    api.exam.getSyllabus()
      .then(data => {
        setSyllabus(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Syllabus Engine Failure:', err);
        setLoading(false);
      });
  }, []);

  const papers = ['GS1', 'GS2', 'GS3', 'GS4'];
  const filteredSyllabus = syllabus.filter(item => 
    (filter === 'ALL' || item.paper_code === filter) &&
    (item.topic_header.toLowerCase().includes(search.toLowerCase()) || 
     item.description.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Header Node */}
        <div className="surface-card p-8 border-b-4 border-purple-500 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <GraduationCap size={120} />
          </div>
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <h1 className="text-3xl font-black text-[hsl(var(--text-primary))] flex items-center gap-3">
                <Layers className="text-purple-400" />
                Syllabus Mapping Node
              </h1>
              <p className="text-[hsl(var(--text-secondary))] max-w-2xl font-light">
                Structural alignment of the global news matrix with the official UPSC Civil Services Examination criteria. 
                Intelligence artifacts are automatically mapped to these academic coordinates.
              </p>
            </div>
            <div className="flex bg-[hsl(var(--bg-elevated))] p-1 rounded-2xl border border-[hsl(var(--border-subtle))]">
              {['ALL', ...papers].map(p => (
                <button
                  key={p}
                  onClick={() => setFilter(p)}
                  className={`px-4 py-2 rounded-xl text-[10px] font-bold transition-all uppercase tracking-widest ${
                    filter === p 
                      ? 'bg-purple-500 text-white shadow-lg shadow-purple-500/20' 
                      : 'text-[hsl(var(--text-muted))] hover:text-[hsl(var(--text-primary))]'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Global Controls */}
        <div className="flex gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[hsl(var(--text-muted))]" size={18} />
            <input 
              type="text" 
              placeholder="Filter by topic or keywords..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[hsl(var(--bg-elevated))] border border-[hsl(var(--border-subtle))] rounded-2xl pl-12 pr-6 py-4 focus:border-purple-500/50 outline-none transition-all placeholder:text-[hsl(var(--text-muted))] text-sm"
            />
          </div>
          <button className="glass-card px-6 py-4 flex items-center gap-2 group">
            <Filter size={16} className="text-purple-400" />
            <span className="text-[10px] font-bold uppercase text-[hsl(var(--text-muted))] group-hover:text-[hsl(var(--text-primary))] transition-colors">Advanced Matrix</span>
          </button>
        </div>

        {/* Syllabus Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <AnimatePresence mode="popLayout">
            {loading ? (
              Array(6).fill(0).map((_, i) => (
                <div key={i} className="surface-card h-40 animate-pulse"></div>
              ))
            ) : filteredSyllabus.length > 0 ? (
              filteredSyllabus.map((item, index) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: index * 0.05 }}
                  className="surface-card p-6 group hover:border-purple-500/30 transition-all cursor-pointer border-r-4 border-r-transparent hover:border-r-purple-500"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[hsl(var(--bg-elevated))] border border-[hsl(var(--border-subtle))] flex items-center justify-center text-purple-400 group-hover:bg-purple-500 group-hover:text-white transition-all">
                        <BookMarked size={18} />
                      </div>
                      <div>
                        <div className="text-[9px] font-bold text-purple-400 uppercase tracking-widest">{item.paper_code}</div>
                        <h3 className="font-bold text-[hsl(var(--text-primary))] leading-tight">{item.topic_header}</h3>
                      </div>
                    </div>
                    <div className="text-[9px] font-bold text-[hsl(var(--text-muted))] uppercase tracking-tighter">Node #{item.id}</div>
                  </div>
                  
                  <p className="text-xs text-[hsl(var(--text-secondary))] line-clamp-3 font-light leading-relaxed mb-6">
                    {item.description}
                  </p>
                  
                  <div className="flex items-center justify-between pt-4 border-t border-[hsl(var(--border-subtle))]">
                    <div className="flex items-center gap-1.5 text-[9px] font-bold text-emerald-400 uppercase">
                      <CheckCircle2 size={12} />
                      Intelligence Handshake Established
                    </div>
                    <button className="text-[9px] font-black uppercase text-purple-400 hover:text-purple-300 transition-colors">Study Node Catalog</button>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="col-span-full py-20 text-center glass-card">
                <Target size={48} className="mx-auto text-[hsl(var(--text-muted))] mb-4 opacity-20" />
                <p className="text-[hsl(var(--text-muted))] font-bold uppercase tracking-widest">No matching intelligence nodes found</p>
              </div>
            )}
          </AnimatePresence>
        </div>

        {/* Academic Summary Card */}
        <div className="glass-card p-8 bg-linear-to-r from-purple-600/10 to-indigo-600/10 border-indigo-500/10">
          <div className="flex flex-col md:flex-row items-center gap-8">
            <div className="w-20 h-20 rounded-full bg-purple-500/20 flex items-center justify-center text-purple-400 relative">
              <BookOpen size={32} />
              <div className="absolute inset-0 rounded-full border-2 border-purple-500/30 animate-[ping_3s_infinite]"></div>
            </div>
            <div className="flex-1 space-y-2 text-center md:text-left">
              <h3 className="text-xl font-bold">Structural Governance Node</h3>
              <p className="text-sm text-[hsl(var(--text-secondary))] font-light">
                Your current reading trajectory covers <span className="text-purple-400 font-bold">78%</span> of GS3 (Economy) nodes but lacks depth in GS1 (Geography). 
                The Oracle recommends recalibrating your feed to include more environmental intelligence.
              </p>
            </div>
            <button className="btn-primary whitespace-nowrap bg-purple-500 hover:bg-purple-600 border-purple-400 shadow-purple-500/20">Recalibrate Feed</button>
          </div>
        </div>

      </div>
    </AppLayout>
  );
}

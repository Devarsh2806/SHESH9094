import React, { Suspense, useState, useEffect } from 'react';
import { Network, Cpu, Database, ChevronRight } from 'lucide-react';
import { api } from '../../api/client';

// ── PERFORMANCE FIX: Three.js is 1.3 MB — lazy-load so it only downloads
// when the user navigates to KnowledgeHub, not on app startup.
const KnowledgeGraph3D = React.lazy(() => import('../../components/KnowledgeGraph3D'));

interface MatrixStats {
  nodes: number;
  links: number;
}

const KnowledgeHub: React.FC = () => {
  const [matrixStats, setMatrixStats] = useState<MatrixStats | null>(null);

  useEffect(() => {
    api.intelligence.getMatrix()
      .then(data => setMatrixStats({ nodes: data.nodes.length, links: data.links.length }))
      .catch(() => setMatrixStats(null));
  }, []);

  return (
    <div className="container mx-auto px-6 py-12 max-w-7xl">
      <header className="mb-12">
        <h1 className="text-4xl font-extrabold mb-4 bg-clip-text text-transparent bg-linear-to-r from-white to-white/60 tracking-tight">
          Knowledge Intelligence Hub
        </h1>
        <p className="text-slate-400 text-lg max-w-2xl leading-relaxed">
          Navigate through the neural web of global intelligence. Our AI agents extract entities and map their systemic relationships in real-time.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 mb-12">
        {/* Main 3D Graph Area */}
        <div className="lg:col-span-3">
          <Suspense fallback={
            <div className="w-full h-[600px] rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center">
              <div className="text-center">
                <div className="w-12 h-12 border-2 border-blue-400 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                <p className="text-slate-400 text-sm">Loading Knowledge Graph...</p>
              </div>
            </div>
          }>
            <KnowledgeGraph3D />
          </Suspense>
        </div>

        {/* Intelligence Sidebar */}
        <div className="space-y-6">
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-md">
            <div className="flex items-center gap-3 mb-4 text-emerald-400">
              <Cpu size={20} />
              <h4 className="font-bold text-sm tracking-widest uppercase">AI Insights</h4>
            </div>
            <p className="text-xs text-slate-400 mb-6 leading-relaxed">
              Recent clusters show a high correlation between <span className="text-white">Climate Policy</span> and <span className="text-white">UPSC GS-III</span> paper alignments.
            </p>
            <button className="w-full py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs font-bold text-white transition-all flex items-center justify-center gap-2">
              Generate Research Dossier <ChevronRight size={14} />
            </button>
          </div>

          <div className="bg-linear-to-br from-blue-600/20 to-purple-600/20 border border-white/10 rounded-2xl p-6 backdrop-blur-md">
            <div className="flex items-center gap-3 mb-4 text-blue-400">
              <Network size={20} />
              <h4 className="font-bold text-sm tracking-widest uppercase">Graph Stats</h4>
            </div>
            <div className="space-y-4">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400">Active Nodes</span>
                <span className="text-white font-mono">{matrixStats ? matrixStats.nodes.toLocaleString() : '—'}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400">Semantic Links</span>
                <span className="text-white font-mono">{matrixStats ? matrixStats.links.toLocaleString() : '—'}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400">Intelligence Depth</span>
                <span className="text-white font-mono">Live</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { icon: Database, name: 'Entity Extraction', desc: 'Real-time NER (Named Entity Recognition) from 50+ global sources.' },
          { icon: Network, name: 'Cross-Correlations', desc: 'Identifying hidden links between domestic policy and global markets.' },
          { icon: Cpu, name: 'Prompt Engineering', desc: 'Custom intelligence queries powered by specialized transformer models.' },
        ].map((item, idx) => (
          <div key={idx} className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/[0.07] transition-all">
            <item.icon className="text-blue-500 mb-4" size={24} />
            <h5 className="font-bold text-white mb-2">{item.name}</h5>
            <p className="text-sm text-slate-400 leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default KnowledgeHub;

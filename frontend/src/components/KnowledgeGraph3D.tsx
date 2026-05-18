import { useState, useEffect, useRef } from 'react';
import ForceGraph3D from 'react-force-graph-3d';
import { api } from '../api/client';
import { Loader2 } from 'lucide-react';
import type { MatrixData, GraphNode } from '../types';

export default function KnowledgeGraph3D() {
  const [data, setData] = useState<MatrixData>({ nodes: [], links: [] });
  const [loading, setLoading] = useState(true);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const fgRef = useRef<any>(null); // Specific library ref type

  useEffect(() => {
    // ── DIAMOND NEURAL HANDSHAKE ──
    api.intelligence.getMatrix()
      .then((res: MatrixData) => {
        setData(res);
        setLoading(false);
      })
      .catch((err: Error) => {
        console.error("[NEURAL_ENGINE] Proximity mapping failure:", err);
        setLoading(false);
      });
  }, []);

  const getNodeColor = (node: object) => {
    const n = node as GraphNode;
    switch (n.group) {
      case 'Organization': return '#3B82F6';
      case 'Topic': return '#8B5CF6';
      case 'Location': return '#10B981';
      default: return '#6B7280';
    }
  };

  if (loading) {
    return (
      <div className="w-full h-full min-h-100 flex flex-col items-center justify-center bg-[hsl(var(--bg-elevated))] rounded-3xl border border-white/5">
        <Loader2 className="animate-spin text-[hsl(var(--clr-primary))] mb-4" size={32} />
        <p className="text-[10px] font-black uppercase tracking-tighter text-[hsl(var(--text-muted))]">Syncing Intelligence Matrix...</p>
      </div>
    );
  }

  return (
    <div className="w-full h-full min-h-100 bg-black rounded-3xl overflow-hidden border border-white/10 relative">
      <ForceGraph3D
        ref={fgRef}
        graphData={data}
        nodeLabel={(node: object) => {
          const n = node as GraphNode;
          return `<div class="p-2 bg-black/80 rounded-lg border border-white/10"><p class="text-[10px] font-bold text-white uppercase tracking-widest">${n.id}</p><p class="text-[8px] text-slate-400 capitalize">${n.group}</p></div>`;
        }}
        nodeColor={getNodeColor}
        nodeRelSize={6}
        linkWidth={1}
        linkColor={() => 'rgba(255, 255, 255, 0.1)'}
        showNavInfo={false}
        backgroundColor="#000"
        nodeOpacity={0.9}
        linkDirectionalParticles={2}
        linkDirectionalParticleSpeed={0.005}
        width={800} // This will be constrained by the parent container
        height={500}
      />

      {/* 3D Controls Legend */}
      <div className="absolute bottom-4 left-4 pointer-events-none">
        <div className="flex gap-4">
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
            <span className="text-[8px] text-white/50 uppercase font-bold">Institution</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-purple-500" />
            <span className="text-[8px] text-white/50 uppercase font-bold">Thematic</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span className="text-[8px] text-white/50 uppercase font-bold">Location</span>
          </div>
        </div>
      </div>
    </div>
  );
}

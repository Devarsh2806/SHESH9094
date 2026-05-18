import React, { useState, useEffect, useMemo } from 'react';
import ForceGraph3D from 'react-force-graph-3d';
import { api } from '../../api/client';

interface Node {
  id: string;
  name: string;
  val: number;
  color?: string;
}

interface Link {
  source: string;
  target: string;
}

interface MatrixNode {
  id: string;
  val: number;
  group?: string;
}

interface MatrixLink {
  source: string | { id: string };
  target: string | { id: string };
}


const KnowledgeGraph3D: React.FC = () => {
  const [matrixData, setMatrixData] = useState<{ nodes: Node[], links: Link[] }>({ nodes: [], links: [] });
  const [loading, setLoading] = useState(true);

  const getNodeColor = (groupOrIndex: string | number): string => {
    const colors = [
      '#3b82f6', '#60a5fa', '#93c5fd', '#a855f7', '#c084fc',
      '#10b981', '#34d399', '#f59e0b', '#ec4899', '#ef4444'
    ];
    const index = typeof groupOrIndex === 'number' ? groupOrIndex : 
                   colors.indexOf(groupOrIndex as string) !== -1 ? colors.indexOf(groupOrIndex as string) : 0;
    return colors[index % colors.length];
  };

  useEffect(() => {
    // Load real neural matrix data from API
    api.intelligence.getMatrix()
      .then(data => {
        const nodes: Node[] = data.nodes.map((node: MatrixNode, index: number) => ({
          id: node.id,
          name: node.id,
          val: node.val,
          color: getNodeColor(node.group || index)
        }));

        const links: Link[] = data.links.map((link: MatrixLink) => ({
          source: typeof link.source === 'object' ? link.source.id : link.source,
          target: typeof link.target === 'object' ? link.target.id : link.target
        }));

        setMatrixData({ nodes, links });
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to load knowledge graph data:', err);
        // Fallback to minimal data
        setMatrixData({
          nodes: [{ id: 'Intelligence', name: 'Intelligence', val: 10, color: '#3b82f6' }],
          links: []
        });
        setLoading(false);
      });
  }, []);

  const data = useMemo(() => matrixData, [matrixData]);

  return (
    <div className="w-full h-150 rounded-2xl overflow-hidden bg-slate-900/50 backdrop-blur-xl border border-white/10 shadow-2xl relative">
      <div className="absolute top-6 left-6 z-10 pointer-events-none">
        <h3 className="text-xl font-bold text-white mb-1">3D Knowledge Explorer</h3>
        <p className="text-sm text-slate-400">Interactive semantic mapping of global intelligence nodes.</p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-full">
          <div className="text-center">
            <div className="w-12 h-12 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-white text-sm">Loading neural matrix...</p>
          </div>
        </div>
      ) : (
        <ForceGraph3D
        graphData={data}
        backgroundColor="rgba(0,0,0,0)"
        nodeLabel={(node: Node) => `<div class="bg-slate-900 border border-white/10 p-2 rounded-lg text-white font-medium text-xs shadow-xl">${node.name}</div>`}
        nodeColor={(node: Node) => node.color || '#ffffff'}
        nodeRelSize={6}
        linkWidth={1.5}
        linkColor={() => 'rgba(255,255,255,0.1)'}
        showNavInfo={false}
      />
      )}

      <div className="absolute bottom-6 right-6 z-10 grid grid-cols-2 gap-2">
        <div className="flex items-center gap-2 text-[10px] text-slate-400">
          <span className="w-2 h-2 rounded-full bg-blue-500"></span> Polity
        </div>
        <div className="flex items-center gap-2 text-[10px] text-slate-400">
          <span className="w-2 h-2 rounded-full bg-purple-500"></span> International
        </div>
        <div className="flex items-center gap-2 text-[10px] text-slate-400">
          <span className="w-2 h-2 rounded-full bg-emerald-500"></span> Environment
        </div>
        <div className="flex items-center gap-2 text-[10px] text-slate-400">
          <span className="w-2 h-2 rounded-full bg-amber-500"></span> Syllabus
        </div>
      </div>
    </div>
  );
};

export default KnowledgeGraph3D;

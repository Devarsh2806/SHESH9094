import React from 'react';
import { motion } from 'framer-motion';
import { Network, Activity, ChevronRight } from 'lucide-react';
import { scaleIn } from '../../animations/transitionPresets';

interface NodeData {
  label: string;
  value: string | number;
  trend?: string;
  status: 'OPTIMAL' | 'DEGRADED' | 'STABLE';
}

interface IntelligenceNodeProps {
  title: string;
  subtitle: string;
  data: NodeData[];
  icon?: React.ElementType;
}

/**
 * INTELLIGENCE NODE VISUALIZER
 * A high-depth visualization component for academic and research data.
 * Displays complex nodal intelligence with a premium Diamond aesthetic.
 */
export const IntelligenceNode: React.FC<IntelligenceNodeProps> = ({
  title,
  subtitle,
  data,
  icon: Icon = Network
}) => {
  return (
    <motion.div
      variants={scaleIn}
      initial="initial"
      animate="animate"
      className="glass-card p-8 border border-[hsl(var(--border-subtle))] hover:border-[hsl(var(--clr-primary)/0.4)] transition-colors group cursor-default"
    >
      <div className="flex items-start justify-between mb-8">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[hsl(var(--clr-primary)/0.1)] flex items-center justify-center text-[hsl(var(--clr-primary))] group-hover:scale-110 transition-transform duration-500">
            <Icon size={24} />
          </div>
          <div>
            <h3 className="text-xl font-bold text-[hsl(var(--text-primary))] leading-none mb-1">{title}</h3>
            <p className="text-[10px] text-[hsl(var(--text-muted))] uppercase tracking-widest font-black">{subtitle}</p>
          </div>
        </div>
        <div className="p-2 rounded-lg bg-[hsl(var(--bg-overlay))] text-[hsl(var(--text-muted))]">
          <Activity size={16} className="animate-pulse" />
        </div>
      </div>

      <div className="space-y-6">
        {data.map((item, idx) => (
          <div key={idx} className="flex items-center justify-between p-4 rounded-xl bg-[hsl(var(--bg-elevated))] border border-[hsl(var(--border-subtle))] group/item hover:border-[hsl(var(--clr-primary)/0.2)] transition-all">
            <div className="flex items-center gap-3">
              <div className={`w-1.5 h-6 rounded-full ${item.status === 'OPTIMAL' ? 'bg-emerald-500' :
                item.status === 'STABLE' ? 'bg-blue-500' : 'bg-amber-500'
                }`} />
              <div>
                <p className="text-[10px] font-black uppercase tracking-tight text-[hsl(var(--text-muted))] mb-0.5">{item.label}</p>
                <p className="text-sm font-bold text-white">{item.value}</p>
              </div>
            </div>
            {item.trend && (
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${item.trend.startsWith('+') ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'
                }`}>
                {item.trend}
              </span>
            )}
          </div>
        ))}
      </div>

      <button className="w-full mt-8 py-4 rounded-xl bg-[hsl(var(--bg-overlay))] border border-[hsl(var(--border-subtle))] text-[hsl(var(--text-muted))] text-[10px] font-black uppercase tracking-[0.2em] flex items-center justify-center gap-2 hover:bg-[hsl(var(--bg-elevated))] hover:text-white transition-all group/btn">
        Initialize Deep Exploration
        <ChevronRight size={14} className="group-hover/btn:translate-x-1 transition-transform" />
      </button>
    </motion.div>
  );
};

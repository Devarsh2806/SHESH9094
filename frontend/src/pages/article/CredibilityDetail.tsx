import AppLayout from '../../components/layout/AppLayout';
import {
  ShieldCheck, AlertTriangle, Fingerprint,
  BrainCircuit, BarChart3, Info
} from 'lucide-react';

export default function Credibility() {
  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-16">
          <div className="text-center md:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 mb-4">
              <ShieldCheck size={14} className="text-purple-400" />
              <span className="text-[10px] font-bold uppercase tracking-widest text-purple-400">Trust Metrics Node</span>
            </div>
            <h1 className="text-4xl font-black text-[hsl(var(--text-primary))]">Credibility Matrix</h1>
            <p className="text-[hsl(var(--text-muted))] mt-2 max-w-xl text-sm">
              SHESH9094 neural engines scan every article for semantic patterns associated with propaganda, bias, and factual erosion.
            </p>
          </div>
          <div className="flex gap-4">
            <div className="p-4 rounded-2xl bg-[hsl(var(--bg-elevated))] border border-[hsl(var(--border-subtle))] text-center">
              <p className="text-[10px] font-bold uppercase tracking-widest text-[hsl(var(--text-muted))] mb-1">Global Confidence</p>
              <p className="text-2xl font-black gradient-text">92.4%</p>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6 mb-12">
          {/* Bias Breakdown */}
          <div className="lg:col-span-2 glass-card p-8">
            <h3 className="text-lg font-bold text-[hsl(var(--text-primary))] flex items-center gap-2 mb-8">
              <BrainCircuit size={20} className="text-blue-400" />
              Neural Bias Neutralization
            </h3>

            <div className="space-y-8">
              {[
                { label: 'Neutral Reporting', pct: 68, color: '#3B82F6' },
                { label: 'Ideologically Leaning', pct: 21, color: '#F59E0B' },
                { label: 'Sensationalist/Clickbait', pct: 8, color: '#EF4444' },
                { label: 'Unknown/High Risk', pct: 3, color: '#6B7280' },
              ].map((item) => (
                <div key={item.label}>
                  <div className="flex justify-between text-xs mb-3">
                    <span className="text-[hsl(var(--text-secondary))] font-medium">{item.label}</span>
                    <span className="font-bold text-[hsl(var(--text-primary))]">{item.pct}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-[hsl(var(--bg-overlay))] flex overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-1000"
                      style={{ width: `${item.pct}%`, backgroundColor: item.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="space-y-6">
            <div className="glass-card p-6 bg-emerald-500/5 border-emerald-500/20">
              <div className="flex items-center gap-3 mb-4">
                <ShieldCheck className="text-emerald-400" size={24} />
                <h4 className="font-bold text-sm text-emerald-400 uppercase tracking-widest">Safe Nodes</h4>
              </div>
              <p className="text-2xl font-black text-white">412 Sources</p>
              <p className="text-xs text-emerald-400/60 mt-2">Verified reliable for GS Paper citations.</p>
            </div>

            <div className="glass-card p-6 bg-red-500/5 border-red-500/20">
              <div className="flex items-center gap-3 mb-4">
                <AlertTriangle className="text-red-400" size={24} />
                <h4 className="font-bold text-sm text-red-400 uppercase tracking-widest">Blacklisted</h4>
              </div>
              <p className="text-2xl font-black text-white">18 Nodes</p>
              <p className="text-xs text-red-400/60 mt-2">Flagged for disinformation patterns.</p>
            </div>

            <div className="glass-card p-6 bg-blue-500/5 border-blue-500/20">
              <div className="flex items-center gap-3 mb-4">
                <Fingerprint className="text-blue-400" size={24} />
                <h4 className="font-bold text-sm text-blue-400 uppercase tracking-widest">Traceability</h4>
              </div>
              <p className="text-2xl font-black text-white">100% Secure</p>
              <p className="text-xs text-blue-400/60 mt-2">All data points are cryptographically traceable.</p>
            </div>
          </div>
        </div>

        {/* Informational Footer */}
        <div className="p-8 rounded-3xl bg-[hsl(var(--bg-elevated))] border border-[hsl(var(--border-subtle))] flex flex-col md:flex-row items-center gap-8">
          <div className="w-16 h-16 rounded-2xl bg-[hsl(var(--bg-overlay))] flex items-center justify-center shrink-0">
            <Info size={32} className="text-[hsl(var(--text-muted))]" />
          </div>
          <div>
            <h4 className="text-lg font-bold text-[hsl(var(--text-primary))] mb-2">How it works?</h4>
            <p className="text-xs text-[hsl(var(--text-muted))] leading-relaxed">
              SHESH9094 utilizes a <strong className="text-white">Multi-Layer Bayesian Matrix</strong> to calculate source reliability. We analyze syntactic linguistic markers, publication history, and cross-reference multiple geography nodes to strip away rhetoric and present absolute intelligence.
            </p>
          </div>
          <button className="btn-primary py-4 px-8 whitespace-nowrap gap-2">
            <BarChart3 size={16} /> Technical Whitepaper
          </button>
        </div>
      </div>
    </AppLayout>
  );
}

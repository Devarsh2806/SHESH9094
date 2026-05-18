import React, { useEffect, useState } from 'react';
import Button from '../../../components/ui/Button';
import { Sparkles, CheckCircle2 } from 'lucide-react';

import type { StepProps } from '../../../types';

const WorkspaceScaffold: React.FC<StepProps> = ({ onNext, data }) => {
  const [complete, setComplete] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setComplete(true), 3000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="text-center p-6 animate-scale-in">
      {!complete ? (
        <div className="space-y-8">
          <div className="w-24 h-24 bg-linear-to-br from-[hsl(var(--clr-primary))] to-[hsl(var(--clr-secondary))] rounded-3xl flex items-center justify-center mx-auto shadow-[0_20px_50px_rgba(59,130,246,0.3)] animate-pulse">
            <Sparkles size={48} className="text-white" />
          </div>
          <h2 className="text-3xl font-black text-[hsl(var(--text-primary))]">Initializing Matrix</h2>
          <p className="text-[hsl(var(--text-muted))] max-w-sm mx-auto leading-relaxed">
            Provisioning your high-depth research nodes and calibrating the AI sentinel for {data.role} depth...
          </p>
        </div>
      ) : (
        <div className="space-y-8 animate-enter">
          <div className="w-24 h-24 bg-emerald-500 rounded-3xl flex items-center justify-center mx-auto shadow-[0_20px_50px_rgba(16,185,129,0.3)]">
            <CheckCircle2 size={48} className="text-white" />
          </div>
          <h2 className="text-3xl font-black text-[hsl(var(--text-primary))]">Calibration Complete</h2>
          <p className="text-[hsl(var(--text-muted))] mb-8 max-w-sm mx-auto leading-relaxed">
            Your SHESH9094 Diamond AI workspace is ready. Every intelligence node is now aligned with your professional objectives.
          </p>

          <div className="space-y-4 text-left max-w-xs mx-auto">
            <div className="flex items-center justify-between p-4 rounded-2xl bg-[hsl(var(--bg-elevated))] border border-[hsl(var(--border-subtle))]">
              <span className="text-[10px] font-bold uppercase tracking-widest text-[hsl(var(--text-muted))]">Assigned Tier</span>
              <span className="badge badge-primary font-black tracking-widest">{data.role}</span>
            </div>
            <div className="flex items-center justify-between p-4 rounded-2xl bg-[hsl(var(--bg-elevated))] border border-[hsl(var(--border-subtle))]">
              <span className="text-[10px] font-bold uppercase tracking-widest text-[hsl(var(--text-muted))]">Aesthetic Mode</span>
              <span className="text-sm font-bold text-white capitalize">{data.theme}</span>
            </div>
          </div>

          <Button
            onClick={() => onNext({})}
            className="w-full py-5 mt-8 justify-center shadow-2xl"
          >
            Enter Dashboard
          </Button>
        </div>
      )}
    </div>
  );
};

export default WorkspaceScaffold;

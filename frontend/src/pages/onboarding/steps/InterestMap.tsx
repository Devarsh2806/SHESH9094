import React, { useState } from 'react';
import Button from '../../../components/ui/Button';
import { CheckCircle2 } from 'lucide-react';

import type { StepProps } from '../../../types';

const InterestMap: React.FC<StepProps> = ({ onNext, onBack, data }) => {
  const categories = [
    'Polity', 'Economy', 'International Relations', 'Science & Tech',
    'Environment', 'Ethics & Integrity', 'History', 'Culture', 'Security'
  ];

  const [selected, setSelected] = useState<string[]>(data.interests || []);

  const toggle = (cat: string) => {
    setSelected(prev => prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat]);
  };

  return (
    <div className="space-y-6 animate-enter">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-[hsl(var(--text-primary))]">Interest Mapping</h2>
        <p className="text-[hsl(var(--text-muted))] mt-2">Which knowledge nodes should we scan first?</p>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => toggle(cat)}
            className={`p-4 rounded-xl border-2 transition-all flex items-center justify-between ${selected.includes(cat)
              ? 'border-[hsl(var(--clr-primary))] bg-[hsl(var(--clr-primary)/0.05)] text-[hsl(var(--text-primary))]'
              : 'border-white/5 bg-[hsl(var(--bg-elevated))] text-[hsl(var(--text-muted))] hover:border-white/10'
              }`}
          >
            <span className="text-xs font-bold">{cat}</span>
            {selected.includes(cat) && <CheckCircle2 size={14} className="text-[hsl(var(--clr-primary))]" />}
          </button>
        ))}
      </div>
      <div className="flex justify-between mt-8 gap-4">
        <Button variant="ghost" onClick={onBack} className="flex-1">Back</Button>
        <Button onClick={() => onNext({ interests: selected })} disabled={selected.length < 3} className="flex-2">
          {selected.length < 3 ? `Select ${3 - selected.length} more` : 'Calibrate Nodes'}
        </Button>
      </div>
    </div>
  );
};

export default InterestMap;

import React from 'react';
import Button from '../../../components/ui/Button';

import type { StepProps } from '../../../types';

const ThemeSelection: React.FC<StepProps> = ({ onNext, onBack, data }) => {
  const themes = [
    { id: 'diamond', label: 'Diamond AI', colors: 'from-blue-600 to-purple-600', icon: '💎' },
    { id: 'midnight', label: 'Midnight Scholar', colors: 'from-gray-900 to-blue-900', icon: '🌙' },
    { id: 'gold', label: 'Premium Gold', colors: 'from-yellow-600 to-amber-800', icon: '✨' },
    { id: 'emerald', label: 'Academic Calm', colors: 'from-emerald-600 to-teal-800', icon: '🌿' }
  ];

  const handleSelect = (themeId: string) => {
    document.documentElement.setAttribute('data-theme', themeId);
    onNext({ theme: themeId });
  };

  return (
    <div className="space-y-6 animate-enter">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-[hsl(var(--text-primary))]">Personalize Your Matrix</h2>
        <p className="text-[hsl(var(--text-muted))] mt-2">Which aesthetic empowers your research?</p>
      </div>
      <div className="grid grid-cols-2 gap-4">
        {themes.map((theme) => (
          <button
            key={theme.id}
            onClick={() => handleSelect(theme.id)}
            className={`p-6 rounded-2xl border-2 transition-all text-left space-y-3 ${data.theme === theme.id
              ? 'border-[hsl(var(--clr-primary))] bg-[hsl(var(--clr-primary)/0.05)]'
              : 'border-white/5 bg-[hsl(var(--bg-elevated))] hover:border-white/10'
              }`}
          >
            <div className={`w-12 h-12 rounded-xl bg-linear-to-br ${theme.colors} flex items-center justify-center text-xl`}>
              {theme.icon}
            </div>
            <span className="font-bold text-[hsl(var(--text-primary))] block">{theme.label}</span>
          </button>
        ))}
      </div>
      <div className="flex justify-between mt-8">
        <Button variant="ghost" onClick={onBack}>Back</Button>
      </div>
    </div>
  );
};

export default ThemeSelection;

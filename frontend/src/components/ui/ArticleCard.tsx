import React from 'react';
import { Shield, ShieldAlert, ShieldCheck } from 'lucide-react';

interface CredibilityBadgeProps {
  score: number;
  className?: string;
}

export const CredibilityBadge: React.FC<CredibilityBadgeProps> = ({ score, className = "" }) => {
  let color = "text-emerald-400";
  let Icon = ShieldCheck;
  let label = "High Trust";

  if (score < 40) {
    color = "text-red-400";
    Icon = ShieldAlert;
    label = "Low Trust";
  } else if (score < 75) {
    color = "text-yellow-400";
    Icon = Shield;
    label = "Credible";
  }

  return (
    <div className={`flex items-center gap-1.5 px-2 py-1 rounded-lg bg-black/20 border border-white/5 ${className}`}>
      <Icon size={12} className={color} />
      <span className={`text-[10px] font-bold uppercase tracking-wider ${color}`}>{label}</span>
      <span className="text-[10px] font-mono text-white/40 ml-1">{score}%</span>
    </div>
  );
};

interface BiasBarProps {
  score: number; // -100 (Left) to 100 (Right)
  className?: string;
}

export const BiasBar: React.FC<BiasBarProps> = ({ score, className = "" }) => {
  const position = ((score + 100) / 200) * 100;

  return (
    <div className={`space-y-2 ${className}`}>
      <div className="flex justify-between text-[9px] font-bold uppercase tracking-widest text-[hsl(var(--text-muted))]">
        <span>Left</span>
        <span>Neutral</span>
        <span>Right</span>
      </div>
      <div className="relative h-2 w-full rounded-full bg-linear-to-r from-blue-500 via-gray-400 to-red-500 overflow-hidden shadow-inner">
        <div
          className="absolute top-0 bottom-0 w-1 bg-white shadow-[0_0_10px_white] transition-all duration-1000 ease-out"
          style={{ left: `calc(${position}% - 2px)` }}
        />
      </div>
      <div className="flex justify-center">
        <span className="text-[10px] font-medium text-[hsl(var(--text-secondary))]">
          {Math.abs(score)}% {score < 0 ? 'Left' : score > 0 ? 'Right' : 'Neutral'} Projection
        </span>
      </div>
    </div>
  );
};

export default function ArticleCard() {
  return null; // This file primarily exports utility components for now
}

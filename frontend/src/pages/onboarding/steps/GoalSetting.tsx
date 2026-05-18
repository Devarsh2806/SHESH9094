import React, { useState } from 'react';
import Button from '../../../components/ui/Button';
import { Trophy, Newspaper, FlaskConical, Brain, Target, BookmarkCheck, Megaphone, Check } from 'lucide-react';
import type { StepProps } from '../../../types';

const GOALS = [
  { id: 'CLEAR_EXAM', label: 'Clear a Competitive Exam', desc: 'UPSC, SSC, Banking, Defence — structured exam prep path', icon: Trophy, color: '#F59E0B' },
  { id: 'DAILY_INTEL', label: 'Stay Informed Daily', desc: 'Credible, AI-summarized news without noise or bias', icon: Newspaper, color: '#3B82F6' },
  { id: 'RESEARCH', label: 'Deep Research & Analysis', desc: 'Build dossiers, timelines, and knowledge graphs on complex topics', icon: FlaskConical, color: '#8B5CF6' },
  { id: 'CRITICAL_ANALYSIS', label: 'Develop Critical Thinking', desc: 'Multi-source comparison, bias detection, neutral perspective training', icon: Brain, color: '#10B981' },
  { id: 'CAREER_GROWTH', label: 'Accelerate Career Growth', desc: 'Industry intelligence, skill gaps, career roadmaps with AI counselor', icon: Target, color: '#EF4444' },
  { id: 'TEACH_OTHERS', label: 'Teach & Educate Others', desc: 'Classroom kits, assignment tools, and student progress tracking', icon: Megaphone, color: '#EC4899' },
  { id: 'STAY_UPDATED', label: 'Track Specific Topics', desc: 'Custom topic watchlists with notifications and deep-dive digests', icon: BookmarkCheck, color: '#06B6D4' },
];

const GoalSetting: React.FC<StepProps> = ({ onNext, onBack, data }) => {
  const [selected, setSelected] = useState(data.goal || '');

  const selectedGoal = GOALS.find(g => g.id === selected);

  return (
    <div className="space-y-5 animate-enter">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-[hsl(var(--text-primary))]">Primary Goal</h2>
        <p className="text-[hsl(var(--text-muted))] mt-2 text-sm">
          SHESH9094 will optimize your AI briefings, workspace tools, and feed around this objective
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 max-h-[52vh] overflow-y-auto pr-1">
        {GOALS.map((goal) => {
          const Icon = goal.icon;
          const isSelected = selected === goal.id;
          return (
            <button
              key={goal.id}
              onClick={() => setSelected(goal.id)}
              className={`p-4 rounded-2xl border-2 transition-all text-left flex items-center gap-4 ${
                isSelected
                  ? 'border-[hsl(var(--clr-primary))] bg-[hsl(var(--clr-primary)/0.06)] shadow-lg'
                  : 'border-white/5 bg-[hsl(var(--bg-elevated))] hover:border-white/15'
              }`}
            >
              <div
                className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                style={{ background: `${goal.color}20`, border: `1px solid ${goal.color}40` }}
              >
                <Icon size={22} style={{ color: goal.color }} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-[hsl(var(--text-primary))] text-sm">{goal.label}</p>
                <p className="text-xs text-[hsl(var(--text-muted))] mt-0.5 line-clamp-1">{goal.desc}</p>
              </div>
              {isSelected && (
                <div className="w-6 h-6 rounded-full bg-[hsl(var(--clr-primary))] flex items-center justify-center shrink-0">
                  <Check size={14} className="text-white" />
                </div>
              )}
            </button>
          );
        })}
      </div>

      <div className="flex justify-between gap-4 pt-2">
        <Button variant="ghost" onClick={onBack} className="flex-1">Back</Button>
        <Button
          onClick={() => onNext({ goal: selected })}
          disabled={!selected}
          className="flex-2"
        >
          {selectedGoal ? `Set: ${selectedGoal.label.split(' ').slice(0, 3).join(' ')}` : 'Select Your Goal'}
        </Button>
      </div>
    </div>
  );
};

export default GoalSetting;

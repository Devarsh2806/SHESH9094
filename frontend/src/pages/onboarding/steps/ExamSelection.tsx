import React from 'react';
import Button from '../../../components/ui/Button';

import type { StepProps } from '../../../types';

const ExamSelection: React.FC<StepProps> = ({ onNext, onBack, data }) => {
  const exams = [
    { id: 'UPSC', label: 'UPSC Civil Services', icon: '🏛️' },
    { id: 'SSC', label: 'SSC CGL / CHSL', icon: '📝' },
    { id: 'STATE_PSC', label: 'State PSC', icon: '🚩' },
    { id: 'BANKING', label: 'Banking & Finance', icon: '🏦' },
    { id: 'NONE', label: 'General Knowledge', icon: '🌍' }
  ];

  return (
    <div className="space-y-6 animate-enter">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-[hsl(var(--text-primary))]">Target Examination</h2>
        <p className="text-[hsl(var(--text-muted))] mt-2">Aligning the syllabus mapping engine.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {exams.map((exam) => (
          <button
            key={exam.id}
            onClick={() => onNext({ exam: exam.id })}
            className={`p-6 rounded-2xl border-2 transition-all text-left flex items-center gap-4 ${data.exam === exam.id
              ? 'border-[hsl(var(--clr-primary))] bg-[hsl(var(--clr-primary)/0.05)]'
              : 'border-white/5 bg-[hsl(var(--bg-elevated))] hover:border-white/10'
              }`}
          >
            <span className="text-3xl">{exam.icon}</span>
            <span className="font-bold text-[hsl(var(--text-primary))]">{exam.label}</span>
          </button>
        ))}
      </div>
      <div className="flex justify-between mt-8">
        <Button variant="ghost" onClick={onBack}>Back</Button>
      </div>
    </div>
  );
};

export default ExamSelection;

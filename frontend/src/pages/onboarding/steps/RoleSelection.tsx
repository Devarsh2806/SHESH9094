import React, { useState } from 'react';
import Button from '../../../components/ui/Button';
import { GraduationCap, Landmark, Globe, BookOpen, Shield, Microscope, Newspaper, Check } from 'lucide-react';
import type { StepProps } from '../../../types';

const ROLES = [
  {
    id: 'ASPIRANT',
    label: 'Civil Services Aspirant',
    desc: 'UPSC, State PSC, SSC — exam-focused news with syllabus mapping',
    icon: GraduationCap,
    color: '#3B82F6',
    badge: 'Most Popular'
  },
  {
    id: 'STUDENT',
    label: 'Student',
    desc: 'General knowledge, competitive exams, career prep and study tools',
    icon: BookOpen,
    color: '#8B5CF6',
    badge: null
  },
  {
    id: 'EXPERT',
    label: 'Policy Expert / Teacher',
    desc: 'Deep policy analysis, academic research tools, classroom material generator',
    icon: Landmark,
    color: '#10B981',
    badge: null
  },
  {
    id: 'JOURNALIST',
    label: 'Journalist / Media Professional',
    desc: 'Source credibility tools, bias detection, investigative research dossiers',
    icon: Newspaper,
    color: '#F59E0B',
    badge: null
  },
  {
    id: 'RESEARCHER',
    label: 'Researcher / Academic',
    desc: 'Knowledge graph, citation manager, long-form intelligence synthesis',
    icon: Microscope,
    color: '#EC4899',
    badge: null
  },
  {
    id: 'DEFENCE',
    label: 'Defence Aspirant',
    desc: 'NDA, CDS, Agniveer — defence-specific current affairs and science/tech focus',
    icon: Shield,
    color: '#EF4444',
    badge: null
  },
  {
    id: 'CITIZEN',
    label: 'Informed Citizen',
    desc: 'Daily intelligence briefing, credibility checker, bias-free news consumption',
    icon: Globe,
    color: '#06B6D4',
    badge: null
  },
];

const RoleSelection: React.FC<StepProps> = ({ onNext, onBack, data }) => {
  const [selected, setSelected] = useState(data.role || '');

  const selectedRole = ROLES.find(r => r.id === selected);

  return (
    <div className="space-y-5 animate-enter">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-[hsl(var(--text-primary))]">Who are you?</h2>
        <p className="text-[hsl(var(--text-muted))] mt-2 text-sm">
          Your role shapes the entire intelligence matrix — news depth, features unlocked, and AI focus
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 max-h-[52vh] overflow-y-auto pr-1">
        {ROLES.map((role) => {
          const Icon = role.icon;
          const isSelected = selected === role.id;
          return (
            <button
              key={role.id}
              onClick={() => setSelected(role.id)}
              className={`p-4 rounded-2xl border-2 transition-all text-left flex items-center gap-4 relative ${
                isSelected
                  ? 'border-[hsl(var(--clr-primary))] bg-[hsl(var(--clr-primary)/0.06)] shadow-lg'
                  : 'border-white/5 bg-[hsl(var(--bg-elevated))] hover:border-white/15'
              }`}
            >
              <div
                className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                style={{ background: `${role.color}20`, border: `1px solid ${role.color}40` }}
              >
                <Icon size={22} style={{ color: role.color }} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-[hsl(var(--text-primary))] text-sm">{role.label}</span>
                  {role.badge && (
                    <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-[hsl(var(--clr-primary)/0.15)] text-[hsl(var(--clr-primary))] uppercase tracking-wide">
                      {role.badge}
                    </span>
                  )}
                </div>
                <p className="text-xs text-[hsl(var(--text-muted))] mt-0.5 line-clamp-1">{role.desc}</p>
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
        <Button variant="ghost" onClick={onBack} className="flex-1" disabled>Back</Button>
        <Button
          onClick={() => onNext({ role: selected })}
          disabled={!selected}
          className="flex-2"
        >
          {selectedRole ? `Continue as ${selectedRole.label.split(' ')[0]}` : 'Select Your Role'}
        </Button>
      </div>
    </div>
  );
};

export default RoleSelection;

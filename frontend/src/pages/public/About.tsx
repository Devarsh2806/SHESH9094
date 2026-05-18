import { useNavigate } from 'react-router-dom';
import {
  CheckCircle, Award, Sparkles, History, Heart, Code
} from 'lucide-react';

export default function About() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[hsl(var(--bg-base))]">
      {/* Simple Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[hsl(var(--bg-surface)/0.8)] backdrop-blur-xl border-b border-[hsl(var(--border-subtle))]">
        <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
          <button onClick={() => navigate('/')} className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-linear-to-br from-blue-500 to-purple-600 flex items-center justify-center">
              <span className="text-white font-bold text-[10px]">S9</span>
            </div>
            <span className="font-bold text-sm text-[hsl(var(--text-primary))]">SHESH9094</span>
          </button>
          <button onClick={() => navigate('/login')} className="btn-primary py-1.5 px-4 text-xs">Sign In</button>
        </div>
      </nav>

      <div className="pt-24 pb-16 max-w-4xl mx-auto px-6">
        <div className="text-center mb-16">
          <span className="badge badge-primary mb-4">The Vision</span>
          <h1 className="text-4xl md:text-5xl font-bold text-[hsl(var(--text-primary))] mb-6">
            Building the <span className="gradient-text">Unicorn of Knowledge</span>
          </h1>
          <p className="text-lg text-[hsl(var(--text-secondary))] leading-relaxed">
            SHESH9094 was born from a simple observation: <strong className="text-[hsl(var(--text-primary))]">the news is overwhelming, but knowledge is scarce.</strong>
            We built an AI platform that doesn't just deliver news, but transforms it into actionable intelligence for the world's most demanding exams and careers.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-20">
          <div>
            <h2 className="text-2xl font-bold text-[hsl(var(--text-primary))] mb-4 flex items-center gap-2">
              <History size={20} className="text-[hsl(var(--clr-primary))]" /> Our Journey
            </h2>
            <p className="text-sm text-[hsl(var(--text-secondary))] leading-relaxed mb-4">
              Started as a final year college project at GTU, SHESH9094 evolved into a comprehensive intelligence platform powered by state-of-the-art Large Language Models.
            </p>
            <p className="text-sm text-[hsl(var(--text-secondary))] leading-relaxed">
              Our target date for the full version is April 25, 2026. By then, we aim to serve over 130 million students, aspirants, and professionals across the globe.
            </p>
          </div>
          <div className="glass-card p-6">
            <h2 className="text-2xl font-bold text-[hsl(var(--text-primary))] mb-4 flex items-center gap-2">
              <Award size={20} className="text-[hsl(var(--clr-warning))]" /> The Mission
            </h2>
            <ul className="space-y-3">
              {[
                'Democratize high-quality AI intelligence',
                'Zero-bias news for better decision making',
                'Spaced-repetition mastery for every student',
                'Collaborative learning at a global scale',
              ].map(item => (
                <li key={item} className="flex items-start gap-2 text-sm text-[hsl(var(--text-secondary))]">
                  <CheckCircle size={14} className="text-emerald-400 mt-0.5" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="text-center bg-[hsl(var(--bg-elevated))] rounded-3xl p-12 border border-[hsl(var(--border-subtle))] mb-20">
          <Sparkles size={32} className="mx-auto text-[hsl(var(--clr-primary))] mb-6" />
          <h2 className="text-3xl font-bold text-[hsl(var(--text-primary))] mb-4">Join the Revolution</h2>
          <p className="text-[hsl(var(--text-secondary))] mb-8 max-w-xl mx-auto">
            We are looking for early adopters, educators, and developers to help us build the future of education and journalism.
          </p>
          <div className="flex justify-center gap-4">
            <button onClick={() => navigate('/register')} className="btn-primary py-3 px-8">Get Started</button>
            <button className="btn-ghost py-3 px-8 flex items-center gap-2"><Code size={16} /> Open Analytics</button>
          </div>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between gap-6 opacity-60">
          <div className="flex items-center gap-2 text-xs text-[hsl(var(--text-muted))]">
            Built with <Heart size={12} className="text-red-400 fill-red-400" /> by Dev Team
          </div>
          <p className="text-[10px] text-[hsl(var(--text-muted))]">© 2026 SHESH9094 Intelligence Platform. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
}

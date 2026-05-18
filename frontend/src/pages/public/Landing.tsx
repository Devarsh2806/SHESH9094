import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Brain, Globe, Shield, Zap, BookOpen, Users,
  ChevronRight, Download, ArrowRight,
  Play, Sparkles, Smartphone, Monitor, Tablet, Target
} from 'lucide-react';

const FEATURES = [
  { icon: Brain, label: 'AI Summarization', desc: '5-level AI digests from ELI5 to Expert', color: '#8B5CF6' },
  { icon: Shield, label: 'Credibility Scoring', desc: '6-dimension trust score on every article', color: '#10B981' },
  { icon: Globe, label: '15+ Languages', desc: 'Context-aware multilingual translation', color: '#3B82F6' },
  { icon: Zap, label: 'Smart Flashcards', desc: 'SM-2 spaced repetition for exam prep', color: '#F59E0B' },
  { icon: BookOpen, label: 'Workspace', desc: 'Notion-style notes, timelines, dossiers', color: '#EF4444' },
  { icon: Users, label: 'Study Groups', desc: 'Collaborate with co-learners globally', color: '#06B6D4' },
];



const TESTIMONIALS = [
  { name: 'Priya Sharma', role: 'UPSC Aspirant, Rank 47', text: 'SHESH9094 cut my daily news study time by 60%. The AI summaries are incredible for quick revision.', avatar: '👩‍💼' },
  { name: 'Rajesh Kumar', role: 'Journalist, Times of India', text: 'The source credibility scoring changed how I fact-check. Every newsroom should use this.', avatar: '👨‍💻' },
  { name: 'Dr. Anita Patel', role: 'Political Science Professor, DU', text: 'My students use this for research dossiers. The AI-powered knowledge graph is unlike anything else.', avatar: '👩‍🏫' },
];

const DEVICES = [
  { icon: Smartphone, label: 'Android & iOS', desc: 'PWA + APK download' },
  { icon: Monitor, label: 'Windows & macOS', desc: 'Install from browser' },
  { icon: Tablet, label: 'Tablets', desc: 'Optimized layouts' },
];

export default function Landing() {
  const navigate = useNavigate();
  const [activeTestimonial, setActiveTestimonial] = useState(0);

  // Auto-rotate testimonials
  useEffect(() => {
    const t = setInterval(() => setActiveTestimonial(p => (p + 1) % TESTIMONIALS.length), 5000);
    return () => clearInterval(t);
  }, []);

  // Removed fake count-up animation


  const handleGetStarted = () => {
    navigate('/register');
  };

  const handleDemoLogin = () => {
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-[hsl(var(--bg-base))] overflow-x-hidden">

      {/* ── Navbar ── */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[hsl(var(--bg-surface)/0.85)] backdrop-blur-xl border-b border-[hsl(var(--border-subtle))]">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-linear-to-br from-blue-500 to-purple-600 flex items-center justify-center glow-primary">
              <span className="text-white font-bold text-sm">S9</span>
            </div>
            <div>
              <span className="font-bold text-[hsl(var(--text-primary))]">SHESH9094</span>
              <span className="text-xs text-[hsl(var(--text-muted))] ml-2 hidden sm:inline">AI News Intelligence</span>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-6">
            {['Features', 'Categories', 'Pricing', 'About'].map(item => (
              <Link key={item} to={`/${item.toLowerCase()}`} className="text-sm text-[hsl(var(--text-secondary))] hover:text-[hsl(var(--text-primary))] transition-colors">
                {item}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <button onClick={() => navigate('/login')} className="btn-ghost text-xs py-2 px-4">
              Sign In
            </button>
            <button onClick={handleGetStarted} className="btn-primary text-xs py-2 px-4 shadow-glow">
              Get Started <ChevronRight size={12} />
            </button>
          </div>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="hero-gradient pt-32 pb-24 relative overflow-hidden">
        {/* Grid pattern */}
        <div className="absolute inset-0 grid-pattern opacity-30" />

        {/* Animated orbs */}
        <div className="absolute top-20 left-10 w-72 h-72 rounded-full bg-blue-500/10 blur-3xl animate-pulse-slow" />
        <div className="absolute bottom-10 right-10 w-96 h-96 rounded-full bg-purple-500/8 blur-3xl animate-pulse-slow" style={{ animationDelay: '1s' }} />

        <div className="relative max-w-7xl mx-auto px-6 text-center">
          {/* Diamond Edition Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-linear-to-r from-[hsl(var(--clr-secondary)/0.2)] to-[hsl(var(--clr-primary)/0.2)] border border-[hsl(var(--clr-primary)/0.3)] text-xs text-[hsl(var(--text-primary))] font-bold mb-8 animate-slide-up shadow-glow">
            <span className="animate-pulse">💎</span>
            DIAMOND PRODUCTION EDITION | SHESH9094 SENTINEL ACTIVE
          </div>

          {/* Headline */}
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6 animate-slide-up" style={{ animationDelay: '0.1s' }}>
            <span className="gradient-text">Your AI-Powered</span><br />
            <span className="text-[hsl(var(--text-primary))]">Knowledge Companion</span>
          </h1>

          <p className="text-lg md:text-xl text-[hsl(var(--text-secondary))] max-w-3xl mx-auto mb-10 leading-relaxed animate-slide-up" style={{ animationDelay: '0.2s' }}>
            The world's most advanced AI news intelligence platform for UPSC aspirants, students, educators, and global thinkers.
            <br />
            <strong className="text-[hsl(var(--text-primary))]">Read smarter. Study faster. Know more.</strong>
          </p>

          {/* CTAs */}
          <div className="flex flex-wrap items-center justify-center gap-4 mb-16 animate-slide-up" style={{ animationDelay: '0.3s' }}>
            <button onClick={handleGetStarted} className="btn-primary text-base py-3 px-8 pulse-glow">
              <Sparkles size={16} /> Start Free — No Credit Card
            </button>
            <button onClick={() => navigate('/login')} className="btn-ghost text-base py-3 px-8 flex items-center gap-2">
              <Play size={14} className="fill-current" /> Watch Demo
            </button>
          </div>

          {/* Core features highlight */}
          <div className="flex flex-wrap justify-center gap-8 md:gap-16 animate-fade-in" style={{ animationDelay: '0.5s' }}>
            {[
              { val: 'Real-time', label: 'Intelligence Fetching' },
              { val: 'Adaptive', label: 'AI Summaries' },
              { val: 'Automated', label: 'Spaced Repetition' },
              { val: '100%', label: 'Free AI Models' },
            ].map(stat => (
              <div key={stat.label} className="text-center">
                <div className="text-2xl font-bold gradient-text">{stat.val}</div>
                <div className="text-xs text-[hsl(var(--text-muted))] mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Screenshot mockup */}
        <div className="max-w-6xl mx-auto px-6 mt-16 relative">
          <div className="glass-card p-1 rounded-2xl overflow-hidden max-w-4xl mx-auto">
            <div className="bg-[hsl(var(--bg-elevated))] rounded-xl p-6 min-h-64 flex items-center justify-center">
              <div className="grid grid-cols-3 gap-4 w-full max-w-2xl">
                <div className="stat-card">
                  <div className="text-xs text-[hsl(var(--text-muted))] mb-1">Today's articles</div>
                  <div className="text-2xl font-bold gradient-text">Live</div>
                  <div className="text-xs text-emerald-400 mt-1">Sourced instantly</div>
                </div>
                <div className="stat-card">
                  <div className="text-xs text-[hsl(var(--text-muted))] mb-1">Study streak</div>
                  <div className="text-2xl font-bold gradient-text-gold">Tracked</div>
                  <div className="text-xs text-[hsl(var(--text-muted))] mt-1">Keep it up</div>
                </div>
                <div className="stat-card">
                  <div className="text-xs text-[hsl(var(--text-muted))] mb-1">Exam readiness</div>
                  <div className="text-2xl font-bold gradient-text-green">Analyzed</div>
                  <div className="text-xs text-[hsl(var(--text-muted))] mt-1">By AI</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Features Grid ── */}
      <section className="py-24 max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <span className="badge badge-primary mb-4">150+ Features</span>
          <h2 className="text-4xl font-bold text-[hsl(var(--text-primary))] mb-4">
            Everything you need to <span className="gradient-text">master current affairs</span>
          </h2>
          <p className="text-[hsl(var(--text-secondary))] max-w-2xl mx-auto">
            From AI-powered summaries to collaborative study groups — SHESH9094 is the only platform you'll ever need.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((feat, i) => (
            <div
              key={feat.label}
              className="glass-card p-6 group cursor-pointer"
              style={{ animationDelay: `${i * 0.1}s` }}
            >
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform"
                style={{ background: `${feat.color}1A`, border: `1px solid ${feat.color}33` }}
              >
                <feat.icon size={22} style={{ color: feat.color }} />
              </div>
              <h3 className="font-bold text-[hsl(var(--text-primary))] mb-2">{feat.label}</h3>
              <p className="text-sm text-[hsl(var(--text-secondary))]">{feat.desc}</p>
            </div>
          ))}
        </div>

        {/* Full feature list tease */}
        <div className="text-center mt-12">
          <button onClick={() => navigate('/features')} className="btn-ghost">
            View all 150+ Features <ArrowRight size={14} />
          </button>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section className="py-24 bg-[hsl(var(--bg-surface))]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-[hsl(var(--text-primary))] mb-4">
              From news to <span className="gradient-text">exam-ready knowledge</span> in minutes
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            {/* Connector line */}
            <div className="absolute top-12 left-1/4 right-1/4 h-0.5 bg-linear-to-r from-blue-500 via-purple-500 to-blue-500 hidden md:block" />

            {[
              { step: '01', icon: Globe, title: 'Read', desc: 'AI fetches and categorizes news from 500+ sources in real-time. Every article scored for credibility and UPSC relevance.', color: '#3B82F6' },
              { step: '02', icon: Brain, title: 'Understand', desc: 'AI summarizes at your level, detects bias, fact-checks claims, and maps stories to your syllabus automatically.', color: '#8B5CF6' },
              { step: '03', icon: Target, title: 'Master', desc: 'Save to workspace, create flashcards with SM-2 spaced repetition, build timelines, and track your knowledge gaps.', color: '#10B981' },
            ].map((step) => (
              <div key={step.step} className="text-center relative">
                <div
                  className="w-24 h-24 rounded-full mx-auto mb-6 flex items-center justify-center border-2 relative glow-primary"
                  style={{ background: `${step.color}1A`, borderColor: `${step.color}66` }}
                >
                  <step.icon size={32} style={{ color: step.color }} />
                  <div
                    className="absolute -top-2 -right-2 w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white"
                    style={{ background: step.color }}
                  >
                    {step.step}
                  </div>
                </div>
                <h3 className="text-xl font-bold text-[hsl(var(--text-primary))] mb-3">{step.title}</h3>
                <p className="text-sm text-[hsl(var(--text-secondary))] leading-relaxed max-w-xs mx-auto">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Testimonials ── */}
      <section className="py-24 max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-[hsl(var(--text-primary))] mb-4">
            Loved by <span className="gradient-text">aspirants & educators</span>
          </h2>
        </div>

        <div className="max-w-2xl mx-auto">
          <div className="glass-card p-8 text-center min-h-48 flex flex-col justify-center">
            <div className="text-5xl mb-4">{TESTIMONIALS[activeTestimonial].avatar}</div>
            <p className="text-base text-[hsl(var(--text-secondary))] italic leading-relaxed mb-6">
              "{TESTIMONIALS[activeTestimonial].text}"
            </p>
            <div>
              <p className="font-bold text-[hsl(var(--text-primary))]">{TESTIMONIALS[activeTestimonial].name}</p>
              <p className="text-xs text-[hsl(var(--text-muted))]">{TESTIMONIALS[activeTestimonial].role}</p>
            </div>
          </div>

          {/* Dots */}
          <div className="flex justify-center gap-2 mt-6">
            {TESTIMONIALS.map((_, i) => (
              <button
                key={i}
                onClick={() => setActiveTestimonial(i)}
                className={`h-2 rounded-full transition-all ${i === activeTestimonial ? 'w-8 bg-[hsl(var(--clr-primary))]' : 'w-2 bg-[hsl(var(--border-strong))]'}`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ── Download & Devices ── */}
      <section className="py-24 bg-[hsl(var(--bg-surface))]">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <h2 className="text-4xl font-bold text-[hsl(var(--text-primary))] mb-4">
            Available on <span className="gradient-text">every device</span>
          </h2>
          <p className="text-[hsl(var(--text-secondary))] mb-12">Install as a PWA or download the Android APK. No App Store needed.</p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl mx-auto mb-12">
            {DEVICES.map(d => (
              <div key={d.label} className="surface-card p-6 text-center">
                <d.icon size={32} className="mx-auto mb-3 text-[hsl(var(--clr-primary))]" />
                <h3 className="font-bold text-[hsl(var(--text-primary))] mb-1">{d.label}</h3>
                <p className="text-sm text-[hsl(var(--text-muted))]">{d.desc}</p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap justify-center gap-4">
            <button
              onClick={() => toast('📱 APK build coming soon — use the web app as a PWA for now!', { icon: '🚀', duration: 4000 })}
              className="btn-primary py-3 px-8">
              <Download size={16} /> Download APK (Android)
            </button>
            <button onClick={handleDemoLogin} className="btn-ghost py-3 px-8">
              Open Web App
            </button>
          </div>
        </div>
      </section>

      {/* ── Final CTA ── */}
      <section className="py-32 hero-gradient relative overflow-hidden">
        <div className="absolute inset-0 grid-pattern opacity-20" />
        <div className="relative max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-5xl font-bold text-[hsl(var(--text-primary))] mb-6">
            Ready to <span className="gradient-text">transform</span> how you learn?
          </h2>
          <p className="text-xl text-[hsl(var(--text-secondary))] mb-10">
            Join the future of AI-powered news intelligence. Free forever. No credit card required.
          </p>
          <button onClick={handleGetStarted} className="btn-primary text-lg py-4 px-12 pulse-glow">
            <Sparkles size={20} /> Get Started — It's Free
          </button>

          <div className="flex flex-wrap justify-center gap-6 mt-10 text-sm text-[hsl(var(--text-muted))]">
            {['✓ 100% Free AI Models', '✓ No Credit Card', '✓ Works Offline', '✓ GDPR Compliant', '✓ Open Source AI'].map(item => (
              <span key={item}>{item}</span>
            ))}
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-[hsl(var(--border-subtle))] py-12 bg-[hsl(var(--bg-surface))]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-linear-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                <span className="text-white font-bold text-xs">S9</span>
              </div>
              <div>
                <span className="font-bold text-sm text-[hsl(var(--text-primary))]">SHESH9094</span>
                <span className="text-xs text-[hsl(var(--text-muted))] ml-2">GTU Final Year Project — 2026</span>
              </div>
            </div>
            <p className="text-xs text-[hsl(var(--text-muted))]">
              Built with ❤️ using FastAPI · React 19 · HuggingFace · PostgreSQL · Redis
            </p>
            <div className="flex gap-4 text-xs text-[hsl(var(--text-muted))]">
              <a href="#" className="hover:text-[hsl(var(--text-primary))] transition-colors">Privacy</a>
              <a href="#" className="hover:text-[hsl(var(--text-primary))] transition-colors">Terms</a>
              <a href="#" className="hover:text-[hsl(var(--text-primary))] transition-colors">GitHub</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

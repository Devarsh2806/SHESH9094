import { useState } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import AppLayout from '../../components/layout/AppLayout';
import { Check, Shield, Zap, Target, Brain, Crown, Building2, UserCircle, Globe } from 'lucide-react';
import DiamondCheckout from '../../components/ui/DiamondCheckout';
import toast from 'react-hot-toast';

export default function Pricing() {
  const { user } = useSelector((s: RootState) => s.auth);
  const [showCheckout, setShowCheckout] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<{ id: string, price: string } | null>(null);
  void selectedPlan; // Use void to mark as intentionally read

  const PLANS = [
    {
      id: 'aspirant',
      name: 'Aspirant',
      price: 'Free',
      period: 'Forever',
      icon: <UserCircle size={20} />,
      description: 'The standard intelligence feed for constitutional curiosity.',
      features: [
        'Global News Intelligence Feed',
        'Standard AI Summaries',
        '3 Bookmarks / Article',
        'Basic Social Debate (Read Only)',
      ],
      cta: 'Current Plan',
      isCurrent: !user?.is_premium,
      bestValue: false
    },
    {
      id: 'scholar',
      name: 'Scholar Pro',
      price: '₹599',
      period: 'per month',
      icon: <Target size={20} className="text-blue-400" />,
      description: 'Enhanced analysis for serious research and exam preparation.',
      features: [
        'Everything in Aspirant',
        'Full Expert Summaries',
        'Hindi Intelligence Translations',
        'Advanced Flashcard Deck Gen',
        'Unlimited Bookmarking',
      ],
      cta: 'Upgrade to Pro',
      isCurrent: false,
      bestValue: false
    },
    {
      id: 'diamond',
      name: 'Diamond Elite',
      price: '₹1,499',
      period: 'One-time Payment',
      icon: <Crown size={20} className="text-yellow-400" />,
      description: 'The elite cognitive tier for scholars and top-tier experts.',
      features: [
        'Everything in Scholar Pro',
        'Authoring Social Debate markers',
        'Advanced AI counselor sessions',
        'Zero-Latency Node Discovery',
        'Priority Scraper Processing',
        'Lifetime Knowledge Access'
      ],
      cta: user?.is_premium ? 'Diamond Member' : 'Get Elite Access',
      isCurrent: !!user?.is_premium,
      bestValue: true
    },
    {
      id: 'institutional',
      name: 'Institutional',
      price: 'Custom',
      period: 'per year',
      icon: <Building2 size={20} className="text-purple-400" />,
      description: 'For coaching institutes and academic organizations.',
      features: [
        'Multi-User License (50+ seats)',
        'Admin Command Dashboard',
        'Custom Knowledge Hubs',
        'API Access for internal tools',
        'Dedicated 24/7 Intel Support',
      ],
      cta: 'Contact Sales',
      isCurrent: false,
      bestValue: false
    }
  ];

  const handleSelect = (plan: { id: string, price: string }) => {
    if (plan.id === 'institutional') {
      window.open('mailto:sales@shesh9094.ai', '_blank');
      return;
    }
    setSelectedPlan(plan);
    setShowCheckout(true);
  };

  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto py-12 px-4">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[hsl(var(--clr-primary)/0.1)] border border-[hsl(var(--clr-primary)/0.2)] mb-4">
            <Crown size={14} className="text-[hsl(var(--clr-primary))]" />
            <span className="text-[10px] font-bold uppercase tracking-wider text-[hsl(var(--clr-primary))]">Membership Tiers</span>
          </div>
          <h1 className="text-4xl font-bold text-[hsl(var(--text-primary))] mb-4">Invest in your Intellectual Capital</h1>
          <p className="text-[hsl(var(--text-muted))] max-w-xl mx-auto text-sm">
            Unlock the full potential of the SHESH9094 neural engine and secure a massive advantage in your UPSC preparations.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {PLANS.map((plan) => (
            <div
              key={plan.id}
              className={`pricing-card relative flex flex-col p-6 rounded-3xl border transition-all duration-500 ${plan.bestValue ? 'bg-[hsl(var(--bg-elevated))] border-[hsl(var(--clr-primary)/0.4)] shadow-2xl scale-105 z-10' : 'bg-[hsl(var(--bg-surface))] border-[hsl(var(--border-subtle))]'}`}
            >
              {plan.bestValue && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-linear-to-r from-blue-600 to-indigo-600 text-white text-[10px] font-bold uppercase tracking-widest shadow-lg">
                  Diamond Tier
                </div>
              )}

              <div className="mb-6">
                <div className="w-10 h-10 rounded-xl bg-[hsl(var(--bg-elevated))] flex items-center justify-center mb-4 border border-[hsl(var(--border-subtle))]">
                  {plan.icon}
                </div>
                <h3 className="text-lg font-bold text-[hsl(var(--text-primary))] mb-2">{plan.name}</h3>
                <div className="flex items-baseline gap-1 mb-4">
                  <span className="text-3xl font-black text-[hsl(var(--text-primary))]">{plan.price}</span>
                  <span className="text-[10px] text-[hsl(var(--text-muted))] uppercase tracking-tighter">/ {plan.period}</span>
                </div>
                <p className="text-[10px] text-[hsl(var(--text-muted))] leading-relaxed">{plan.description}</p>
              </div>

              <div className="space-y-3 mb-8 flex-1">
                {plan.features.map((feature) => (
                  <div key={feature} className="flex items-start gap-2">
                    <Check size={12} className="text-emerald-500 mt-1 shrink-0" />
                    <span className="text-xs text-[hsl(var(--text-secondary))]">{feature}</span>
                  </div>
                ))}
              </div>

              <button
                disabled={plan.isCurrent}
                onClick={() => handleSelect(plan)}
                className={`w-full py-3 rounded-xl text-xs font-bold transition-all ${plan.isCurrent ? 'bg-[hsl(var(--bg-overlay))] text-[hsl(var(--text-muted))] cursor-default' : plan.bestValue ? 'btn-primary' : 'bg-[hsl(var(--bg-elevated))] text-[hsl(var(--text-primary))] border border-[hsl(var(--border-subtle))] hover:border-[hsl(var(--clr-primary)/0.5)]'}`}
              >
                {plan.cta}
              </button>
            </div>
          ))}
        </div>

        {/* Benefits Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { icon: <Zap className="text-yellow-400" />, title: 'Real-time Intelligence', desc: 'Zero latency access to global events.' },
            { icon: <Shield className="text-emerald-400" />, title: 'Bias Neutralization', desc: 'AI engines that strip away rhetoric.' },
            { icon: <Brain className="text-blue-400" />, title: 'UPSC Alignment', desc: 'Content mapped directly to GS Papers.' },
            { icon: <Globe className="text-purple-400" />, title: '195 Countries', desc: 'Sourced from the global news matrix.' },
          ].map((item, i) => (
            <div key={i} className="glass-card p-5 flex flex-col gap-3">
              <div className="w-10 h-10 rounded-xl bg-[hsl(var(--bg-elevated))] flex items-center justify-center">
                {item.icon}
              </div>
              <div>
                <h4 className="font-bold text-xs text-[hsl(var(--text-primary))] mb-1">{item.title}</h4>
                <p className="text-[10px] text-[hsl(var(--text-muted))] leading-relaxed">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {showCheckout && (
        <DiamondCheckout
          onClose={() => setShowCheckout(false)}
          onSuccess={() => {
            setShowCheckout(false);
            toast.success("Identity elevated to Diamond Clearance.");
            // In a real app, we'd trigger a user profile refetch here
          }}
        />
      )}
    </AppLayout>
  );
}

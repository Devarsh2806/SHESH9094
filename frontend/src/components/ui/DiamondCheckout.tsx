import { useState } from 'react';
import { Crown, Check, ShieldCheck, Zap, ArrowRight, X } from 'lucide-react';
import Button from './Button';
import { api } from '../../api/client';

interface DiamondCheckoutProps {
  onClose?: () => void;
  onSuccess?: () => void;
}

export default function DiamondCheckout({ onClose, onSuccess }: DiamondCheckoutProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handlePayment = async () => {
    setIsLoading(true);
    try {
      await api.payments.subscribe('diamond', 'annual');
      onSuccess?.();
    } catch (err) {
      console.error("[PAYMENT_ERROR]", err);
    } finally {
      setIsLoading(false);
    }
  };

  const features = [
    "Expert Level Deep-Summaries",
    "Social Debate Perspective Access",
    "Unlimited AI Research Assistant Chat",
    "Real-time Credibility & Bias Mapping",
    "Multi-device Neural Sync",
    "UPSC CSAT Practice Node Access"
  ];

  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-lg glass-card p-8 border border-blue-500/20 shadow-[0_0_50px_rgba(59,130,246,0.2)]">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-white/5 text-[hsl(var(--text-muted))] hover:text-white transition-colors"
        >
          <X size={20} />
        </button>

        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-linear-to-br from-blue-600 to-indigo-700 flex items-center justify-center mx-auto mb-4 shadow-[0_0_30px_rgba(37,99,235,0.4)]">
            <Crown size={32} className="text-white" />
          </div>
          <h2 className="text-2xl font-black text-[hsl(var(--text-primary))]">Diamond Intelligence</h2>
          <p className="text-[hsl(var(--text-muted))] text-sm mt-2">Elevate your cognitive advantage to the Sovereign Tier.</p>
        </div>

        <div className="space-y-4 mb-8">
          {features.map((feature, i) => (
            <div key={i} className="flex items-center gap-3 animate-slide-up" style={{ animationDelay: `${i * 100}ms` }}>
              <div className="w-5 h-5 rounded-full bg-blue-500/20 flex items-center justify-center shrink-0">
                <Check size={12} className="text-blue-400" />
              </div>
              <span className="text-sm text-[hsl(var(--text-secondary))]">{feature}</span>
            </div>
          ))}
        </div>

        <div className="p-6 rounded-2xl bg-blue-500/5 border border-blue-500/10 mb-8 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-blue-400">Annual Clearance</p>
            <p className="text-3xl font-black text-white mt-1">₹4,999<span className="text-sm font-normal text-[hsl(var(--text-muted))]">/year</span></p>
          </div>
          <div className="text-right">
            <span className="badge badge-success px-2 py-0.5 text-[9px]">Save 40%</span>
            <p className="text-[10px] text-[hsl(var(--text-muted))] mt-1">Billed annually</p>
          </div>
        </div>

        <div className="space-y-4">
          <Button
            className="w-full py-4 text-md shadow-xl"
            isLoading={isLoading}
            onClick={handlePayment}
          >
            Activate Diamond Node <ArrowRight size={18} className="ml-2" />
          </Button>

          <div className="flex items-center justify-center gap-6 text-[10px] text-[hsl(var(--text-muted))] opacity-60">
            <div className="flex items-center gap-1.5 font-bold uppercase tracking-wider">
              <ShieldCheck size={12} /> Secure PCI-DSS
            </div>
            <div className="flex items-center gap-1.5 font-bold uppercase tracking-wider">
              <Zap size={12} /> Instant Activation
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

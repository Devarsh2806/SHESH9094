import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { login } from '../../store/authSlice';
import { X, Lock, ShieldCheck, CreditCard, Loader2, CheckCircle2 } from 'lucide-react';
import apiClient from '../../api/client';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  amount: string;
}

export default function DiamondCheckout({ isOpen, onClose, amount }: CheckoutModalProps) {
  const dispatch = useDispatch();
  const [step, setStep] = useState<'details' | 'processing' | 'success'>('details');
  const [form] = useState({ card: '4242 4242 4242 4242', expiry: '12/28', cvc: '123' });

  const handlePayment = async () => {
    setStep('processing');

    try {
      // 1. Initiate Diamond Checkout session on Backend
      const { data: session } = await apiClient.post('/payments/checkout');

      // 2. Mock network latency for "Secure Transaction"
      await new Promise(r => setTimeout(r, 2000));

      // 3. Verify Payment and Upgrade Profile
      const { data: result } = await apiClient.post(`/payments/verify?session_id=${session.session_id}`);

      if (result.status === 'success') {
        setStep('success');

        // 4. Update Redux State with new Diamond permissions
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        const updatedUser = { ...user, is_premium: true };
        dispatch(login(updatedUser)); // authSlice handles localStorage sync
      }
    } catch {
      alert("Payment engine failed. Please try again.");
      setStep('details');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      <div className="relative w-full max-w-md bg-[hsl(var(--bg-surface))] border border-[hsl(var(--border-subtle))] rounded-3xl shadow-2xl overflow-hidden animate-scale-in">

        {/* Header */}
        <div className="p-6 border-b border-[hsl(var(--border-subtle))] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[hsl(var(--clr-primary)/0.1)] flex items-center justify-center">
              <Lock size={16} className="text-[hsl(var(--clr-primary))]" />
            </div>
            <div>
              <h3 className="font-bold text-[hsl(var(--text-primary))]">Secure Checkout</h3>
              <p className="text-[10px] text-[hsl(var(--text-muted))] flex items-center gap-1">
                <ShieldCheck size={10} className="text-emerald-500" /> AES-256 Encrypted Protocol
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-[hsl(var(--bg-elevated))] transition-colors">
            <X size={18} className="text-[hsl(var(--text-muted))]" />
          </button>
        </div>

        <div className="p-8">
          {step === 'details' && (
            <div className="animate-fade-in">
              <div className="mb-8 p-4 rounded-2xl bg-[hsl(var(--bg-elevated))] border border-[hsl(var(--border-subtle))]">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs text-[hsl(var(--text-muted))] uppercase font-bold tracking-widest">To Pay</span>
                  <span className="badge badge-primary text-[10px]">DIAMOND UPGRADE</span>
                </div>
                <div className="text-2xl font-black text-[hsl(var(--text-primary))]">{amount}</div>
              </div>

              <div className="space-y-4 mb-8">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-[hsl(var(--text-muted))] mb-2 ml-1">Card Network (Mock Mode)</label>
                  <div className="relative">
                    <CreditCard className="absolute left-4 top-1/2 -translate-y-1/2 text-[hsl(var(--text-muted))]" size={16} />
                    <input
                      type="text"
                      value={form.card}
                      readOnly
                      className="w-full bg-[hsl(var(--bg-elevated))] border border-[hsl(var(--border-subtle))] rounded-xl py-3 pl-12 pr-4 text-sm text-[hsl(var(--text-primary))] outline-none focus:border-[hsl(var(--clr-primary)/0.5)] transition-all"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-widest text-[hsl(var(--text-muted))] mb-2 ml-1">Expiry</label>
                    <input type="text" value={form.expiry} readOnly className="w-full bg-[hsl(var(--bg-elevated))] border border-[hsl(var(--border-subtle))] rounded-xl py-3 px-4 text-sm outline-none" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-widest text-[hsl(var(--text-muted))] mb-2 ml-1">CVC</label>
                    <input type="text" value={form.cvc} readOnly className="w-full bg-[hsl(var(--bg-elevated))] border border-[hsl(var(--border-subtle))] rounded-xl py-3 px-4 text-sm outline-none" />
                  </div>
                </div>
              </div>

              <button
                onClick={handlePayment}
                className="btn-primary w-full py-4 text-sm font-bold shadow-[0_8px_30px_rgb(59,130,246,0.3)]"
              >
                Complete Payment
              </button>
            </div>
          )}

          {step === 'processing' && (
            <div className="py-12 text-center animate-fade-in">
              <div className="relative w-20 h-20 mx-auto mb-6">
                <Loader2 className="w-full h-full text-[hsl(var(--clr-primary))] animate-spin" strokeWidth={2.5} />
                <div className="absolute inset-0 flex items-center justify-center">
                  <ShieldCheck size={24} className="text-[hsl(var(--clr-primary))] opacity-50" />
                </div>
              </div>
              <h4 className="text-xl font-bold text-[hsl(var(--text-primary))] mb-2">Verifying Node...</h4>
              <p className="text-xs text-[hsl(var(--text-muted))]">Confirming transaction with banking gateway.</p>
            </div>
          )}

          {step === 'success' && (
            <div className="py-8 text-center animate-scale-in">
              <div className="w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 className="text-emerald-500" size={40} />
              </div>
              <h4 className="text-2xl font-black text-[hsl(var(--text-primary))] mb-2">Upgrade Successful!</h4>
              <p className="text-sm text-[hsl(var(--text-muted))] mb-8">Your intelligence tier has been elevated to Diamond.</p>
              <button
                onClick={onClose}
                className="w-full py-3 rounded-xl bg-[hsl(var(--bg-elevated))] border border-[hsl(var(--border-subtle))] text-[hsl(var(--text-primary))] font-bold hover:bg-[hsl(var(--bg-overlay))] transition-colors"
              >
                Return to Intelligence Workspace
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-[hsl(var(--bg-elevated))] border-t border-[hsl(var(--border-subtle))] flex items-center justify-center gap-6">
          <img src="https://upload.wikimedia.org/wikipedia/commons/b/ba/Stripe_Logo%2C_revised_2016.svg" className="h-4 opacity-40 grayscale" alt="Stripe" />
          <img src="https://upload.wikimedia.org/wikipedia/commons/5/5e/Visa_Inc._logo.svg" className="h-4 opacity-40 grayscale" alt="Visa" />
          <img src="https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg" className="h-6 opacity-40 grayscale" alt="Mastercard" />
        </div>
      </div>
    </div>
  );
}

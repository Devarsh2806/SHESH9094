import React from 'react';
import { motion } from 'framer-motion';
import { ShieldAlert, Crown, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { scaleIn } from '../../animations/transitionPresets';

interface DiamondGuardProps {
  children: React.ReactNode;
  userRole?: string;
}

/**
 * DIAMOND GUARD SENTINEL
 * Ensures only researchers with valid professional nodes can access 
 * high-depth academic and geopolitical intelligence.
 */
export const DiamondGuard: React.FC<DiamondGuardProps> = ({ children, userRole }) => {
  const navigate = useNavigate();
  const isAuthorized = ['ASPIRANT', 'EXPERT', 'SCHOLAR', 'ADMIN'].includes(userRole || '');

  if (!isAuthorized) {
    return (
      <motion.div
        variants={scaleIn}
        initial="initial"
        animate="animate"
        className="relative overflow-hidden rounded-[2.5rem] bg-[hsl(var(--bg-elevated))] border border-[hsl(var(--clr-primary)/0.2)] p-12 text-center shadow-2xl"
      >
        <div className="absolute top-0 left-0 w-full h-1 bg-linear-to-r from-transparent via-[hsl(var(--clr-primary))] to-transparent animate-pulse" />

        <div className="w-20 h-20 rounded-3xl bg-[hsl(var(--clr-primary)/0.1)] flex items-center justify-center mx-auto mb-8 border border-[hsl(var(--clr-primary)/0.2)]">
          <ShieldAlert className="text-[hsl(var(--clr-primary))]" size={40} />
        </div>

        <h2 className="text-3xl font-black text-[hsl(var(--text-primary))] mb-4 uppercase tracking-tighter">
          High-Depth Node Restricted
        </h2>

        <p className="text-[hsl(var(--text-muted))] mb-10 max-w-md mx-auto leading-relaxed">
          The intelligence node you are attempting to access requires a <span className="text-white font-bold">Diamond Tier</span> clearance.
          Standard nodes are limited to surface-level news aggregation.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={() => navigate('/pricing')}
            className="px-8 py-4 bg-[hsl(var(--clr-primary))] text-white font-black tracking-widest text-sm rounded-2xl flex items-center gap-2 hover:shadow-[0_0_30px_rgba(59,130,246,0.4)] transition-all"
          >
            <Crown size={18} />
            ACTIVATE DIAMOND ACCESS
          </button>

          <button
            onClick={() => navigate('/dashboard')}
            className="px-8 py-4 bg-[hsl(var(--bg-overlay))] text-[hsl(var(--text-secondary))] font-black tracking-widest text-sm rounded-2xl border border-[hsl(var(--border-subtle))] flex items-center gap-2 hover:bg-[hsl(var(--bg-elevated))] transition-all"
          >
            BACK TO SURFACE
            <ArrowRight size={18} />
          </button>
        </div>

        <div className="mt-8 pt-8 border-t border-[hsl(var(--border-subtle))]">
          <p className="text-[10px] text-[hsl(var(--text-muted))] uppercase tracking-[0.3em] font-bold">
            Sovereign Intelligence Protocols Active
          </p>
        </div>
      </motion.div>
    );
  }

  return <>{children}</>;
};

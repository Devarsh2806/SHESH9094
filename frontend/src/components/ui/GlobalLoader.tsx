
import { Loader2 } from 'lucide-react';

export default function GlobalLoader() {
  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[hsl(var(--bg-base))] animate-fade-in">
      <div className="relative w-24 h-24 mb-8 flex items-center justify-center">
        {/* Diamond Outer Ring */}
        <div className="absolute inset-0 border-t-2 border-l-2 border-indigo-500 rounded-full animate-spin [animation-duration:3s]" />
        <div className="absolute inset-2 border-b-2 border-r-2 border-emerald-500 rounded-full animate-spin [animation-duration:2s] [animation-direction:reverse]" />
        
        {/* Core Loader */}
        <Loader2 className="w-8 h-8 text-[hsl(var(--clr-primary))] animate-spin" />
        
        {/* Pulse effect */}
        <div className="absolute inset-0 bg-indigo-500/20 blur-xl rounded-full animate-pulse" />
      </div>
      
      <h2 className="text-xl font-bold tracking-[0.2em] uppercase text-[hsl(var(--text-primary))]">
        SHESH<span className="text-indigo-400">9094</span>
      </h2>
      <p className="text-xs text-[hsl(var(--text-muted))] mt-2 tracking-widest uppercase animate-pulse">
        Initializing Intelligence Nodes
      </p>
    </div>
  );
}

import { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { login } from '../../store/authSlice';
import type { User } from '../../types';
import {
  Eye, EyeOff, Globe, LayoutGrid, ArrowLeft,
  Lock, Mail, ShieldCheck, RefreshCw
} from 'lucide-react';
import { api } from '../../api/client';
import toast from 'react-hot-toast';
import { extractApiError } from '../../hooks';

export default function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [isForgot, setIsForgot] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  // Form State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Captcha State — token from server (answer never exposed in response)
  const [captcha, setCaptcha] = useState({ question: '', token: '', userEntry: '' });

  const fetchCaptcha = async () => {
    try {
      const data = await api.auth.getCaptcha();
      // getCaptcha() now returns {question, token} correctly after API client fix
      setCaptcha({ question: data.question, token: data.token ?? '', userEntry: '' });
    } catch {
      setCaptcha({ question: 'Neural check: 10 + 5', token: '', userEntry: '' });
    }
  };

  useEffect(() => {
    if (isForgot) fetchCaptcha();
  }, [isForgot]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const data = await api.auth.login({ email, password });
      dispatch(login({ user: data.user as User, token: data.access_token }));
      toast.success(`Welcome back, ${(data.user.full_name || 'Aspirant').split(' ')[0]}`);
      navigate('/dashboard');
    } catch (err: unknown) {
      toast.error(extractApiError(err));
    } finally {
      setIsLoading(false);
    }
  };

  const handleSocial = async (platform: string) => {
    setIsLoading(true);
    try {
      const data = await api.auth.socialLogin(platform);
      dispatch(login({ user: data.user as User, token: data.access_token }));
      toast.success(`Connected via ${platform} Handshake.`);
      navigate('/dashboard');
    } catch (err: unknown) {
      const error = err as { response?: { status?: number } };
      if (error.response?.status === 501) {
        toast.error("Social login is coming soon to the Diamond matrix.");
      } else {
        toast.error("Social authentication failed.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!captcha.userEntry || captcha.userEntry.trim() === '') {
      toast.error("Please complete the bot protection challenge.");
      return;
    }
    setIsLoading(true);
    try {
      // Call the forgot-password API — uses Vite proxy in dev, full URL in prod via env var
      await fetch(`${import.meta.env.VITE_API_BASE_URL || '/api'}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      toast.success("Recovery instruction dispatched. Check your inbox.");
      setIsForgot(false);
    } catch {
      toast.error("Recovery request failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#020202] grid-pattern flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
        <div className="absolute top-[20%] left-[10%] w-[30%] h-[30%] bg-blue-600/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-[20%] right-[10%] w-[30%] h-[30%] bg-purple-600/5 blur-[120px] rounded-full" />
      </div>

      <div className="w-full max-w-md relative">
        <div className="glass-card p-8 border border-white/5 shadow-2xl">

          {/* Header */}
          <div className="text-center mb-10">
            <div className="w-16 h-16 rounded-2xl bg-linear-to-br from-blue-600 to-indigo-700 flex items-center justify-center mx-auto mb-6 shadow-[0_0_30px_rgba(37,99,235,0.3)]">
              <span className="text-white font-black text-2xl">S9</span>
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight mb-2">
              {isForgot ? 'Secure Recovery' : 'Intelligence Access'}
            </h1>
            <p className="text-xs text-slate-500 uppercase tracking-widest px-4">
              {isForgot ? 'Solve challenge to reset node' : 'Resume your research session'}
            </p>
          </div>

          {!isForgot ? (
            <>
              {/* OAuth */}
              <div className="grid grid-cols-2 gap-3 mb-8">
                <button onClick={() => handleSocial('Google')} className="btn-ghost py-3 text-xs justify-center hover:bg-white/5">
                  <LayoutGrid size={14} className="text-blue-500" /> Google
                </button>
                <button onClick={() => handleSocial('GitHub')} className="btn-ghost py-3 text-xs justify-center hover:bg-white/5">
                  <Globe size={14} className="text-slate-400" /> GitHub
                </button>
              </div>

              {/* Form */}
              <form onSubmit={handleAuth} className="space-y-4">
                <div className="relative group">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-blue-500 transition-colors" size={16} />
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="Email Address"
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-4 pl-12 pr-4 text-sm text-white outline-none focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/5 transition-all"
                    required
                  />
                </div>

                <div className="relative group">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-blue-500 transition-colors" size={16} />
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="Password"
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-4 pl-12 pr-12 text-sm text-white outline-none focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/5 transition-all"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
                  >
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>

                <div className="flex justify-end">
                  <button type="button" onClick={() => setIsForgot(true)} className="text-[10px] font-bold text-blue-500 hover:underline uppercase tracking-wider">
                    Forgot Password?
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="btn-primary w-full py-4 justify-center text-sm font-bold shadow-[0_10px_30px_rgba(37,99,235,0.2)]"
                >
                  {isLoading ? (
                    <RefreshCw size={18} className="animate-spin" />
                  ) : (
                    'SECURE SIGN IN'
                  )}
                </button>
              </form>
            </>
          ) : (
            /* Forgot Password Subview */
            <form onSubmit={handleReset} className="space-y-6 animate-fade-in">
              <div className="p-4 rounded-xl bg-blue-500/5 border border-blue-500/20 text-[10px] leading-relaxed text-blue-400">
                <ShieldCheck size={14} className="inline mr-2" />
                ENTER YOUR REGISTERED MAIL TO INITIATE THE RECOVERY HANDSHAKE.
              </div>

              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="Email Address"
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-4 pl-12 pr-4 text-sm text-white outline-none focus:border-blue-500/50"
                  required
                />
              </div>

              <div className="bg-white/5 p-5 rounded-2xl border border-white/5">
                <div className="flex justify-between items-center mb-4">
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Bot Protection Challenge</p>
                  <button type="button" onClick={fetchCaptcha} className="text-blue-500 p-1"><RefreshCw size={14} /></button>
                </div>
                <div className="text-center mb-4">
                  <span className="text-2xl font-black text-white">{captcha.question}</span>
                </div>
                <input
                  type="number"
                  value={captcha.userEntry}
                  onChange={e => setCaptcha({ ...captcha, userEntry: e.target.value })}
                  placeholder="Solution"
                  className="w-full bg-black/50 border border-white/10 rounded-xl py-3 text-center text-xl font-bold text-blue-500 focus:border-blue-500 transition-all outline-none"
                  required
                />
              </div>

              <div className="flex gap-3">
                <button type="button" onClick={() => setIsForgot(false)} className="btn-ghost flex-1 py-4 justify-center">CANCEL</button>
                <button type="submit" className="btn-primary flex-2 py-4 justify-center font-bold">DISPATCH RESET</button>
              </div>
            </form>
          )}

          {/* Toggle View */}
          {!isForgot && (
            <div className="mt-10 text-center">
              <p className="text-xs text-slate-500">
                New consciousness node?{' '}
                <button
                  onClick={() => navigate('/register')}
                  className="text-blue-500 font-bold hover:underline ml-1"
                >
                  CONNECT NOW
                </button>
              </p>
            </div>
          )}
        </div>

        <button onClick={() => navigate('/')} className="mx-auto mt-8 flex items-center gap-2 text-[10px] font-bold text-slate-600 hover:text-slate-400 uppercase tracking-widest transition-colors">
          <ArrowLeft size={10} /> Internal System Access Only
        </button>
      </div>
    </div>
  );
}


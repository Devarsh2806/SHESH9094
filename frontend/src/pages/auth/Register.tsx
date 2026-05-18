import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { login } from '../../store/authSlice';
import type { User } from '../../types';
import {
  Eye, EyeOff, Mail, Lock, User as UserIcon, RefreshCw, ArrowLeft,
  ShieldCheck, CheckCircle, XCircle
} from 'lucide-react';
import { api } from '../../api/client';
import toast from 'react-hot-toast';
import { extractApiError } from '../../hooks';

// Password strength requirements
const PASSWORD_RULES = [
  { label: 'At least 8 characters', test: (p: string) => p.length >= 8 },
  { label: 'One uppercase letter (A-Z)', test: (p: string) => /[A-Z]/.test(p) },
  { label: 'One digit (0-9)', test: (p: string) => /\d/.test(p) },
  { label: 'One special character (!@#$...)', test: (p: string) => /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?`~]/.test(p) },
];

export default function Register() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [isLoading, setIsLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);

  // Form State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');

  // Captcha state
  const [captchaQuestion, setCaptchaQuestion] = useState('');
  const [captchaToken, setCaptchaToken] = useState('');
  const [captchaAnswer, setCaptchaAnswer] = useState('');
  const [captchaLoading, setCaptchaLoading] = useState(false);

  const loadCaptcha = useCallback(async () => {
    setCaptchaLoading(true);
    try {
      const data = await api.auth.getCaptcha();
      setCaptchaQuestion(data.question);
      // The HMAC-signed token (not the plain answer)
      setCaptchaToken((data as { question: string; token: string }).token || '');
      setCaptchaAnswer('');
    } catch {
      setCaptchaQuestion('What is 4 + 3?');
    } finally {
      setCaptchaLoading(false);
    }
  }, []);

  useEffect(() => { loadCaptcha(); }, [loadCaptcha]);

  // Client-side password validation
  const passwordRuleResults = PASSWORD_RULES.map(rule => ({
    ...rule,
    passed: rule.test(password),
  }));
  const passwordValid = passwordRuleResults.every(r => r.passed);
  const passwordsMatch = password === confirmPassword && confirmPassword.length > 0;

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();

    // Client-side validation
    if (!passwordValid) {
      toast.error('Password does not meet all requirements.');
      return;
    }
    if (!passwordsMatch) {
      toast.error('Passwords do not match.');
      return;
    }
    if (!captchaAnswer.trim()) {
      toast.error('Please answer the bot protection challenge.');
      return;
    }

    setIsLoading(true);
    try {
      const data = await api.auth.register({
        email,
        password,
        full_name: name,
        // Send captcha answer + token for backend HMAC verification
        captcha_token: captchaToken,
        captcha_answer: parseInt(captchaAnswer.trim(), 10),
      } as Parameters<typeof api.auth.register>[0] & { captcha_token?: string; captcha_answer?: number });

      dispatch(login({ user: data.user as User, token: data.access_token }));
      toast.success(`Welcome, ${name.split(' ')[0]}! Setting up your intelligence matrix...`);
      navigate('/onboarding');
    } catch (err: unknown) {
      toast.error(extractApiError(err));
      // Refresh captcha on failure
      loadCaptcha();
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
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-2xl bg-linear-to-br from-blue-600 to-indigo-700 flex items-center justify-center mx-auto mb-6 shadow-[0_0_30px_rgba(37,99,235,0.3)]">
              <span className="text-white font-black text-2xl">S9</span>
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight mb-2">
              Join SHESH9094
            </h1>
            <p className="text-xs text-slate-500 uppercase tracking-widest px-4">
              Scale your cognitive capabilities
            </p>
          </div>

          <form onSubmit={handleRegister} className="space-y-4">
            {/* Full Name */}
            <div className="relative group">
              <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-blue-500 transition-colors" size={16} />
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Full Name"
                className="w-full bg-white/5 border border-white/10 rounded-xl py-4 pl-12 pr-4 text-sm text-white outline-none focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/5 transition-all"
                required
              />
            </div>

            {/* Email */}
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

            {/* Password */}
            <div className="relative group">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-blue-500 transition-colors" size={16} />
              <input
                type={showPass ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                onFocus={() => setPasswordFocused(true)}
                onBlur={() => setPasswordFocused(false)}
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

            {/* Password strength rules — show when focused or has content */}
            {(passwordFocused || password.length > 0) && (
              <div className="bg-white/5 rounded-xl p-3 border border-white/5 space-y-1.5">
                {passwordRuleResults.map(rule => (
                  <div key={rule.label} className="flex items-center gap-2">
                    {rule.passed
                      ? <CheckCircle size={12} className="text-green-400 shrink-0" />
                      : <XCircle size={12} className="text-red-400/60 shrink-0" />
                    }
                    <span className={`text-xs ${rule.passed ? 'text-green-400' : 'text-slate-500'}`}>
                      {rule.label}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* Confirm Password */}
            <div className="relative group">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-blue-500 transition-colors" size={16} />
              <input
                type={showConfirm ? 'text' : 'password'}
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                placeholder="Confirm Password"
                className={`w-full bg-white/5 border rounded-xl py-4 pl-12 pr-12 text-sm text-white outline-none focus:ring-4 transition-all ${
                  confirmPassword && !passwordsMatch
                    ? 'border-red-500/50 focus:ring-red-500/10'
                    : passwordsMatch
                    ? 'border-green-500/50 focus:ring-green-500/10'
                    : 'border-white/10 focus:border-blue-500/50 focus:ring-blue-500/5'
                }`}
                required
              />
              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
              >
                {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {confirmPassword && !passwordsMatch && (
              <p className="text-xs text-red-400 -mt-2 pl-1">Passwords do not match</p>
            )}

            {/* Captcha */}
            <div className="bg-white/5 border border-white/10 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <ShieldCheck size={14} className="text-blue-400" />
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Bot Protection</span>
              </div>
              <p className="text-sm text-white font-semibold mb-3">
                {captchaLoading ? 'Loading...' : captchaQuestion}
              </p>
              <div className="flex gap-2">
                <input
                  type="number"
                  value={captchaAnswer}
                  onChange={e => setCaptchaAnswer(e.target.value)}
                  placeholder="Your answer"
                  className="flex-1 bg-white/5 border border-white/10 rounded-lg py-2.5 px-3 text-sm text-white outline-none focus:border-blue-500/50"
                  required
                />
                <button
                  type="button"
                  onClick={loadCaptcha}
                  className="p-2.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 transition-colors"
                  title="New challenge"
                >
                  <RefreshCw size={14} className={captchaLoading ? 'animate-spin' : ''} />
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading || !passwordValid || !passwordsMatch}
              className="btn-primary w-full py-4 justify-center text-sm font-bold shadow-[0_10px_30px_rgba(37,99,235,0.2)] disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <RefreshCw size={18} className="animate-spin" />
              ) : (
                'INITIALIZE ACCOUNT'
              )}
            </button>
          </form>

          <div className="mt-8 text-center">
            <p className="text-xs text-slate-500">
              Already within the matrix?{' '}
              <button
                onClick={() => navigate('/login')}
                className="text-indigo-500 font-bold hover:underline ml-1"
              >
                SIGN IN
              </button>
            </p>
          </div>
        </div>

        <button onClick={() => navigate('/')} className="mx-auto mt-8 flex items-center gap-2 text-[10px] font-bold text-slate-600 hover:text-slate-400 uppercase tracking-widest transition-colors">
          <ArrowLeft size={10} /> Back to Dashboard
        </button>
      </div>
    </div>
  );
}

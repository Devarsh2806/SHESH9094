import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { loginSuccess } from '../store/authSlice';
import apiClient from '../api/client';
import { useNavigate } from 'react-router-dom';
import { KeyRound, Mail, Sparkles } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await apiClient.post('/auth/login', { email, password });
      dispatch(loginSuccess(response.data.access_token));
      navigate('/dashboard');
    } catch (error) {
      alert('Invalid Credentials! Ensure you entered the correct Passkey.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 px-4 font-['Inter']">
      <div className="w-full max-w-md bg-slate-800/80 backdrop-blur-md p-8 rounded-3xl border border-slate-700 shadow-2xl shadow-emerald-500/10 transition-all hover:border-slate-600">
        <div className="flex flex-col items-center mb-8">
          <Sparkles className="w-12 h-12 text-emerald-400 mb-4 animate-pulse" />
          <h2 className="text-3xl font-bold text-white text-center tracking-tight">Enter Intelligence</h2>
          <p className="text-slate-400 mt-2 font-light">Sign in to your SHESH9094 Workspace</p>
        </div>
        <form onSubmit={handleLogin} className="space-y-6">
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
            <input
              type="email" placeholder="UPSC Aspirant Email (e.g. reader1@example.com)"
              className="w-full bg-slate-900/50 border border-slate-700 rounded-xl py-4 pl-12 pr-4 text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all placeholder:text-slate-600"
              value={email} onChange={(e) => setEmail(e.target.value)} required
            />
          </div>
          <div className="relative">
            <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
            <input
              type="password" placeholder="Passkey (e.g. password123)"
              className="w-full bg-slate-900/50 border border-slate-700 rounded-xl py-4 pl-12 pr-4 text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all placeholder:text-slate-600"
              value={password} onChange={(e) => setPassword(e.target.value)} required
            />
          </div>
          <button type="submit" className="w-full bg-gradient-to-r from-emerald-500 to-emerald-400 hover:to-emerald-300 text-emerald-950 font-bold rounded-xl py-4 transition-all hover:scale-[1.02] shadow-[0_0_20px_rgba(52,211,153,0.3)]">
            Initialize Secure Session
          </button>
        </form>
      </div>
    </div>
  );
}

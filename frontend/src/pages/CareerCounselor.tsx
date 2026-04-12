import { useState } from 'react';
import { Network, Send, Orbit } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api/client';

export default function CareerCounselor() {
    const navigate = useNavigate();
    const [messages, setMessages] = useState([{ sender: 'Oracle', text: 'I am the SHESH Oracle. Input your career query regarding the current news ecosystem to initiate telemetry.' }]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim()) return;

        const userMsg = input;
        setMessages(prev => [...prev, { sender: 'User', text: userMsg }]);
        setInput('');
        setLoading(true);

        try {
            const res = await apiClient.post('/counselor/ask', { message: userMsg });
            setMessages(prev => [...prev, { sender: 'Oracle', text: res.data.reply }]);
        } catch (error) {
            setMessages(prev => [...prev, { sender: 'Oracle', text: 'Neural link disconnected. Rebooting parameters.' }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-900 font-['Inter'] text-white flex flex-col items-center overflow-hidden">

            <nav className="w-full bg-slate-800/20 border-b border-indigo-900/50 p-4 shrink-0 shadow-lg relative z-20 backdrop-blur-xl">
                <div className="max-w-4xl mx-auto flex justify-between items-center px-4">
                    <button onClick={() => navigate('/dashboard')} className="bg-slate-800 border border-slate-700 px-4 py-1.5 rounded-xl text-slate-400 hover:text-white transition-colors">← Workspace</button>
                    <h2 className="text-2xl font-bold flex items-center text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-400 tracking-tight">
                        <Orbit className="w-6 h-6 mr-3 text-indigo-400 animate-[spin_10s_linear_infinite]" />
                        The Oracle
                    </h2>
                    <div className="w-24"></div>
                </div>
            </nav>

            <div className="flex-1 w-full max-w-4xl overflow-y-auto p-6 flex flex-col gap-8 relative z-10 scroll-smooth pb-32">
                {messages.map((msg, i) => (
                    <div key={i} className={`flex ${msg.sender === 'User' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`p-6 rounded-3xl max-w-[85%] backdrop-blur-md shadow-2xl ${msg.sender === 'User'
                                ? 'bg-indigo-600/10 text-indigo-100 border border-indigo-500/30 rounded-br-none'
                                : 'bg-slate-800/80 text-slate-300 border border-slate-600 rounded-bl-none'
                            }`}>
                            {msg.sender === 'Oracle' && <Network className="w-5 h-5 mb-3 text-indigo-400" />}
                            <p className="leading-relaxed text-lg tracking-wide font-light">{msg.text}</p>
                        </div>
                    </div>
                ))}
                {loading && (
                    <div className="flex justify-start">
                        <div className="p-6 rounded-3xl bg-slate-800/80 border border-slate-600 rounded-bl-none text-slate-500 w-32 flex justify-center gap-3 shadow-xl">
                            <div className="w-2.5 h-2.5 bg-indigo-400 rounded-full animate-bounce"></div>
                            <div className="w-2.5 h-2.5 bg-indigo-400 rounded-full animate-bounce delay-100"></div>
                            <div className="w-2.5 h-2.5 bg-indigo-400 rounded-full animate-bounce delay-200"></div>
                        </div>
                    </div>
                )}
            </div>

            <div className="fixed bottom-0 w-full bg-slate-900/90 backdrop-blur-xl border-t border-indigo-900/50 p-6 shrink-0 z-20 shadow-[0_-20px_50px_rgba(30,27,75,0.7)] flex justify-center">
                <form onSubmit={handleSend} className="w-full max-w-4xl relative">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Interrogate your career trajectory..."
                        className="w-full bg-slate-800 border border-indigo-500/30 rounded-2xl pl-8 pr-20 py-5 outline-none focus:border-indigo-400 focus:shadow-[0_0_20px_rgba(99,102,241,0.2)] text-indigo-100 placeholder-indigo-900/70 transition-all text-xl shadow-inner font-light"
                    />
                    <button type="submit" disabled={loading} className="absolute right-3 top-1/2 -translate-y-1/2 p-3 bg-indigo-500/20 text-indigo-400 hover:bg-indigo-500 hover:text-white disabled:opacity-50 rounded-xl transition-all shadow-[0_0_15px_rgba(99,102,241,0.3)]">
                        <Send className="w-6 h-6" />
                    </button>
                </form>
            </div>
        </div>
    )
}

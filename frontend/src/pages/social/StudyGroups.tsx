import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Send, Users, ShieldAlert, Sparkles } from 'lucide-react';
import { getWsBaseUrl } from '../../api/client';

export default function StudyGroup() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [messages, setMessages] = useState<{ sender: string, message: string }[]>([]);
    const [input, setInput] = useState('');
    const ws = useRef<WebSocket | null>(null);

    // Dynamic anonymous scholar mapping
    const [userName] = useState(() => `Scholar-${Math.floor(Math.random() * 100)}`);

    useEffect(() => {
        // Construct realtime WebSocket bridge to FastAPI backend (dynamic origin)
        const base = getWsBaseUrl();
        ws.current = new WebSocket(
          `${base}/api/ws/chat/${encodeURIComponent(String(id))}/${encodeURIComponent(userName)}`
        );

        ws.current.onmessage = (event) => {
            const data = JSON.parse(event.data);
            setMessages(prev => [...prev, data]);
        };

        return () => {
            ws.current?.close();
        };
    }, [id, userName]);

    const sendMessage = (e: React.FormEvent) => {
        e.preventDefault();
        if (input.trim() && ws.current) {
            ws.current.send(input);
            setInput('');
        }
    };

    return (
        <div className="min-h-screen bg-slate-900 font-['Inter'] text-white flex flex-col items-center">
            {/* Glossy Header Overlay */}
            <nav className="w-full bg-slate-800/70 border-b border-slate-700 p-4 flex justify-between items-center fixed top-0 backdrop-blur-md z-30 box-border shadow-md">
                <div className="flex items-center gap-4 pl-4">
                    <button onClick={() => navigate('/dashboard')} className="bg-slate-700/50 hover:bg-slate-600 px-4 py-1.5 rounded-lg border border-slate-600 text-slate-300 hover:text-white transition-colors text-sm font-semibold">
                        ← Exit Hall
                    </button>
                    <h2 className="text-xl font-bold text-emerald-400 flex items-center tracking-wide"><Users className="w-5 h-5 mr-3" /> Virtual Classroom : <span className="text-white ml-2"> {id}</span></h2>
                </div>
                <div className="flex items-center gap-3 pr-4">
                    <div className="flex items-center gap-2 bg-slate-900 px-3 py-1.5 rounded-full border border-slate-700">
                        <Sparkles className="w-4 h-4 text-blue-400" />
                        <span className="text-xs text-blue-400 uppercase tracking-wider font-bold">Auto-Notes Active</span>
                    </div>
                    <div className="flex items-center gap-2 bg-slate-900 px-3 py-1.5 rounded-full border border-rose-900/50">
                        <ShieldAlert className="w-4 h-4 text-rose-400" />
                        <span className="text-xs text-rose-400 uppercase tracking-wider font-bold">Safe Moderation</span>
                    </div>
                </div>
            </nav>

            {/* Scrolling Chat Container */}
            <div className="flex-1 w-full max-w-5xl mt-24 px-6 overflow-y-auto flex flex-col gap-5 pb-32">
                {messages.length === 0 && (
                    <div className="h-full flex flex-col justify-center items-center opacity-50">
                        <Users className="w-16 h-16 mb-4 text-slate-600" />
                        <p>Establishing secure socket connection to Classroom {id}...</p>
                    </div>
                )}
                {messages.map((msg, idx) => (
                    <div key={idx} className={`flex flex-col ${msg.sender === userName ? 'items-end' : msg.sender === 'System' ? 'items-center' : 'items-start'}`}>
                        {msg.sender !== 'System' && <span className="text-xs text-slate-500 mb-1.5 px-2 font-bold tracking-wider">{msg.sender}</span>}
                        <div className={`px-5 py-3 rounded-2xl max-w-[75%] shadow-lg ${msg.sender === 'System' ? 'bg-slate-800 text-slate-400 text-xs italic border border-slate-700 rounded-full py-1.5 px-6 my-2' :
                            msg.sender === userName ? 'bg-emerald-600/10 border-2 border-emerald-500/20 text-emerald-100' :
                                'bg-slate-800 border-2 border-slate-700 text-slate-200'
                            }`}>
                            {msg.message}
                        </div>
                    </div>
                ))}
            </div>

            {/* Send Input Pin */}
            <div className="fixed bottom-0 w-full bg-slate-800/80 border-t border-slate-700 p-6 backdrop-blur-md flex justify-center box-border shadow-[0_-10px_30px_rgba(0,0,0,0.3)]">
                <form onSubmit={sendMessage} className="w-full max-w-5xl flex gap-4">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Contribute to the policy debate..."
                        className="flex-1 bg-slate-900 focus:bg-slate-900 border border-slate-600 rounded-2xl px-6 py-4 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:shadow-[0_0_15px_rgba(52,211,153,0.15)] transition-all text-lg"
                    />
                    <button type="submit" className="bg-emerald-500 hover:bg-emerald-400 text-emerald-950 px-8 py-4 rounded-2xl font-bold flex items-center transition-all hover:scale-105 shadow-[0_4px_15px_rgba(52,211,153,0.3)]">
                        <Send className="w-6 h-6 mr-2" />
                        Execute
                    </button>
                </form>
            </div>
        </div>
    )
}

import { useDispatch } from 'react-redux';
import { logout } from '../store/authSlice';
import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const handleLogout = () => {
        dispatch(logout());
        navigate('/');
    };

    return (
        <div className="min-h-screen bg-slate-900 p-8 text-white font-['Inter']">
            <nav className="flex justify-between items-center mb-12">
                <h1 className="text-3xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-blue-400">
                    SHESH9094 <span className="text-slate-500 font-light text-xl ml-2">Workspace</span>
                </h1>
                <button onClick={handleLogout} className="bg-red-500/10 hover:bg-red-500/20 text-red-400 font-semibold px-6 py-2 rounded-lg transition-colors border border-red-500/20">
                    Disconnect
                </button>
            </nav>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-slate-800/80 p-8 rounded-3xl border border-slate-700 shadow-xl col-span-2">
                    <h3 className="text-2xl font-semibold mb-4 text-white">Your Daily Briefing</h3>
                    <div className="space-y-4">
                        <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-700/50">
                            <span className="text-xs font-bold uppercase tracking-wider text-purple-400 mb-1 block">Live Extraction</span>
                            <h4 className="text-lg text-slate-200">Generative AI reshapes modern legislative tracking</h4>
                            <p className="text-slate-400 text-sm mt-2 line-clamp-2">AI is being utilized to track and highlight discrepancies in new government bills natively without bias. Highly relevant for GS Paper 2.</p>
                        </div>
                    </div>
                </div>

                <div className="bg-slate-800/80 p-8 rounded-3xl border border-slate-700 shadow-xl flex flex-col items-center justify-center text-center">
                    <div className="w-24 h-24 rounded-full border-4 border-emerald-500 flex items-center justify-center mb-4">
                        <span className="text-3xl font-bold text-emerald-400">12</span>
                    </div>
                    <h3 className="text-xl font-semibold text-white">Day Streak!</h3>
                    <p className="text-slate-400 mt-2">You are officially in the top 5% of dedicated aspirants.</p>
                </div>
            </div>
        </div>
    )
}

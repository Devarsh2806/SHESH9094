import { useEffect, useState } from 'react';
import { Sparkles, BrainCircuit, Headphones, History } from 'lucide-react';
import apiClient from '../api/client';
import { useNavigate } from 'react-router-dom';

export default function Workspace() {
    const navigate = useNavigate();
    const [flashcards, setFlashcards] = useState([{ question: "Loading Global AI Extraction...", answer: "" }]);
    const [flipped, setFlipped] = useState(false);
    const [currentIdx, setCurrentIdx] = useState(0);

    useEffect(() => {
        // Simulating the dynamic fetch from the flashcard_engine
        setFlashcards([
            { question: "What is generative AI's primary use in legislative tracking?", answer: "It passively observes the formulation of parliamentary bills to extract discrepancies natively." },
            { question: "How does the system ensure zero political bias?", answer: "By mapping strict LLM parameters through the Hybrid Bias-Neutralization Engine." }
        ]);
    }, []);

    const nextCard = () => {
        setFlipped(false);
        setTimeout(() => {
            setCurrentIdx((prev) => (prev + 1) % flashcards.length);
        }, 150); // Small delay to let card flip back before changing text
    };

    return (
        <div className="min-h-screen bg-slate-900 p-8 font-['Inter'] text-white">
            <nav className="flex justify-between items-center mb-12">
                <div>
                    <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-rose-400 flex items-center">
                        <BrainCircuit className="w-8 h-8 mr-3 text-orange-400" />
                        UPSC Edge Workspace
                    </h1>
                    <p className="text-slate-400 mt-2">Active Spaced Repetition engine driven by today's events.</p>
                </div>
                <button onClick={() => navigate('/dashboard')} className="bg-slate-800 hover:bg-slate-700 px-6 py-2 rounded-xl border border-slate-600 transition-colors">
                    Back to Feed
                </button>
            </nav>

            <div className="flex flex-col md:flex-row gap-8">
                {/* Audio Mode & Mechanics Panel */}
                <div className="md:w-1/3 bg-slate-800/80 p-6 rounded-3xl border border-slate-700 shadow-xl self-start flex flex-col gap-6">
                    <div>
                        <h3 className="text-xl font-bold mb-4 flex items-center"><Headphones className="mr-2 text-blue-400" /> Ambient Audio</h3>
                        <p className="text-slate-400 text-sm mb-4">Engage generative Text-To-Speech to digest today's expert summaries passively.</p>
                        <button className="w-full bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/30 text-blue-400 font-bold py-3 rounded-xl transition-all">
                            ▶ Begin Deep Neural Stream
                        </button>
                    </div>
                    <div className="border-t border-slate-700/50 pt-6">
                        <h3 className="text-lg font-bold mb-4 flex items-center"><History className="mr-2 text-emerald-400" /> Retention Stats</h3>
                        <div className="bg-slate-900/50 rounded-xl p-4 flex justify-between tracking-wide">
                            <span className="text-slate-400 text-sm">Cards Mastered</span>
                            <span className="text-emerald-400 font-bold">142</span>
                        </div>
                    </div>
                </div>

                {/* Spaced Repetition 3D Flipper Panel */}
                <div className="md:w-2/3">
                    <div
                        className="group perspective bg-transparent w-full h-80 rounded-3xl cursor-pointer"
                        onClick={() => setFlipped(!flipped)}
                    >
                        <div className={`relative w-full h-full transition-transform duration-700 transform-style-preserve-3d ${flipped ? 'rotate-x-180' : ''}`}>

                            {/* Front Side */}
                            <div className="absolute w-full h-full bg-slate-800/80 border-t-4 border-t-orange-400 rounded-3xl p-8 flex flex-col justify-center items-center text-center backface-hidden shadow-2xl">
                                <Sparkles className="absolute top-6 left-6 text-orange-500/30 w-12 h-12" />
                                <span className="text-sm uppercase tracking-[0.2em] font-bold text-orange-400 mb-4">Question {currentIdx + 1} of {flashcards.length}</span>
                                <h2 className="text-3xl font-semibold leading-relaxed px-4">{flashcards[currentIdx].question}</h2>
                                <p className="absolute bottom-6 bg-slate-700/50 px-4 py-2 rounded-full text-slate-300 text-sm border border-slate-600/50 animate-pulse">
                                    Click anywhere to flip
                                </p>
                            </div>

                            {/* Back Side */}
                            <div className="absolute w-full h-full bg-slate-900 border border-emerald-500/30 rounded-3xl p-8 flex flex-col justify-center items-center text-center backface-hidden shadow-[0_0_50px_rgba(52,211,153,0.15)] rotate-x-180">
                                <span className="text-sm uppercase tracking-[0.2em] font-bold text-slate-500 mb-4 border-b border-slate-700 pb-2">Academic Core Answer</span>
                                <h2 className="text-2xl font-light text-emerald-300 leading-relaxed px-4">{flashcards[currentIdx].answer}</h2>

                                {/* Repetition Buttons (Clicks stop propagation to not re-flip) */}
                                <div className="absolute bottom-6 flex gap-4 w-full px-8" onClick={(e) => e.stopPropagation()}>
                                    <button onClick={nextCard} className="flex-1 bg-red-500/10 hover:bg-red-500/20 text-red-400 py-3 rounded-lg font-bold border border-red-500/20 transition-colors">Hard (10m)</button>
                                    <button onClick={nextCard} className="flex-1 bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow-400 py-3 rounded-lg font-bold border border-yellow-500/20 transition-colors">Good (1d)</button>
                                    <button onClick={nextCard} className="flex-1 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 py-3 rounded-lg font-bold border border-emerald-500/20 transition-colors">Easy (4d)</button>
                                </div>
                            </div>

                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

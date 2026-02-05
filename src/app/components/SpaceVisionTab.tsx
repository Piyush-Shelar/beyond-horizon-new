import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Upload, X, Search, Sparkles, AlertCircle, ScanLine, Share2, Info, Ruler, Clock, Rocket } from 'lucide-react';
import { analyzeSpaceImage, GrokAnalysisResult } from '../../utils/grokService';
import { saveProgress } from '../../utils/educationData';
import { supabase } from '../../lib/supabaseClient';
import { SplineSceneBasic } from './SplineSceneBasic';

const SpaceVisionTab = ({ onAnalysisComplete }: { onAnalysisComplete?: () => void }) => {
    const [image, setImage] = useState<File | null>(null);
    const [preview, setPreview] = useState<string | null>(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [result, setResult] = useState<GrokAnalysisResult | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [xpGained, setXpGained] = useState(false);
    const [isRobotLoaded, setIsRobotLoaded] = useState(false);

    // Safety fallback: if 3D scene takes too long, show UI anyway after 2s
    const timerRef = useRef<NodeJS.Timeout | null>(null);
    if (!isRobotLoaded && !timerRef.current) {
        timerRef.current = setTimeout(() => setIsRobotLoaded(true), 2000);
    }

    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setImage(file);
            setPreview(URL.createObjectURL(file));
            setResult(null);
            setError(null);
            setXpGained(false);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            const file = e.dataTransfer.files[0];
            setImage(file);
            setPreview(URL.createObjectURL(file));
            setResult(null);
            setError(null);
            setXpGained(false);
        }
    };

    const handleAnalyze = async () => {
        if (!image) return;

        setIsAnalyzing(true);
        setError(null);

        try {
            const data = await analyzeSpaceImage(image);
            setResult(data);

            // Gamification: Award XP
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                await saveProgress(user.id, `vision-${Date.now()}`, 'vision', 50, 50);
                setXpGained(true);
                if (onAnalysisComplete) onAnalysisComplete();
            }
        } catch (err: any) {
            console.error(err);
            setError(err.message || "Failed to analyze image. Please try again.");
        } finally {
            setIsAnalyzing(false);
        }
    };

    const clearImage = () => {
        setImage(null);
        setPreview(null);
        setResult(null);
        setError(null);
        setXpGained(false);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    return (
        <div className="w-full max-w-6xl mx-auto min-h-[500px] flex items-start pt-8">
            <AnimatePresence mode="wait">
                {!preview ? (
                    <div className="w-full grid lg:grid-cols-2 gap-2 items-stretch">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-white/10 rounded-3xl bg-white/5 hover:bg-white/10 transition-colors cursor-pointer group min-h-[350px] w-full max-w-md mx-auto lg:mx-0"
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={handleDrop}
                            onClick={() => fileInputRef.current?.click()}
                        >
                            <input
                                type="file"
                                ref={fileInputRef}
                                className="hidden"
                                accept="image/*"
                                onChange={handleFileSelect}
                            />
                            <div className="w-20 h-20 rounded-full bg-blue-500/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500">
                                <Upload className="w-8 h-8 text-blue-400" />
                            </div>
                            <h3 className="text-xl font-bold mb-2 font-['Playfair_Display']">Upload Space Image</h3>
                            <p className="text-gray-400 text-center text-sm mb-8 leading-relaxed">
                                Drag & drop or click to upload any cosmic photo (planets, galaxies, nebulae).
                                AI will identify and explain it for you.
                            </p>
                            <div className="flex gap-4 text-[10px] text-gray-500 uppercase tracking-widest">
                                <span className="flex items-center gap-1.5"><Search size={12} /> Identify</span>
                                <span className="flex items-center gap-1.5"><Sparkles size={12} /> Learn</span>
                                <span className="flex items-center gap-1.5"><Rocket size={12} /> Earn XP</span>
                            </div>
                        </motion.div>

                        {/* Right Content - Spline Scene */}
                        <div className="hidden lg:block w-full h-full relative">
                            <SplineSceneBasic />
                        </div>
                    </div>
                ) : (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="grid lg:grid-cols-2 gap-8"
                    >
                        {/* Image Column */}
                        <div className="space-y-6">
                            <div className="relative rounded-3xl overflow-hidden border border-white/10 bg-black shadow-2xl group">
                                <img src={preview} alt="Space Upload" className="w-full h-auto object-cover max-h-[600px]" />
                                <button
                                    onClick={clearImage}
                                    className="absolute top-4 right-4 p-2 bg-black/50 hover:bg-red-500/50 rounded-full backdrop-blur-md transition-colors border border-white/10"
                                >
                                    <X size={20} />
                                </button>

                                {isAnalyzing && (
                                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center z-20">
                                        <ScanLine className="w-16 h-16 text-blue-400 animate-pulse mb-4" />
                                        <p className="text-blue-300 font-mono animate-pulse">Scanning Cosmos...</p>
                                    </div>
                                )}
                            </div>

                            {!result && !isAnalyzing && (
                                <button
                                    onClick={handleAnalyze}
                                    className="w-full py-4 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-bold shadow-lg shadow-blue-900/30 transition-all flex items-center justify-center gap-3"
                                >
                                    <Sparkles size={20} /> Analyze Image
                                </button>
                            )}

                            {error && (
                                <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-200 flex items-center gap-3">
                                    <AlertCircle size={20} />
                                    {error}
                                </div>
                            )}
                        </div>

                        {/* Results Column */}
                        <div className="relative">
                            {result ? (
                                <motion.div
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    className="space-y-6"
                                >
                                    <div className="flex items-start justify-between">
                                        <div>
                                            <div className="inline-block px-3 py-1 rounded-full bg-blue-500/20 border border-blue-500/30 text-blue-300 text-xs font-bold uppercase tracking-widest mb-3">
                                                {result.type}
                                            </div>
                                            <h2 className="text-4xl font-bold font-['Playfair_Display'] leading-tight mb-2 text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400">
                                                {result.objectName}
                                            </h2>
                                        </div>
                                        {xpGained && (
                                            <motion.div
                                                initial={{ scale: 0 }}
                                                animate={{ scale: 1 }}
                                                className="px-4 py-2 rounded-full bg-yellow-500/20 border border-yellow-500/50 text-yellow-400 font-bold flex items-center gap-2"
                                            >
                                                <Sparkles size={16} /> +50 XP
                                            </motion.div>
                                        )}
                                    </div>

                                    <div className="p-6 rounded-2xl bg-white/5 border border-white/10 leading-relaxed text-gray-300">
                                        {result.scientificExplanation}
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        {result.distance && (
                                            <div className="p-4 rounded-xl bg-[#0F1623] border border-white/5">
                                                <div className="flex items-center gap-2 text-gray-500 mb-1 text-xs uppercase tracking-wider">
                                                    <Ruler size={14} /> Distance
                                                </div>
                                                <div className="font-mono text-lg text-blue-300">{result.distance}</div>
                                            </div>
                                        )}
                                        {result.size && (
                                            <div className="p-4 rounded-xl bg-[#0F1623] border border-white/5">
                                                <div className="flex items-center gap-2 text-gray-500 mb-1 text-xs uppercase tracking-wider">
                                                    <Share2 size={14} /> Size
                                                </div>
                                                <div className="font-mono text-lg text-purple-300">{result.size}</div>
                                            </div>
                                        )}
                                    </div>

                                    {result.interestingFacts && result.interestingFacts.length > 0 && (
                                        <div className="space-y-3">
                                            <h3 className="font-bold flex items-center gap-2 text-sm uppercase tracking-wider text-gray-400">
                                                <Info size={16} /> Key Facts
                                            </h3>
                                            <ul className="space-y-2">
                                                {result.interestingFacts.map((fact, i) => (
                                                    <li key={i} className="flex gap-3 text-sm text-gray-300 bg-white/5 p-3 rounded-lg border border-white/5">
                                                        <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 shrink-0" />
                                                        {fact}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}

                                    {result.historicalRelevance && (
                                        <div className="p-5 rounded-xl bg-gradient-to-br from-purple-900/10 to-transparent border border-purple-500/10">
                                            <h3 className="font-bold flex items-center gap-2 text-sm uppercase tracking-wider text-purple-400 mb-2">
                                                <Clock size={16} /> History
                                            </h3>
                                            <p className="text-sm text-gray-400 italic">
                                                {result.historicalRelevance}
                                            </p>
                                        </div>
                                    )}
                                </motion.div>
                            ) : (
                                <div className="h-full flex flex-col items-center justify-center text-center opacity-30 p-12 mt-12 lg:mt-0">
                                    <div className="w-32 h-32 rounded-full border-2 border-dashed border-white/20 flex items-center justify-center mb-6">
                                        <Search size={32} />
                                    </div>
                                    <p className="text-lg">Ready to analyze</p>
                                    <p className="text-sm">Upload an image to reveal technical data</p>
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default SpaceVisionTab;


import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
    fetchDailyInsight,
    fetchLatestUpdates,
    fetchExplainers,
    fetchEarthImpacts,
    fetchDidYouKnow,
    DailyInsight,
    DiscoverItem,
    FactItem
} from '../../utils/discoverService';
import { discoverData as fallbackData } from '../../utils/discoverData'; // Keep as fallback
import Starfield from '../components/Starfield';
import Loader from '../components/Loader';
import { X, ArrowRight, Sparkles, BookOpen, Quote, Globe, Lightbulb, Rocket, Brain, ExternalLink, Satellite, Maximize2 } from 'lucide-react';

interface DiscoverPageProps {
    onBack: () => void;
    onNavigate: (view: 'dashboard' | 'cosmic' | 'missions' | 'education' | 'earth' | 'profile' | 'discover') => void;
}

const DiscoverPage = ({ onBack, onNavigate }: DiscoverPageProps) => {
    const scrollRef = useRef<HTMLDivElement>(null);

    // State for Real-Time Data
    const [insight, setInsight] = useState<DailyInsight | null>(null);
    const [updates, setUpdates] = useState<DiscoverItem[]>([]);
    const [explainers, setExplainers] = useState<DiscoverItem[]>([]);
    const [impacts, setImpacts] = useState<DiscoverItem[]>([]);
    const [facts, setFacts] = useState<FactItem[]>([]);
    const [loading, setLoading] = useState(true);

    // State for Modal
    const [selectedInsight, setSelectedInsight] = useState<DailyInsight | null>(null);

    useEffect(() => {
        const loadData = async () => {
            setLoading(true);
            try {
                // Parallel fetching
                const [insightData, updatesData, explainersData, impactsData, factsData] = await Promise.all([
                    fetchDailyInsight(),
                    fetchLatestUpdates(),
                    fetchExplainers(),
                    fetchEarthImpacts(),
                    fetchDidYouKnow()
                ]);

                setInsight(insightData || fallbackData.featuredInsight as any);
                setUpdates(updatesData.length > 0 ? updatesData : fallbackData.updates as any);
                setExplainers(explainersData.length > 0 ? explainersData : fallbackData.explainers as any);
                setImpacts(impactsData.length > 0 ? impactsData : fallbackData.impactStories as any);
                setFacts(factsData.length > 0 ? factsData : fallbackData.didYouKnow as any);

            } catch (error) {
                console.error("Failed to load discover data", error);
                // Fallback is handled by default states or the logic above if partials fail
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, []);

    const handleItemClick = (item: DiscoverItem | any) => {
        // Special case for Insight: Open Modal instead of navigation
        if (item.id === 'daily-apod' || item.id === 'daily-apod-rss' || item.id === 'daily-apod-scrape' || item.id === 'daily-apod-backup') {
            setSelectedInsight(item);
            return;
        }

        if (item.linkTarget === 'external' && item.url) {
            window.open(item.url, '_blank', 'noopener,noreferrer');
        } else if (item.linkTarget && item.linkTarget !== 'cosmic') {
            // Prevent 'cosmic' navigation for the Insight card if it was defaulting there
            onNavigate(item.linkTarget as any);
        }
    };

    return (
        <div className="min-h-screen bg-[#000814] text-white relative overflow-hidden font-['Montserrat'] selection:bg-purple-500/30">
            {/* Ambient Background */}
            <Starfield />

            {/* Hide Scrollbar Style */}
            <style>{`
                .hide-scrollbar::-webkit-scrollbar {
                    display: none;
                }
                .hide-scrollbar {
                    -ms-overflow-style: none;
                    scrollbar-width: none;
                }
                /* Custom Scrollbar for Modal Text */
                .modal-scroll::-webkit-scrollbar {
                    width: 6px;
                }
                .modal-scroll::-webkit-scrollbar-track {
                    background: rgba(255, 255, 255, 0.05); 
                }
                .modal-scroll::-webkit-scrollbar-thumb {
                    background: rgba(255, 255, 255, 0.2); 
                    border-radius: 3px;
                }
            `}</style>

            {/* Insight Modal */}
            <AnimatePresence>
                {selectedInsight && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md" onClick={() => setSelectedInsight(null)}>
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="bg-[#0F1623] border border-white/10 rounded-2xl max-w-5xl w-full max-h-[90vh] overflow-hidden flex flex-col md:flex-row shadow-2xl relative"
                            onClick={(e) => e.stopPropagation()} // Prevent closing when clicking content
                        >
                            <button
                                onClick={() => setSelectedInsight(null)}
                                className="absolute top-4 right-4 z-20 p-2 bg-black/50 hover:bg-white/20 rounded-full text-white transition-colors"
                            >
                                <X size={24} />
                            </button>

                            {/* Image Section */}
                            <div className="md:w-3/5 h-64 md:h-auto bg-black relative flex items-center justify-center">
                                {selectedInsight.image?.includes('youtube') ? (
                                    <div className="text-gray-400 p-8 text-center">Video content not playable in this preview. <br /> <a href={selectedInsight.image} target="_blank" className="text-blue-400 underline">Click to watch</a></div>
                                ) : (
                                    <img
                                        src={selectedInsight.image}
                                        alt={selectedInsight.title}
                                        className="w-full h-full object-contain bg-black"
                                    />
                                )}
                            </div>

                            {/* Content Section */}
                            <div className="md:w-2/5 p-8 flex flex-col bg-[#0F1623] flex-1 overflow-hidden">
                                <span className={`px-3 py-1 rounded-full bg-${selectedInsight.color || 'orange'}-500/20 text-${selectedInsight.color || 'orange'}-300 border border-${selectedInsight.color || 'orange'}-500/30 text-xs font-bold uppercase tracking-wider w-fit mb-4 flex items-center gap-2`}>
                                    <Sparkles size={12} /> {selectedInsight.subtitle}
                                </span>
                                <h2 className="text-2xl md:text-3xl font-bold font-['Playfair_Display'] mb-4 leading-tight">
                                    {selectedInsight.title}
                                </h2>
                                <div className="text-gray-300 text-sm leading-relaxed space-y-4 overflow-y-auto modal-scroll pr-2 flex-grow">
                                    <p>{selectedInsight.description}</p>
                                    <p className="text-xs text-gray-500 italic mt-4">
                                        Data provided by NASA Astronomy Picture of the Day.
                                    </p>
                                </div>
                                {selectedInsight.copyright && (
                                    <div className="mt-6 pt-4 border-t border-white/5 text-xs text-gray-500">
                                        Image Credit & Copyright: <span className="text-gray-400">{selectedInsight.copyright}</span>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Navbar */}
            <nav className="relative z-20 flex items-center justify-between px-8 py-6 backdrop-blur-md bg-black/20 border-b border-white/5 sticky top-0">
                <div className="flex items-center gap-4">
                    <button onClick={onBack} className="p-2 hover:bg-white/10 rounded-full transition-colors group">
                        <X className="w-6 h-6 text-gray-400 group-hover:text-white group-hover:rotate-90 transition-all" />
                    </button>
                    <div>
                        <h1 className="text-2xl font-['Playfair_Display'] font-bold text-white">
                            Discover
                        </h1>
                        <p className="text-xs text-gray-400 tracking-widest uppercase">Insights & Explorations</p>
                    </div>
                </div>
            </nav>

            {/* Main Content */}
            <main ref={scrollRef} className="relative z-10 container mx-auto px-4 py-8 md:py-12 max-w-7xl overflow-y-auto h-[calc(100vh-100px)] hide-scrollbar">

                {loading ? (
                    <div className="flex items-center justify-center h-full min-h-[50vh]">
                        <Loader />
                    </div>
                ) : (
                    <>
                        {/* 1. HERO: Insight of the Day */}
                        {insight && (
                            <motion.section
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="mb-12"
                            >
                                <div className="relative w-full rounded-3xl overflow-hidden border border-white/10 group cursor-pointer" onClick={() => setSelectedInsight(insight)}>
                                    <div className="absolute inset-0 bg-gradient-to-r from-black via-black/50 to-transparent z-10" />
                                    {insight.image?.includes('youtube') ? (
                                        <div className="absolute inset-0 bg-gray-900 flex items-center justify-center">
                                            <span className="text-gray-500">Video Content Available (Click to view)</span>
                                        </div>
                                    ) : (
                                        <img
                                            src={insight.image}
                                            alt="Daily Insight"
                                            className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:scale-105 transition-transform duration-700"
                                        />
                                    )}

                                    <div className="relative z-20 p-8 md:p-12 max-w-2xl">
                                        <div className="flex items-center gap-2 mb-4">
                                            <span className={`px-3 py-1 rounded-full bg-${insight.color || 'orange'}-500/20 text-${insight.color || 'orange'}-300 border border-${insight.color || 'orange'}-500/30 text-xs font-bold uppercase tracking-wider flex items-center gap-2`}>
                                                <Sparkles size={12} /> {insight.subtitle}
                                            </span>
                                        </div>
                                        <h2 className="text-4xl md:text-5xl font-['Playfair_Display'] font-bold mb-4 leading-tight">
                                            {insight.title}
                                        </h2>
                                        <p className="text-lg text-gray-300 mb-8 leading-relaxed line-clamp-3">
                                            {insight.description}
                                        </p>
                                        <button className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-white border-b border-transparent hover:border-white transition-all pb-1">
                                            Read Context <Maximize2 size={16} />
                                        </button>
                                        {insight.copyright && <p className="text-xs text-gray-500 mt-4">© {insight.copyright}</p>}
                                    </div>
                                </div>
                            </motion.section>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">

                            {/* LEFT COLUMN (8 spans) */}
                            <div className="md:col-span-8 space-y-12">

                                {/* 2. Space Updates & Explainers Grid */}
                                <section>
                                    <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                                        <BookOpen className="text-blue-400" size={20} /> Latest Briefings
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {/* Updates */}
                                        {updates.map((item) => (
                                            <motion.div
                                                key={item.id}
                                                whileHover={{ y: -5 }}
                                                onClick={() => handleItemClick(item)}
                                                className="p-6 rounded-2xl bg-[#0F1623]/80 border border-white/5 hover:border-white/20 cursor-pointer transition-all flex flex-col"
                                            >
                                                <div className="flex justify-between items-start mb-4">
                                                    <div className={`p-3 rounded-xl bg-${item.color || 'blue'}-500/10 text-${item.color || 'blue'}-400`}>
                                                        {item.icon && <item.icon size={20} /> || <Satellite size={20} />}
                                                    </div>
                                                    <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 border border-white/5 px-2 py-1 rounded-md">
                                                        {item.type || 'Update'}
                                                    </span>
                                                </div>
                                                <div className="text-xs text-blue-400 font-mono mb-1">{item.date}</div>
                                                <h4 className="text-lg font-bold mb-2 line-clamp-2">{item.title}</h4>
                                                <div className="mt-auto pt-4 text-xs text-gray-400 flex items-center gap-1 group">
                                                    See Details {item.linkTarget === 'external' ? <ExternalLink size={12} /> : <ArrowRight size={12} className="group-hover:translate-x-1 transition-transform" />}
                                                </div>
                                            </motion.div>
                                        ))}

                                        {/* Explainers */}
                                        {explainers.map((item) => (
                                            <motion.div
                                                key={item.id}
                                                whileHover={{ y: -5 }}
                                                onClick={() => handleItemClick(item)}
                                                className="p-6 rounded-2xl bg-[#0F1623]/80 border border-white/5 hover:border-white/20 cursor-pointer transition-all flex flex-col"
                                            >
                                                <div className="mb-4">
                                                    <span className="text-[10px] font-bold uppercase tracking-wider text-purple-400 mb-1 block">
                                                        {item.subtitle || 'Explained'}
                                                    </span>
                                                    <h4 className="text-lg font-bold line-clamp-2">{item.title}</h4>
                                                </div>
                                                <p className="text-sm text-gray-400 mb-4 line-clamp-2 flex-grow">
                                                    {item.description}
                                                </p>
                                                <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-gray-400 group-hover:bg-white/10 group-hover:text-white transition-colors">
                                                    {item.linkTarget === 'external' ? <ExternalLink size={14} /> : <ArrowRight size={14} />}
                                                </div>
                                            </motion.div>
                                        ))}
                                    </div>
                                </section>

                                {/* 3. Space -> Earth Impact */}
                                <section>
                                    <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                                        <Globe className="text-green-400" size={20} /> Earth Impact Events
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {impacts.map((story) => (
                                            <motion.div
                                                key={story.id}
                                                onClick={() => handleItemClick(story)}
                                                className="group relative p-6 rounded-2xl bg-gradient-to-br from-green-900/10 to-transparent border border-white/5 hover:border-green-500/30 cursor-pointer overflow-hidden flex flex-col"
                                            >
                                                <div className="absolute right-0 top-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity transform group-hover:scale-110 duration-500">
                                                    {story.icon && <story.icon size={80} /> || <Globe size={80} />}
                                                </div>
                                                <div className="relative z-10 flex-grow">
                                                    <div className={`w-10 h-10 rounded-full bg-${story.color || 'green'}-500/20 flex items-center justify-center text-${story.color || 'green'}-400 mb-4`}>
                                                        {story.icon && <story.icon size={18} /> || <Globe size={18} />}
                                                    </div>
                                                    <h4 className="text-xl font-bold mb-2 leading-tight line-clamp-2">{story.title}</h4>
                                                    <p className="text-sm text-gray-400 mb-4 leading-relaxed max-w-[90%] line-clamp-3">
                                                        {story.description}
                                                    </p>
                                                </div>
                                                <span className="relative z-10 text-xs font-bold text-green-400 uppercase tracking-widest flex items-center gap-2 mt-auto">
                                                    View Source <ExternalLink size={12} />
                                                </span>
                                            </motion.div>
                                        ))}
                                    </div>
                                </section>

                            </div>

                            {/* RIGHT COLUMN (4 spans) */}
                            <div className="md:col-span-4 space-y-8">

                                {/* 4. Did You Know? */}
                                <section className="bg-[#0F1623]/60 rounded-3xl p-6 border border-white/5">
                                    <h3 className="text-sm font-bold uppercase tracking-widest text-gray-500 mb-6 flex items-center gap-2">
                                        <Lightbulb size={14} className="text-yellow-400" /> Did You Know?
                                    </h3>
                                    <div className="space-y-4">
                                        {facts.map((fact) => (
                                            <div key={fact.id} className="p-4 rounded-xl bg-white/5 border border-white/5 relative overflow-hidden group hover:bg-white/10 transition-colors">
                                                <div className="flex gap-4 items-start relative z-10">
                                                    <div className={`mt-1 text-${fact.color}-400`}>
                                                        {fact.icon && <fact.icon size={18} /> || <Lightbulb size={18} />}
                                                    </div>
                                                    <p className="text-sm text-gray-300 leading-relaxed font-medium">
                                                        "{fact.text}"
                                                    </p>
                                                </div>
                                                <div className="absolute top-2 right-2 opacity-10">
                                                    <Quote size={24} />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </section>

                                {/* 5. Navigation Links */}
                                <section>
                                    <div className="grid gap-3">
                                        <button onClick={() => onNavigate('missions')} className="w-full text-left p-4 rounded-xl bg-gradient-to-r from-blue-900/20 to-transparent border border-blue-500/20 hover:border-blue-500/50 transition-all group">
                                            <div className="flex items-center justify-between">
                                                <span className="font-bold text-sm text-blue-300">Explore Missions</span>
                                                <Rocket size={16} className="text-blue-400 group-hover:rotate-45 transition-transform" />
                                            </div>
                                        </button>
                                        <button onClick={() => onNavigate('education')} className="w-full text-left p-4 rounded-xl bg-gradient-to-r from-purple-900/20 to-transparent border border-purple-500/20 hover:border-purple-500/50 transition-all group">
                                            <div className="flex items-center justify-between">
                                                <span className="font-bold text-sm text-purple-300">Space Academy</span>
                                                <Brain size={16} className="text-purple-400 group-hover:scale-110 transition-transform" />
                                            </div>
                                        </button>
                                    </div>
                                </section>
                            </div>
                        </div>
                    </>
                )}

            </main>
        </div>
    );
};

export default DiscoverPage;

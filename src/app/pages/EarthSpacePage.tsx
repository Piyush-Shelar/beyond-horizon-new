import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { fetchEarthObservationData, EarthObservationItem } from '../../utils/earthObservationService';
import { X, ArrowRight, Activity, Info } from 'lucide-react';
import Loader from '../components/Loader';

import Starfield from '../components/Starfield';
import CelestialSphere from '../components/ui/celestial-sphere';
import * as Tooltip from '@radix-ui/react-tooltip';

// Safe Satellite Map imports
import SatelliteMap from '../components/SatelliteMap';

import RotatingEarth from '../components/ui/wireframe-dotted-globe';

const EarthSpacePage = ({ onBack }: { onBack: () => void }) => {
    // Initialize with null/loading state
    const [data, setData] = useState<EarthObservationItem[]>([]);
    const [selectedCategory, setSelectedCategory] = useState<string | null>('agriculture'); // Default
    const [sliderValue, setSliderValue] = useState(50);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadData = async () => {
            setLoading(true);
            try {
                const result = await fetchEarthObservationData();
                setData(result);
            } catch (e) {
                console.error("Failed to load Earth data", e);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, []);


    const activeData = data.find(d => d.id === selectedCategory);

    return (
        <div className="min-h-screen bg-[#000814] text-white relative overflow-hidden font-['Montserrat'] selection:bg-blue-500/30">
            <Starfield />
            <CelestialSphere
                hue={210.0}
                speed={0.4}
                zoom={1.2}
                particleSize={4.0}
                className="fixed inset-0 h-full w-full z-0 opacity-40 pointer-events-none mix-blend-screen"
            />

            {/* Navbar */}
            <nav className="relative z-20 flex items-center justify-between px-8 py-6 backdrop-blur-md bg-black/20 border-b border-white/5 sticky top-0">
                <div className="flex items-center gap-4">
                    <button onClick={onBack} className="p-2 hover:bg-white/10 rounded-full transition-colors group">
                        <X className="w-6 h-6 text-gray-400 group-hover:text-white group-hover:rotate-90 transition-all" />
                    </button>
                    <div>
                        <h1 className="text-2xl font-['Playfair_Display'] font-bold text-white">
                            Earth Space
                        </h1>
                        <p className="text-xs text-gray-400 tracking-widest uppercase">From Space to Earth</p>
                    </div>
                </div>
            </nav>

            <main className="relative z-10 container mx-auto px-4 py-12 max-w-7xl">

                {loading ? (
                    <div className="flex items-center justify-center h-[calc(100vh-150px)]">
                        <Loader />
                    </div>
                ) : (
                    <>
                        {/* 1. Category Selection */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="mb-16"
                        >
                            <h2 className="text-4xl md:text-5xl font-['Playfair_Display'] font-bold text-center mb-4">
                                How Satellite Helps Earth
                            </h2>
                            <p className="text-center text-gray-400 max-w-2xl mx-auto mb-12 text-lg">
                                Select a domain to explore the journey of data from orbit to outcome.
                            </p>

                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                {data.map((item) => (
                                    <button
                                        key={item.id}
                                        onClick={() => { setSelectedCategory(item.id); setSliderValue(50); }}
                                        className={`
                                    relative p-6 rounded-3xl border transition-all duration-300 group overflow-hidden text-left
                                    ${selectedCategory === item.id
                                                ? `bg-gradient-to-br ${item.gradient} border-transparent shadow-[0_0_30px_rgba(0,0,0,0.5)] scale-105 z-10`
                                                : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20'
                                            }
                                `}
                                    >
                                        <div className={`absolute top-0 right-0 p-4 opacity-20 pointer-events-none transition-transform duration-500 group-hover:scale-110`}>
                                            <item.icon size={64} />
                                        </div>

                                        <div className="relative z-10">
                                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-4 transition-colors
                                         ${selectedCategory === item.id ? 'bg-black/20 text-white' : `bg-${item.color}-500/10 text-${item.color}-400 group-hover:bg-${item.color}-500/20`}
                                    `}>
                                                <item.icon size={24} />
                                            </div>
                                            <h3 className="text-xl font-bold mb-1">{item.title}</h3>
                                            <p className={`text-xs leading-relaxed ${selectedCategory === item.id ? 'text-white/90' : 'text-gray-400'}`}>
                                                {item.description}
                                            </p>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </motion.div>

                        {/* 2. The Journey Flow (Animated) */}
                        <AnimatePresence mode="wait">
                            {activeData && (
                                <motion.div
                                    key={activeData.id}
                                    initial={{ opacity: 0, y: 40 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: 40 }}
                                    transition={{ duration: 0.5 }}
                                    className="space-y-12"
                                >
                                    {/* FLOW VISUALIZATION */}
                                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 relative">
                                        {/* Connector Lines (Desktop only) */}
                                        <div className="hidden md:block absolute top-1/2 left-0 w-full h-0.5 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-y-1/2 z-0" />

                                        {/* Step 1: Satellite source */}
                                        <div className="relative z-10 bg-[#0F1623] border border-white/10 p-6 rounded-3xl flex flex-col items-center text-center group hover:border-blue-500/50 transition-colors">
                                            <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-blue-900/80 text-blue-300 text-[10px] font-bold uppercase rounded-full border border-blue-500/30">
                                                Step 1: Source
                                            </div>
                                            <div className="w-16 h-16 rounded-full bg-blue-500/20 flex items-center justify-center mb-4 text-blue-400 group-hover:scale-110 transition-transform duration-500 animate-pulse-slow">
                                                <activeData.satellite.icon size={32} />
                                            </div>
                                            <h4 className="font-bold text-lg text-white mb-1">{activeData.satellite.name}</h4>
                                            <p className="text-sm text-gray-400">{activeData.satellite.type}</p>

                                            <Tooltip.Provider>
                                                <Tooltip.Root>
                                                    <Tooltip.Trigger asChild>
                                                        <button className="mt-4 text-xs text-white/50 hover:text-white flex items-center gap-1">
                                                            <Info size={12} /> Details
                                                        </button>
                                                    </Tooltip.Trigger>
                                                    <Tooltip.Portal>
                                                        <Tooltip.Content className="bg-black/90 border border-white/20 text-white text-xs p-3 rounded-lg max-w-xs leading-relaxed z-50">
                                                            {activeData.satellite.description}
                                                            <Tooltip.Arrow className="fill-white/20" />
                                                        </Tooltip.Content>
                                                    </Tooltip.Portal>
                                                </Tooltip.Root>
                                            </Tooltip.Provider>
                                        </div>

                                        {/* Step 2: Observation */}
                                        <div className="relative z-10 bg-[#0F1623] border border-white/10 p-6 rounded-3xl flex flex-col items-center text-center group hover:border-purple-500/50 transition-colors">
                                            <ArrowRight className="absolute top-1/2 -left-6 -translate-y-1/2 text-white/20 hidden md:block" />
                                            <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-purple-900/80 text-purple-300 text-[10px] font-bold uppercase rounded-full border border-purple-500/30">
                                                Step 2: Data
                                            </div>
                                            <div className="w-16 h-16 rounded-full bg-purple-500/20 flex items-center justify-center mb-4 text-purple-400 group-hover:scale-110 transition-transform duration-500">
                                                <activeData.observation.icon size={32} />
                                            </div>
                                            <h4 className="font-bold text-lg text-white mb-1">{activeData.observation.parameter}</h4>
                                            {activeData.observation.value && <p className="text-xl font-bold text-purple-400 my-1">{activeData.observation.value}</p>}
                                            {activeData.observation.date && <p className="text-[10px] text-gray-500">{activeData.observation.date}</p>}

                                            <p className="text-xs text-gray-500 mt-2 leading-relaxed">{activeData.observation.description}</p>
                                        </div>

                                        {/* Step 3: Analysis/Action */}
                                        <div className="relative z-10 bg-[#0F1623] border border-white/10 p-6 rounded-3xl flex flex-col items-center text-center group hover:border-orange-500/50 transition-colors">
                                            <ArrowRight className="absolute top-1/2 -left-6 -translate-y-1/2 text-white/20 hidden md:block" />
                                            <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-orange-900/80 text-orange-300 text-[10px] font-bold uppercase rounded-full border border-orange-500/30">
                                                Step 3: Action
                                            </div>
                                            <div className="w-16 h-16 rounded-full bg-orange-500/20 flex items-center justify-center mb-4 text-orange-400 group-hover:scale-110 transition-transform duration-500">
                                                <activeData.impact.icon size={32} />
                                            </div>
                                            <h4 className="font-bold text-lg text-white mb-1">{activeData.impact.action}</h4>
                                            <p className="text-sm text-gray-400">Human Intervention</p>
                                            <p className="text-xs text-gray-500 mt-3 leading-relaxed">{activeData.impact.description}</p>
                                        </div>

                                        {/* Step 4: Outcome */}
                                        <div className="relative z-10 bg-[#0F1623] border border-white/10 p-6 rounded-3xl flex flex-col items-center text-center group hover:border-green-500/50 transition-colors shadow-2xl shadow-green-900/20">
                                            <ArrowRight className="absolute top-1/2 -left-6 -translate-y-1/2 text-white/20 hidden md:block" />
                                            <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-green-900/80 text-green-300 text-[10px] font-bold uppercase rounded-full border border-green-500/30">
                                                Step 4: Result
                                            </div>
                                            <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center mb-4 text-green-400 group-hover:scale-110 transition-transform duration-500">
                                                <activeData.outcome.icon size={32} />
                                            </div>
                                            <h4 className="font-bold text-lg text-white mb-1">{activeData.outcome.result}</h4>
                                            <p className="text-sm text-gray-400">Real-World Impact</p>
                                            <p className="text-xs text-gray-500 mt-3 leading-relaxed">{activeData.outcome.description}</p>
                                        </div>
                                    </div>

                                    {/* 3. INTERACTIVE COMPARISON (Before/After) */}
                                    <div className="bg-[#0F1623] border border-white/10 rounded-[2rem] p-8 md:p-12 relative overflow-hidden group">
                                        <div className="absolute top-0 right-0 w-full h-[300px] bg-gradient-to-b from-blue-500/5 to-transparent pointer-events-none" />

                                        <div className="grid md:grid-cols-[1fr_1.5fr] gap-12 items-center relative z-10">
                                            <div>
                                                <h3 className="text-3xl font-bold font-['Playfair_Display'] mb-4">See the Difference</h3>
                                                <p className="text-gray-400 text-lg leading-relaxed mb-8">
                                                    {activeData.comparison.description}
                                                </p>

                                                <div className="flex items-center gap-4 text-sm font-bold uppercase tracking-widest text-white/50">
                                                    <span>{activeData.comparison.beforeLabel}</span>
                                                    <ArrowRight className="w-5 h-5" />
                                                    <span className="text-blue-400">{activeData.comparison.afterLabel}</span>
                                                </div>
                                            </div>

                                            {/* Slider Component */}
                                            <div className="relative w-full aspect-video rounded-2xl overflow-hidden border border-white/20 shadow-2xl select-none">
                                                {/* After Image (Background) */}
                                                <div
                                                    className="absolute inset-0 bg-cover bg-center"
                                                    style={{ backgroundImage: `url(${activeData.comparison.afterImage})` }}
                                                >
                                                    <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-blue-400 border border-blue-500/30">
                                                        {activeData.comparison.afterLabel}
                                                    </div>
                                                </div>

                                                {/* Before Image (Foreground overlay) */}
                                                <div
                                                    className="absolute inset-0 bg-cover bg-center shadow-[0_0_20px_rgba(0,0,0,0.5)]"
                                                    style={{
                                                        backgroundImage: `url(${activeData.comparison.beforeImage})`,
                                                        clipPath: `inset(0 ${100 - sliderValue}% 0 0)`
                                                    }}
                                                >
                                                    <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-gray-300 border border-white/10">
                                                        {activeData.comparison.beforeLabel}
                                                    </div>
                                                </div>

                                                {/* Slider Handle (Visual only, interaction is on parent) */}
                                                <div
                                                    className="absolute top-0 bottom-0 w-1 bg-white cursor-ew-resize hover:shadow-[0_0_15px_white] transition-shadow z-20 flex items-center justify-center"
                                                    style={{ left: `${sliderValue}%` }}
                                                >
                                                    <div className="w-8 h-8 rounded-full bg-white shadow-xl flex items-center justify-center">
                                                        <Activity size={16} className="text-black rotate-90" />
                                                    </div>
                                                </div>

                                                {/* Invisible Range Input for Interaction */}
                                                <input
                                                    type="range"
                                                    min="0"
                                                    max="100"
                                                    value={sliderValue}
                                                    onChange={(e) => setSliderValue(Number(e.target.value))}
                                                    className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-30"
                                                />
                                            </div>
                                        </div>
                                    </div>


                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* 4. LIVE SATELLITE EXPLORER */}
                        <div className="mt-12 grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
                            {/* Left: Satellite Explorer */}
                            <div className="h-full flex flex-col justify-center">
                                <h3 className="text-3xl font-bold font-['Playfair_Display'] mb-4">Live Satellite Explorer</h3>
                                <p className="text-gray-400 mb-8 text-sm leading-relaxed">
                                    Explore near-real-time data layers streamed directly from NASA's GIBS (Global Imagery Browse Services).
                                    Toggle layers like "Active Fires" or "Temperature" using the controls on the map.
                                </p>
                                <div className="rounded-xl overflow-hidden border border-white/5 shadow-2xl relative z-10 flex-1 min-h-[300px]">
                                    <SatelliteMap />
                                </div>
                            </div>

                            {/* Right: Rotating Earth */}
                            <div className="h-full min-h-[400px] flex items-center justify-center relative pt-16">
                                <RotatingEarth className="w-full h-full" />
                            </div>
                        </div>


                    </>
                )}
            </main>
        </div >
    );
};

export default EarthSpacePage;

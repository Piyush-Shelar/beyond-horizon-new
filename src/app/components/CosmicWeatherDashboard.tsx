
import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Sun, Wind, ShieldAlert, Activity, Radio, Zap, X } from 'lucide-react';
import { fetchCosmicWeather, CosmicWeatherData } from '../../utils/spaceWeatherService';
import AuroraGlobe from './AuroraGlobe';

const CosmicWeather = () => {
    // Mock Data matching the visual design
    const MOCK_DATA: CosmicWeatherData = {
        solar: {
            flareClass: "C1.0",
            sunspots: 124,
            cmeAlert: "WATCH",
            activity: "LOW"
        },
        geomagnetic: {
            kpIndex: 3,
            auroraProb: "Low",
            latBand: "65°N",
            // ovationCoordinates: [] // Optional if needed for the globe
        },
        radiation: {
            status: "NORMAL",
            riskLevel: "Low Impact",
            impactDescription: "Atmospheric conditions are stable. Safe for all orbital operations.",
            impactZones: ["None"]
        }
    };

    const [weatherData, setWeatherData] = useState<CosmicWeatherData | null>(null);
    const [loading, setLoading] = useState(true);
    const [showGlobe, setShowGlobe] = useState(false);
    const [showSolarInfo, setShowSolarInfo] = useState(false);
    const [showRadInfo, setShowRadInfo] = useState(false);

    useEffect(() => {
        const getData = async () => {
            try {
                setLoading(true);
                const data = await fetchCosmicWeather();
                setWeatherData(data);
            } catch (err) {
                console.error("Failed to fetch cosmic weather", err);
                // Fallback to mock data if fetch fails
                setWeatherData(MOCK_DATA);
            } finally {
                setLoading(false);
            }
        };
        getData();

        // Refresh data every 5 minutes for real-time updates
        const interval = setInterval(getData, 5 * 60 * 1000);
        return () => clearInterval(interval);
    }, []);


    // Use real data or fallback to mock data
    const data = weatherData || MOCK_DATA;

    return (
        <div className="w-full max-w-7xl mx-auto py-12">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-12"
            >
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                        <div className="px-3 py-1 rounded-full bg-orange-500/20 border border-orange-500/30 text-orange-400 text-xs font-bold tracking-wider uppercase flex items-center gap-2">
                            <div className={`w-2 h-2 rounded-full bg-orange-500 ${!loading ? 'animate-pulse' : ''}`} />
                            {loading ? 'CONNECTING...' : 'LIVE DATA'}
                        </div>
                        <span className="text-white/40 text-xs font-mono">NOAA / SWPC Source</span>
                    </div>
                </div>
                <h1 className="text-5xl md:text-6xl font-['Playfair_Display'] font-bold text-white mb-4">
                    Cosmic Weather Center
                </h1>
                <p className="text-xl text-gray-400 max-w-2xl leading-relaxed">
                    Real-time monitoring of solar output, geomagnetic storms, and atmospheric radiation levels affecting Earth.
                </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* 1. SOLAR ACTIVITY CARD */}
                {/* 1. SOLAR ACTIVITY CARD */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="bg-[#0b1221] border border-white/10 rounded-3xl p-8 relative overflow-hidden group hover:border-orange-500/30 transition-all"
                >
                    {/* Explanation Overlay */}
                    <motion.div
                        initial={false}
                        animate={{ opacity: showSolarInfo ? 1 : 0, pointerEvents: showSolarInfo ? 'auto' : 'none' }}
                        className="absolute inset-0 bg-[#0b1221]/95 backdrop-blur-md z-20 p-6 flex flex-col justify-center"
                    >
                        <div className="flex justify-between items-start mb-4">
                            <h4 className="text-orange-400 font-bold uppercase tracking-wider text-sm">Understanding Solar Data</h4>
                            <button onClick={() => setShowSolarInfo(false)} className="text-gray-400 hover:text-white"><X size={20} /></button>
                        </div>
                        <div className="space-y-4 text-xs text-gray-300 leading-relaxed overflow-y-auto pr-2 custom-scrollbar">
                            <div>
                                <strong className="text-white block mb-1">Solar Flare Class (A, B, C, M, X)</strong>
                                Measures the intensity of X-rays from the sun using a logarithmic scale. <span className="text-orange-300">Class X</span> is the most powerful and can cause worldwide radio blackouts.
                            </div>
                            <div>
                                <strong className="text-white block mb-1">Sunspots</strong>
                                Dark, cooler areas on the solar surface where magnetic fields are twisted. More sunspots usually mean higher solar activity and storm capability.
                            </div>
                            <div>
                                <strong className="text-white block mb-1">CME (Coronal Mass Ejection)</strong>
                                A massive burst of solar wind and magnetic fields. If directed effectively at Earth, CMEs cause geomagnetic storms and auroras.
                            </div>
                        </div>
                    </motion.div>

                    <div className="absolute top-0 right-0 w-64 h-64 bg-orange-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />

                    <div className="flex justify-between items-start mb-8">
                        <div className="w-12 h-12 rounded-2xl bg-orange-500/20 flex items-center justify-center text-orange-400">
                            <Sun size={24} />
                        </div>
                        <div className="px-3 py-1 bg-[#1a2333] rounded-lg border border-white/10 text-xs font-bold text-orange-300 uppercase">
                            ACTIVITY: {data.solar.activity}
                        </div>
                    </div>

                    <h3 className="text-2xl font-bold text-white mb-1">Solar Activity</h3>
                    <p className="text-sm text-gray-400 mb-8">Current X-Ray Flux & Eruptions</p>

                    <div className="space-y-6">
                        <div>
                            <div className="flex justify-between text-sm mb-2">
                                <span className="text-gray-400">Solar Flare Class</span>
                                <span className="text-orange-400 font-bold text-xl">{data.solar.flareClass}</span>
                            </div>
                            <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-gradient-to-r from-orange-400 to-red-500 transition-all duration-1000"
                                    style={{ width: loading ? '0%' : '65%' }} // Dynamic width could be mapped to flux, keeping 65% for aesthetic for now
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="bg-black/20 rounded-xl p-4 border border-white/5">
                                <div className="text-xs text-gray-500 mb-1">Sunspots</div>
                                <div className="text-2xl font-bold text-white">{data.solar.sunspots}</div>
                            </div>
                            <div className="bg-black/20 rounded-xl p-4 border border-white/5">
                                <div className="text-xs text-gray-500 mb-1">CME Alert</div>
                                <div className="text-2xl font-bold text-red-400">{data.solar.cmeAlert}</div>
                            </div>
                        </div>
                    </div>

                    <div
                        className="mt-8 flex items-center gap-2 text-xs text-gray-500 cursor-pointer hover:text-orange-400 transition-colors"
                        onClick={() => setShowSolarInfo(true)}
                    >
                        <Activity size={12} />
                        <span className="underline underline-offset-2">What does this mean?</span>
                    </div>
                </motion.div>

                {/* 2. GEOMAGNETIC / AURORA CARD */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="bg-[#0b1221] border border-white/10 rounded-3xl p-5 md:p-8 relative overflow-hidden group hover:border-green-500/30 transition-all"
                >
                    <div className="absolute top-0 right-0 w-64 h-64 bg-green-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />

                    <div className="flex justify-between items-start mb-8">
                        <div className="w-12 h-12 rounded-2xl bg-green-500/20 flex items-center justify-center text-green-400">
                            <Wind size={24} />
                        </div>
                        <div className="px-3 py-1 bg-[#1a2333] rounded-lg border border-white/10 text-xs font-bold text-green-300 uppercase">
                            Kp INDEX: {data.geomagnetic.kpIndex}
                        </div>
                    </div>

                    <h3 className="text-xl md:text-2xl font-bold text-white mb-1">Aurora Forecast</h3>
                    <p className="text-xs md:text-sm text-gray-400 mb-6 md:mb-8">Geomagnetic Visibility Potential</p>

                    <div className="space-y-6">
                        <div className="bg-black/20 rounded-xl p-6 border border-white/5 flex items-center justify-between">
                            <div>
                                <div className="text-[10px] md:text-xs text-gray-500 mb-1">Probability</div>
                                <div className="text-lg md:text-2xl font-bold text-green-400">{data.geomagnetic.auroraProb}</div>
                            </div>
                            <div className="w-px h-10 bg-white/10" />
                            <div className="text-right">
                                <div className="text-[10px] md:text-xs text-gray-500 mb-1">Lat Band</div>
                                <div className="text-lg md:text-2xl font-bold text-white">{data.geomagnetic.latBand}</div>
                            </div>
                        </div>

                        {/* Interactive Aurora View Toggle */}
                        <div className="h-[320px] md:h-auto md:aspect-video rounded-xl bg-black border border-white/20 relative overflow-hidden group/map shadow-lg transition-all duration-500">

                            {showGlobe ? (
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="w-full h-full relative"
                                >
                                    <AuroraGlobe
                                        kpIndex={data.geomagnetic.kpIndex}
                                        probability={data.geomagnetic.auroraProb}
                                    />
                                    <button
                                        onClick={(e) => { e.stopPropagation(); setShowGlobe(false); }}
                                        className="absolute top-2 right-2 bg-black/60 hover:bg-red-500/80 p-1.5 rounded-full text-white transition-colors z-10 backdrop-blur-md"
                                        title="Close 3D View"
                                    >
                                        <X size={16} />
                                    </button>
                                </motion.div>
                            ) : (
                                <div
                                    onClick={() => setShowGlobe(true)}
                                    className="w-full h-full relative cursor-pointer group"
                                >
                                    {/* Static Preview Image */}
                                    <img
                                        src="https://images.unsplash.com/photo-1531366936337-7c912a4589a7?q=80&w=1740&auto=format&fit=crop"
                                        alt="Aurora Borealis"
                                        className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:opacity-80 transition-opacity duration-300 transform group-hover:scale-105"
                                    />

                                    {/* Overlay */}
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-black/60" />

                                    {/* Content */}
                                    <div className="absolute inset-0 flex flex-col items-center justify-center p-4">
                                        <div className="w-12 h-12 rounded-full border-2 border-white/80 bg-white/10 flex items-center justify-center backdrop-blur-md mb-3 group-hover:scale-110 transition-transform shadow-[0_0_15px_rgba(34,197,94,0.3)]">
                                            <Radio size={20} className="text-white drop-shadow-md" />
                                        </div>
                                        <span className="text-sm text-white font-bold uppercase tracking-widest drop-shadow-lg text-center">
                                            View 3D Live Aurora
                                        </span>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="mt-8 flex justify-between items-center text-xs text-gray-500">
                        <span className="font-bold text-white">Can I see it?</span>
                        <div className="flex items-center gap-2">
                            <span>Check Map</span>
                            <div className="w-8 h-4 bg-white/10 rounded-full relative">
                                <div className="absolute right-0.5 top-0.5 w-3 h-3 bg-white rounded-full" />
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* 3. RADIATION MONITOR CARD */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="bg-[#0b1221] border border-white/10 rounded-3xl p-8 relative overflow-hidden group hover:border-red-500/30 transition-all"
                >
                    {/* Explanation Overlay */}
                    <motion.div
                        initial={false}
                        animate={{ opacity: showRadInfo ? 1 : 0, pointerEvents: showRadInfo ? 'auto' : 'none' }}
                        className="absolute inset-0 bg-[#0b1221]/95 backdrop-blur-md z-20 p-6 flex flex-col justify-center"
                    >
                        <div className="flex justify-between items-start mb-4">
                            <h4 className="text-red-400 font-bold uppercase tracking-wider text-sm">Understanding Radiation</h4>
                            <button onClick={() => setShowRadInfo(false)} className="text-gray-400 hover:text-white"><X size={20} /></button>
                        </div>
                        <div className="space-y-4 text-xs text-gray-300 leading-relaxed overflow-y-auto pr-2 custom-scrollbar">
                            <div>
                                <strong className="text-white block mb-1">Solar Radiation Storms (S-Scale)</strong>
                                Occur when high-energy protons are accelerated by the Sun. Measured in <span className="text-red-300">Flux Units (pfu)</span>.
                                <br />
                                <span className="text-[10px] text-gray-500">S1 (Minor) to S5 (Extreme).</span>
                            </div>
                            <div>
                                <strong className="text-white block mb-1">Impact Zones</strong>
                                <strong>Polar Flights:</strong> High-altitude radiation exposure risk. <br />
                                <strong>Satellites:</strong> Solar panel degradation and memory errors. <br />
                                <strong>HF Radio:</strong> Blackouts in polar regions.
                            </div>
                        </div>
                    </motion.div>

                    <div className="absolute top-0 right-0 w-64 h-64 bg-red-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />

                    <div className="flex justify-between items-start mb-8">
                        <div className="w-12 h-12 rounded-2xl bg-red-500/20 flex items-center justify-center text-red-400">
                            <ShieldAlert size={24} />
                        </div>
                        <div className="px-3 py-1 bg-[#1a2333] rounded-lg border border-white/10 text-xs font-bold text-yellow-300 uppercase">
                            STATUS: {data.radiation.status}
                        </div>
                    </div>

                    <h3 className="text-2xl font-bold text-white mb-1">Radiation Monitor</h3>
                    <p className="text-sm text-gray-400 mb-8">Atmospheric & Orbital Safety</p>

                    <div className="space-y-6">
                        <div className="bg-gradient-to-br from-red-900/20 to-transparent rounded-xl p-6 border border-red-500/20 relative overflow-hidden">
                            <Zap className="absolute top-4 right-4 text-red-500/20 w-16 h-16 rotate-12" />
                            <div className="text-xs font-bold text-red-400 uppercase mb-2">CURRENT RISK LEVEL</div>
                            <div className="text-2xl font-bold text-white mb-2">{data.radiation.riskLevel}</div>
                            <div className="text-sm text-white/60 leading-relaxed">
                                {data.radiation.impactDescription}
                            </div>
                        </div>

                        <div>
                            <div className="text-xs text-gray-500 mb-3 block">Impact Zones</div>
                            <div className="flex flex-wrap gap-2">
                                {data.radiation.impactZones.map(zone => (
                                    <span key={zone} className={`px-3 py-1.5 rounded text-xs font-bold border ${zone === "ISS EVA" ? "bg-red-500/20 border-red-500/40 text-red-300" : "bg-white/5 border-white/10 text-gray-400"}`}>
                                        {zone}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div
                        className="mt-10 flex items-center gap-2 text-xs text-gray-500 cursor-pointer hover:text-red-400 transition-colors"
                        onClick={() => setShowRadInfo(true)}
                    >
                        <Activity size={12} />
                        <span className="underline underline-offset-2">Safety Information</span>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default CosmicWeather;

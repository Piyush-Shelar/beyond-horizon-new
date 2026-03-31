import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useTransform, useSpring } from 'motion/react';
import { missions, Mission } from '../../utils/missionsData';
import { fetchUpcomingLaunches, fetchActiveMissions, fetchHistoricalLaunches } from '../../utils/launchPassService';
import Starfield from '../components/Starfield';
import Loader from '../components/Loader';
import MissionCommanderGroq from '../components/MissionCommanderGroq';
import ARViewer from '../components/ARViewer';
import { X, Calendar, Info, Clock, Flag, ChevronRight, Rocket, Target, Globe, Terminal } from 'lucide-react';

const MissionsPage = ({ onBack }: { onBack: () => void }) => {
    const [selectedMission, setSelectedMission] = useState<Mission | null>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    // Scroll Progress
    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ["start start", "end end"]
    });

    const scaleX = useSpring(scrollYProgress, {
        stiffness: 100,
        damping: 30,
        restDelta: 0.001
    });

    // Data State
    const [historical, setHistorical] = useState<Mission[]>([]);
    const [active, setActive] = useState<Mission[]>([]);
    const [upcoming, setUpcoming] = useState<Mission[]>([]);
    const [loading, setLoading] = useState(true);

    // Commander Aurora State
    const [isCommanderOpen, setIsCommanderOpen] = useState(false);

    useEffect(() => {
        const loadData = async () => {
            setLoading(true);
            try {
                const [up, act, hist] = await Promise.all([
                    fetchUpcomingLaunches(),
                    fetchActiveMissions(),
                    fetchHistoricalLaunches()
                ]);

                // 1. Historical: Merge Static Key Events + Fetched Past Launches
                const staticPast = missions.filter(m => m.status === 'Completed');
                const histFiltered = hist.filter(h => !staticPast.find(s => s.name === h.name));
                // ARRANGE: Oldest missions first
                const mergedHistorical = [...staticPast, ...histFiltered].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

                // 2. Active: Merge Static + Fetched Stations
                const staticActive = missions.filter(m => m.status === 'Active');
                const actFiltered = act.filter(a => !staticActive.find(s => s.name === a.name));
                // ARRANGE: Oldest missions first
                const mergedActive = [...staticActive, ...actFiltered].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

                // 3. Upcoming: Strictly Live API
                // We rely 100% on the liveLaunchService for the upcoming manifest.
                // No static data is merged here to prevent outdated info.
                setUpcoming(up);

                setHistorical(mergedHistorical);
                setActive(mergedActive);
            } catch (error) {
                console.error("Failed to load mission data", error);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, []);

    const groups = [
        { title: "Historical Log", data: historical, color: "green", icon: <Clock className="w-5 h-5" /> },
        { title: "Active Operations", data: active, color: "blue", icon: <Rocket className="w-5 h-5" /> },
        { title: "Launch Manifest", data: upcoming, color: "purple", icon: <Calendar className="w-5 h-5" /> }
    ];

    return (
        <div ref={containerRef} className="min-h-screen bg-[#000814] text-white relative overflow-x-hidden font-['Montserrat'] scroll-smooth selection:bg-blue-500/30">

            {/* Background Elements */}
            <Starfield />

            {/* Floating Background Effects */}
            <div className="fixed inset-0 pointer-events-none z-0">
                <motion.div
                    style={{ y: useTransform(scrollYProgress, [0, 1], [0, -300]) }}
                    className="absolute top-[20%] left-[10%] w-64 h-64 bg-blue-500/5 rounded-full blur-[100px]"
                />
                <motion.div
                    style={{ y: useTransform(scrollYProgress, [0, 1], [0, -600]) }}
                    className="absolute top-[60%] right-[15%] w-96 h-96 bg-purple-500/5 rounded-full blur-[120px]"
                />
                <motion.div
                    style={{ y: useTransform(scrollYProgress, [0, 1], [0, -1000]) }}
                    className="absolute top-[120%] left-[20%] w-80 h-80 bg-green-500/5 rounded-full blur-[100px]"
                />
            </div>

            {/* Scroll Progress Bar */}
            <motion.div
                className="fixed top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-green-500 origin-left z-[60]"
                style={{ scaleX }}
            />

            {/* Header */}
            <header className="relative z-[50] p-6 flex items-center justify-between backdrop-blur-xl bg-[#000814]/60 border-b border-white/5 sticky top-0 shadow-2xl">
                <div className="flex items-center gap-6">
                    <button
                        onClick={onBack}
                        className="hover:bg-white/10 p-3 rounded-2xl transition-all duration-300 group border border-white/5"
                        aria-label="Back to Dashboard"
                    >
                        <X className="w-6 h-6 group-hover:rotate-90 transition-transform" />
                    </button>
                    <div>
                        <h1 className="text-3xl font-['Playfair_Display'] font-bold tracking-tight bg-gradient-to-r from-white via-blue-200 to-white bg-clip-text text-transparent">
                            Mission Timeline
                        </h1>
                        <p className="text-[10px] text-blue-400 font-black tracking-[0.3em] uppercase opacity-70">
                            Chronicles of Humanity in Space
                        </p>
                    </div>
                </div>
            </header >

            {/* Main Timeline Scroll Area */}
            {loading ? (
                <div className="flex items-center justify-center h-[calc(100vh-150px)]">
                    <Loader />
                </div>
            ) : (
                <main className="relative z-10 container mx-auto px-4 py-16 md:py-32 max-w-6xl">
                    <div className="relative">
                        {/* Central Glow Line */}
                        <div className="absolute left-6 md:left-1/2 top-0 bottom-0 w-[1px] bg-gradient-to-b from-transparent via-blue-500/20 to-transparent md:-translate-x-1/2" />

                        <div className="space-y-40">
                            {groups.map((group) => (
                                <div key={group.title} className="relative">
                                    {/* Group Header */}
                                    <div className="flex items-center justify-start md:justify-center mb-20 relative">
                                        <motion.div
                                            initial={{ opacity: 0, y: 20 }}
                                            whileInView={{ opacity: 1, y: 0 }}
                                            viewport={{ once: true }}
                                            className={`
                                                flex items-center gap-3 px-8 py-3 rounded-full border backdrop-blur-2xl text-sm font-black uppercase tracking-[0.2em] z-20 shadow-[0_0_50px_rgba(0,0,0,0.5)]
                                                ${group.color === 'green' ? 'bg-green-950/30 border-green-500/30 text-green-400 shadow-green-500/5' :
                                                    group.color === 'blue' ? 'bg-blue-950/30 border-blue-500/30 text-blue-400 shadow-blue-500/5' :
                                                        'bg-purple-950/30 border-purple-500/30 text-purple-400 shadow-purple-500/5'}
                                            `}
                                        >
                                            {group.icon}
                                            {group.title}
                                        </motion.div>
                                    </div>

                                    <div className="space-y-20">
                                        {group.data.length > 0 ? group.data.map((mission, index) => {
                                            const isEven = index % 2 === 0;

                                            return (
                                                <div key={mission.id} id={mission.name} className="relative">
                                                    <motion.div
                                                        initial={{ opacity: 0, y: 40 }}
                                                        whileInView={{ opacity: 1, y: 0 }}
                                                        viewport={{ once: true, margin: "-20px" }}
                                                        transition={{ duration: 0.9, ease: [0.2, 0.65, 0.3, 0.9] }}
                                                        className={`flex flex-col md:flex-row items-center gap-8 md:gap-20 relative ${isEven ? 'md:flex-row-reverse' : ''}`}
                                                    >
                                                        {/* Timeline Connector Dot */}
                                                        <div className="absolute left-6 md:left-1/2 -translate-x-1/2 flex items-center justify-center z-20">
                                                            <motion.div
                                                                whileHover={{ scale: 1.5 }}
                                                                className={`
                                                                    w-5 h-5 rounded-full border-4 border-[#000814] transition-all duration-500
                                                                    ${mission.status === 'Completed' ? 'bg-green-500 shadow-[0_0_20px_rgba(34,197,94,0.4)]' :
                                                                        mission.status === 'Active' ? 'bg-blue-500 shadow-[0_0_20px_rgba(59,130,246,0.4)]' :
                                                                            'bg-purple-500 shadow-[0_0_20px_rgba(168,85,247,0.4)] animate-pulse'}
                                                                `}
                                                            />
                                                            {/* Year Label near Dot */}
                                                            <div className={`absolute hidden md:block text-[10px] font-bold text-white/30 whitespace-nowrap tracking-widest ${isEven ? 'left-8' : 'right-8'}`}>
                                                                {new Date(mission.date).getFullYear()}
                                                            </div>
                                                        </div>

                                                        {/* Content Side */}
                                                        <div className="flex-1 w-full pl-16 md:pl-0">
                                                            <motion.div
                                                                onClick={() => setSelectedMission(mission)}
                                                                whileHover={{ y: -5, scale: 1.01 }}
                                                                className={`
                                                                    group relative p-8 rounded-[2rem] border border-white/5 backdrop-blur-2xl
                                                                    bg-gradient-to-br from-[#0b1221]/90 to-[#050a14]/90
                                                                    hover:border-white/20 transition-all duration-500 cursor-pointer 
                                                                    shadow-[0_20px_50px_rgba(0,0,0,0.3)] hover:shadow-blue-500/10
                                                                    overflow-hidden
                                                                `}
                                                            >
                                                                {/* Decorative Glow */}
                                                                <div className="absolute -top-24 -right-24 w-48 h-48 bg-blue-500/5 blur-[80px] group-hover:bg-blue-500/10 transition-all duration-700" />

                                                                <div className="flex flex-col sm:flex-row gap-8 items-center sm:items-start relative z-10">
                                                                    {/* Image Container */}
                                                                    <div className="w-full sm:w-32 h-32 rounded-2xl overflow-hidden flex-shrink-0 border border-white/5 shadow-inner">
                                                                        <img
                                                                            src={mission.image}
                                                                            alt={mission.name}
                                                                            onError={(e) => {
                                                                                (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?q=80&w=2000&auto=format&fit=crop';
                                                                            }}
                                                                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                                                                        />
                                                                    </div>

                                                                    <div className="flex-1 min-w-0 text-center sm:text-left">
                                                                        <div className="flex items-center justify-center sm:justify-between mb-3">
                                                                            <span className={`text-[10px] font-black uppercase tracking-[0.2em] px-3 py-1 rounded-full border ${mission.status === 'Completed' ? 'text-green-400 border-green-500/20 bg-green-500/5' :
                                                                                mission.status === 'Active' ? 'text-blue-400 border-blue-500/20 bg-blue-500/5' :
                                                                                    'text-purple-400 border-purple-500/20 bg-purple-500/5'
                                                                                }`}>
                                                                                {mission.status}
                                                                            </span>
                                                                            <span className="text-white/20 text-xs font-mono block whitespace-nowrap ml-3 md:ml-0">
                                                                                {new Date(mission.date).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}
                                                                            </span>
                                                                        </div>

                                                                        <h3 className="text-2xl font-bold font-['Playfair_Display'] text-white mb-2 group-hover:text-blue-300 transition-colors">
                                                                            {mission.name}
                                                                        </h3>

                                                                        <div className="flex items-center justify-center sm:justify-start gap-2 text-xs text-white/50 mb-4 font-medium">
                                                                            <Flag className="w-3.5 h-3.5 text-blue-400" />
                                                                            <span>{mission.agency}</span>
                                                                        </div>

                                                                        <p className="text-sm text-gray-400 line-clamp-2 leading-relaxed font-light">
                                                                            {mission.summary}
                                                                        </p>
                                                                    </div>
                                                                </div>

                                                                {/* Hover Arrow */}
                                                                <div className="absolute bottom-6 right-8 opacity-0 group-hover:opacity-100 group-hover:translate-x-2 transition-all duration-500">
                                                                    <ChevronRight className="w-6 h-6 text-blue-400" />
                                                                </div>
                                                            </motion.div>
                                                        </div>

                                                        {/* Empty Side for Balance */}
                                                        <div className="flex-1 hidden md:block" />
                                                    </motion.div>
                                                </div>
                                            );
                                        }) : (
                                            <div className="text-center py-20 bg-white/5 rounded-[3rem] border border-white/5 backdrop-blur-md">
                                                <div className="text-blue-400/50 mb-4 flex justify-center">
                                                    <Globe className="w-12 h-12 stroke-[1px] animate-pulse" />
                                                </div>
                                                <h4 className="text-white/60 font-bold mb-2">Synchronizing Data</h4>
                                                <p className="text-white/30 text-xs max-w-xs mx-auto">The live satellite feed is currently refreshing. Archival data remains available below.</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </main>
            )}

            {/* Detail Modal Overlay */}
            <AnimatePresence>
                {selectedMission && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8 bg-black/95 backdrop-blur-xl"
                        onClick={() => setSelectedMission(null)}
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0, rotateX: 10 }}
                            animate={{ scale: 1, opacity: 1, rotateX: 0 }}
                            exit={{ scale: 0.9, opacity: 0, rotateX: 10 }}
                            onClick={(e) => e.stopPropagation()}
                            className="bg-[#050a14] w-full max-w-6xl max-h-[90vh] overflow-hidden rounded-[3rem] border border-white/10 shadow-[0_0_100px_rgba(0,0,0,1)] relative flex flex-col md:flex-row"
                        >
                            {/* Left Side: Visuals */}
                            <div className="md:w-[45%] h-64 md:h-auto relative">
                                <img
                                    src={selectedMission.image}
                                    alt={selectedMission.name}
                                    className="w-full h-full object-cover"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-transparent via-[#050a14]/20 to-[#050a14]" />

                                {/* Close Button Mobile */}
                                <button
                                    onClick={() => setSelectedMission(null)}
                                    className="md:hidden absolute top-6 right-6 bg-black/50 p-3 rounded-full backdrop-blur-md border border-white/10"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            {/* Right Side: Info */}
                            <div className="flex-1 overflow-y-auto p-8 md:p-16 custom-scrollbar">
                                <header className="mb-12">
                                    <div className="flex flex-wrap items-center gap-4 mb-6">
                                        <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border
                                            ${selectedMission.status === 'Completed' ? 'bg-green-500/10 border-green-500/30 text-green-400' :
                                                selectedMission.status === 'Active' ? 'bg-blue-500/10 border-blue-500/30 text-blue-400' :
                                                    'bg-purple-500/10 border-purple-500/30 text-purple-400'}
                                        `}>
                                            {selectedMission.status}
                                        </span>
                                        <span className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-[10px] font-black text-white/60 tracking-widest uppercase">
                                            <Flag className="w-3 h-3 text-blue-400" /> {selectedMission.agency}
                                        </span>
                                    </div>

                                    <h2 className="text-4xl md:text-6xl font-['Playfair_Display'] font-bold text-white mb-6 leading-tight tracking-tight">
                                        {selectedMission.name}
                                    </h2>

                                    <div className="flex items-center gap-4 text-white/40 font-mono text-sm tracking-widest">
                                        <Calendar className="w-4 h-4 text-blue-400" />
                                        {new Date(selectedMission.date).toLocaleDateString(undefined, {
                                            day: 'numeric',
                                            month: 'long',
                                            year: 'numeric'
                                        })}
                                    </div>
                                </header>

                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
                                    <section className="space-y-12">
                                        <div>
                                            <h3 className="text-xs font-black text-blue-400 uppercase tracking-[0.3em] mb-6 flex items-center gap-3">
                                                <Info className="w-4 h-4" /> Mission Brief
                                            </h3>
                                            <p className="text-gray-300 leading-relaxed text-lg font-light">
                                                {selectedMission.details}
                                            </p>
                                        </div>

                                        <div className="grid grid-cols-2 gap-8 p-8 rounded-3xl bg-white/5 border border-white/5">
                                            <div>
                                                <div className="text-[10px] text-white/30 font-black uppercase tracking-widest mb-2 flex items-center gap-2">
                                                    <Target className="w-3 h-3 text-purple-400" /> Destination
                                                </div>
                                                <div className="text-base font-medium text-white">{selectedMission.destination}</div>
                                            </div>
                                            <div>
                                                <div className="text-[10px] text-white/30 font-black uppercase tracking-widest mb-2 flex items-center gap-2">
                                                    <Globe className="w-3 h-3 text-green-400" /> Launch Site
                                                </div>
                                                <div className="text-base font-medium text-white">{selectedMission.launchSite}</div>
                                            </div>
                                        </div>
                                    </section>

                                    <section>
                                        <h3 className="text-xs font-black text-purple-400 uppercase tracking-[0.3em] mb-8 flex items-center gap-3">
                                            <Clock className="w-4 h-4" /> Key Milestones
                                        </h3>
                                        <div className="space-y-8 relative before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-[1px] before:bg-white/10">
                                            {selectedMission.milestones?.map((milestone, idx) => (
                                                <motion.div
                                                    initial={{ opacity: 0, x: -10 }}
                                                    animate={{ opacity: 1, x: 0 }}
                                                    transition={{ delay: idx * 0.08 }}
                                                    key={idx}
                                                    className="relative pl-10"
                                                >
                                                    <div className="absolute left-0 top-1.5 w-[22px] h-[22px] rounded-full bg-[#050a14] border border-blue-500/50 flex items-center justify-center">
                                                        <div className="w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.8)]" />
                                                    </div>
                                                    <div className="text-[10px] text-blue-400/60 font-mono mb-1 tracking-widest">{milestone.date}</div>
                                                    <div className="text-white font-semibold text-lg">{milestone.title}</div>
                                                </motion.div>
                                            ))}
                                        </div>
                                    </section>

                                    {/* AR Viewer Section */}
                                    <section className="col-span-full mt-8 pt-8 border-t border-white/5">
                                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                                            <div>
                                                <h3 className="text-xs font-black text-cyan-400 uppercase tracking-[0.3em] mb-2 flex items-center gap-3">
                                                    <Globe className="w-4 h-4" /> Augmented Reality
                                                </h3>
                                                <p className="text-sm text-gray-400 max-w-md">
                                                    Place this mission object on any real-world surface using your device's camera.
                                                </p>
                                            </div>
                                            <ARViewer mission={selectedMission} />
                                        </div>
                                    </section>
                                </div>
                            </div>

                            {/* Close Button Desktop */}
                            <button
                                onClick={() => setSelectedMission(null)}
                                className="hidden md:flex absolute top-10 right-10 bg-white/5 hover:bg-white/10 p-4 rounded-full backdrop-blur-xl border border-white/10 transition-all duration-300 group z-50"
                            >
                                <X className="w-6 h-6 group-hover:rotate-90 transition-transform" />
                            </button>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Mission Commander Aurora Widget (Z-Index High) */}
            <AnimatePresence>
                {isCommanderOpen && (
                    <MissionCommanderGroq
                        telemetry={{
                            activeCount: active.length,
                            historicalCount: historical.length,
                            upcomingCount: upcoming.length
                        }}
                        onNavigate={(target) => {
                            // Fuzzy search for mission
                            const allMissions = [...upcoming, ...active, ...historical];
                            const match = allMissions.find(m => m.name.toLowerCase().includes(target.toLowerCase()) || m.id.toLowerCase().includes(target.toLowerCase()));

                            if (match) {
                                const element = document.getElementById(match.name);
                                if (element) {
                                    element.scrollIntoView({ behavior: 'smooth', block: 'center' });
                                    // Highlight temporarily
                                    element.style.transition = 'all 0.5s';
                                    element.style.transform = 'scale(1.05)';
                                    setTimeout(() => element.style.transform = 'scale(1)', 1000);
                                }
                            }
                        }}
                        onClose={() => setIsCommanderOpen(false)}
                    />
                )}
            </AnimatePresence>

            {/* Commander Toggle FAB */}
            <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setIsCommanderOpen(!isCommanderOpen)}
                className={`
                    fixed bottom-6 right-6 z-[50] p-4 rounded-full shadow-2xl backdrop-blur-xl border transition-all duration-500
                    ${isCommanderOpen
                        ? 'bg-green-500 text-black border-green-400 shadow-[0_0_30px_rgba(34,197,94,0.5)]'
                        : 'bg-[#000814]/80 text-green-500 border-green-500/30 hover:border-green-500 hover:shadow-[0_0_20px_rgba(34,197,94,0.3)]'}
                `}
                title="Mission Commander Link"
            >
                <Terminal className="w-6 h-6" />
            </motion.button>

        </div >
    );
};

export default MissionsPage;

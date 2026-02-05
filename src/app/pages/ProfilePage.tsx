
import { motion } from 'motion/react';
import Starfield from '../components/Starfield';
import {
    X, MapPin, Calendar, Clock, Settings,
    LogOut, Target, Navigation
} from 'lucide-react';
import * as Avatar from '@radix-ui/react-avatar';
import * as Progress from '@radix-ui/react-progress';
import SocialCard from '../components/SocialCard';
import { supabase } from '../../lib/supabaseClient';
import { getUserProgress, calculateAchievements, calculateTotalXP, getLevelInfo } from '../../utils/educationData';
import { useState, useEffect } from 'react';

const ProfilePage = ({ onBack, onLogout, session }: { onBack: () => void, onLogout: () => void, session?: any }) => {
    const [progress, setProgress] = useState<any[]>([]);
    const [achievements, setAchievements] = useState<any[]>([]);
    const [xp, setXp] = useState(0);

    // Initialize with session data if available for instant load
    const [userProfile, setUserProfile] = useState({
        name: session?.user?.user_metadata?.full_name || 'Astronaut',
        rank: 'Cadet Level 1',
        avatar: session?.user?.user_metadata?.avatar_url || '',
        location: 'Deep Space Network'
    });

    useEffect(() => {
        const init = async () => {
            const user = session?.user || (await supabase.auth.getUser()).data.user;

            if (user) {
                // Determine initial values to prevent flicker if session wasn't passed or to confirm latest
                let currentName = user.user_metadata?.full_name || 'Astronaut';
                let currentAvatar = user.user_metadata?.avatar_url || '';

                // Parallel fetch for speed
                const [p, profileResult] = await Promise.all([
                    getUserProgress(user.id),
                    supabase.from('profiles').select('*').eq('id', user.id).single()
                ]);

                setProgress(p);
                setAchievements(calculateAchievements(p));

                // Calculate XP
                const totalXP = calculateTotalXP(p);
                setXp(totalXP);
                const { currentRank } = getLevelInfo(totalXP);

                // Update Profile if DB has more recent info
                const profile = profileResult.data;
                if (profile) {
                    if (profile.full_name) currentName = profile.full_name;
                    if (profile.avatar_url) currentAvatar = profile.avatar_url;
                }

                setUserProfile(prev => ({
                    ...prev,
                    name: currentName,
                    avatar: currentAvatar,
                    rank: currentRank
                }));

                if (navigator.geolocation) {
                    navigator.geolocation.getCurrentPosition(async (pos) => {
                        try {
                            const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${pos.coords.latitude}&lon=${pos.coords.longitude}`);
                            const data = await res.json();
                            const locName = data.address?.city || data.address?.town || data.address?.village || data.display_name?.split(',')[0] || 'Earth Orbit';
                            setUserProfile(prev => ({ ...prev, location: locName }));
                        } catch (e) {
                            console.error("Loc error", e);
                        }
                    });
                }
            }
        };
        init();
    }, [session]);

    const missionsCompleted = progress.filter(p => p.type === 'module').length;
    const quizzesAced = progress.filter(p => p.type === 'quiz' && p.score === p.max_score).length;

    const { nextLevelXP, levelProgress } = getLevelInfo(xp);

    return (
        <div className="min-h-screen bg-[#000814] text-white relative overflow-hidden font-['Montserrat'] selection:bg-blue-500/30">
            {/* Background Atmosphere */}
            <Starfield />

            {/* Navbar */}
            <nav className="relative z-20 flex items-center justify-between px-8 py-6 backdrop-blur-md bg-black/20 border-b border-white/5 sticky top-0">
                <div className="flex items-center gap-4">
                    <button onClick={onBack} className="p-2 hover:bg-white/10 rounded-full transition-colors group">
                        <X className="w-6 h-6 text-gray-400 group-hover:text-white group-hover:rotate-90 transition-all" />
                    </button>
                    <div>
                        <h1 className="text-2xl font-['Playfair_Display'] font-bold text-white">
                            Command Center
                        </h1>
                        <p className="text-xs text-gray-400 tracking-widest uppercase">Astronaut Profile</p>
                    </div>
                </div>
                <button onClick={onLogout} className="flex items-center gap-2 px-4 py-2 rounded-full border border-red-500/30 hover:bg-red-500/10 text-red-400 text-xs font-bold uppercase tracking-wider transition-all">
                    <LogOut size={14} /> Logout
                </button>
            </nav>

            <main className="relative z-10 container mx-auto px-4 py-12 max-w-6xl">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                    {/* LEFT COLUMN: IDENTITY */}
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="space-y-6"
                    >
                        {/* Profile Card */}
                        <div className="bg-[#0F1623]/80 backdrop-blur-xl border border-white/10 p-8 rounded-3xl relative overflow-hidden group">
                            <div className="absolute inset-0 bg-gradient-to-b from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                            <div className="relative z-10 flex flex-col items-center text-center">
                                <Avatar.Root className="w-32 h-32 rounded-full border-4 border-[#0F1623] shadow-[0_0_20px_rgba(59,130,246,0.5)] mb-6 overflow-hidden relative">
                                    <Avatar.Image
                                        src={userProfile.avatar}
                                        className="w-full h-full object-cover"
                                    />
                                    <Avatar.Fallback className="w-full h-full bg-blue-900 flex items-center justify-center text-2xl font-bold">
                                        {userProfile.name.charAt(0)}
                                    </Avatar.Fallback>
                                    <div className="absolute inset-0 ring-1 ring-white/20 rounded-full" />
                                </Avatar.Root>

                                <div className="mb-6">
                                    <h2 className="text-2xl font-bold font-['Playfair_Display'] mb-1">{userProfile.name}</h2>
                                    <p className="text-blue-400 font-mono text-sm uppercase tracking-widest">{userProfile.rank}</p>
                                </div>

                                {/* Location Widget */}
                                <div className="w-full bg-white/5 rounded-2xl p-4 flex items-center gap-3 backdrop-blur-sm border border-white/5 cursor-pointer hover:bg-white/10 transition-colors">
                                    <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400">
                                        <MapPin size={18} />
                                    </div>
                                    <div className="text-left flex-1">
                                        <p className="text-[10px] text-gray-400 uppercase font-bold">Current Location</p>
                                        <p className="text-sm font-medium">{userProfile.location}</p>
                                    </div>
                                    <Settings size={14} className="text-gray-500" />
                                </div>
                            </div>
                        </div>

                        {/* Quick Stats */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="bg-[#0F1623]/60 border border-white/10 p-4 rounded-2xl text-center">
                                <div className="text-2xl font-bold text-white mb-1">{missionsCompleted}</div>
                                <div className="text-[10px] text-gray-400 uppercase tracking-wider">Missions</div>
                            </div>
                            <div className="bg-[#0F1623]/60 border border-white/10 p-4 rounded-2xl text-center">
                                <div className="text-2xl font-bold text-white mb-1">{quizzesAced}</div>
                                <div className="text-[10px] text-gray-400 uppercase tracking-wider">Quizzes Aced</div>
                            </div>
                        </div>

                        {/* SOCIAL CONNECT CARD */}
                        <div className="flex justify-center mt-6">
                            <SocialCard />
                        </div>

                    </motion.div>


                    {/* RIGHT COLUMN: DASHBOARD */}
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 }}
                        className="lg:col-span-2 space-y-8"
                    >

                        {/* 1. Learning Progress Section */}
                        <section className="bg-[#0F1623]/80 backdrop-blur-xl border border-white/10 p-8 rounded-3xl">
                            <div className="flex items-center justify-between mb-8">
                                <h3 className="text-xl font-bold flex items-center gap-2">
                                    <Target className="text-blue-400" size={20} /> Mission Status
                                </h3>
                                <div className="text-xs font-mono text-gray-400">XP: {xp} / {nextLevelXP}</div>
                            </div>

                            <div className="mb-2 flex justify-between text-xs font-bold uppercase tracking-wider text-gray-500">
                                <span>Level Progress</span>
                                <span>{Math.round(levelProgress)}%</span>
                            </div>
                            <Progress.Root className="h-4 w-full bg-black/40 rounded-full overflow-hidden border border-white/5 mb-8" value={levelProgress}>
                                <Progress.Indicator
                                    className="h-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 shadow-[0_0_15px_rgba(59,130,246,0.6)]"
                                    style={{ transform: `translateX(-${100 - levelProgress}%)` }}
                                />
                            </Progress.Root>

                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                {achievements.map((badge) => (
                                    <div key={badge.id} className={`p-4 rounded-2xl border ${badge.unlocked ? `bg-blue-500/10 border-blue-500/30` : 'bg-black/20 border-white/5 opacity-40'} flex flex-col items-center text-center gap-3 transition-transform hover:scale-105`}>
                                        <div className={`w-12 h-12 rounded-full flex items-center justify-center ${badge.unlocked ? `bg-blue-500/20 text-blue-400` : 'bg-white/5 text-gray-500'}`}>
                                            <badge.icon size={20} />
                                        </div>
                                        <div>
                                            <p className="font-bold text-xs">{badge.title}</p>
                                            <p className="text-[10px] text-gray-400 mt-1">{badge.unlocked ? 'Unlocked' : 'Locked'}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>

                        {/* 2. Saved Events Section */}
                        <section className="bg-[#0F1623]/80 backdrop-blur-xl border border-white/10 p-8 rounded-3xl">
                            <h3 className="text-xl font-bold flex items-center gap-2 mb-6">
                                <Calendar className="text-purple-400" size={20} /> Saved Events
                            </h3>

                            <div className="grid gap-4">
                                {[{ id: 1, title: "ISS Flyover", date: "Jan 18, 2026", time: "19:42", type: "ISS" },
                                { id: 2, title: "Mars Opposition", date: "Jan 23, 2026", time: "22:00", type: "Event" }
                                ].map((event) => (
                                    <div key={event.id} className="group flex items-center gap-4 p-4 rounded-2xl bg-white/5 border border-white/10 hover:border-purple-500/30 hover:bg-white/10 transition-all cursor-pointer">
                                        {/* Date Box */}
                                        <div className="flex flex-col items-center justify-center w-14 h-14 rounded-xl bg-black/40 border border-white/10 text-center">
                                            <span className="text-[10px] text-gray-400 uppercase font-bold">{event.date.split(' ')[0]}</span>
                                            <span className="text-lg font-bold text-white">{event.date.split(' ')[1].replace(',', '')}</span>
                                        </div>

                                        {/* Event Info */}
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-1">
                                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider
                                                    ${event.type === 'ISS' ? 'bg-blue-500/20 text-blue-300' :
                                                        event.type === 'Launch' ? 'bg-orange-500/20 text-orange-300' : 'bg-purple-500/20 text-purple-300'}
                                                `}>
                                                    {event.type}
                                                </span>
                                                <span className="text-xs text-gray-400 flex items-center gap-1">
                                                    <Clock size={10} /> {event.time}
                                                </span>
                                            </div>
                                            <h4 className="font-bold text-lg group-hover:text-purple-300 transition-colors">{event.title}</h4>
                                        </div>

                                        {/* Action */}
                                        <button className="p-2 rounded-full hover:bg-white/10 text-gray-500 hover:text-white transition-colors">
                                            <Navigation size={18} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </section>

                    </motion.div>
                </div>
            </main>
        </div>
    );
};

export default ProfilePage;

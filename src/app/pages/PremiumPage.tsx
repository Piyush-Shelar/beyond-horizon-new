import React from 'react';
import { motion } from 'motion/react';
import { Check, ArrowLeft, Rocket, GraduationCap, Globe, Mail, CreditCard, Box } from 'lucide-react';

const PremiumPage = ({ onBack }: { onBack: () => void }) => {
    return (
        <div className="min-h-screen bg-[#000814] text-white relative overflow-hidden flex flex-col">
            {/* Background Effects */}
            <div className="absolute inset-0 z-0">
                <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-600/20 rounded-full blur-[128px]" />
                <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-600/20 rounded-full blur-[128px]" />
            </div>

            {/* Header */}
            <motion.header
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative z-10 p-8 flex items-center justify-between max-w-7xl mx-auto w-full"
            >
                <div className="flex items-center gap-4">
                    <button
                        onClick={onBack}
                        className="p-3 bg-white/5 border border-white/10 rounded-full hover:bg-white/10 transition-colors group"
                    >
                        <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
                    </button>
                    <h1 className="text-2xl font-['Playfair_Display'] font-bold">Beyond Horizon <span className="text-blue-400">Business</span></h1>
                </div>
            </motion.header>

            {/* Main Content */}
            <main className="relative z-10 flex-1 flex flex-col items-center justify-center p-8 max-w-7xl mx-auto w-full">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center mb-16 max-w-2xl"
                >
                    <h2 className="text-5xl md:text-6xl font-['Playfair_Display'] font-black mb-6 leading-tight">
                        Unlock the <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">Cosmos</span>
                    </h2>
                    <p className="text-xl text-gray-400 font-light">
                        Choose the trajectory that fits your mission. Whether for personal exploration, academic excellence, or commercial intelligence.
                    </p>
                </motion.div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full">
                    {/* 1. PERSONAL TIER */}
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="bg-[#0F1623]/80 backdrop-blur-xl border border-white/10 rounded-[2.5rem] p-8 flex flex-col relative overflow-hidden group hover:border-blue-500/50 transition-colors"
                    >
                        <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
                            <Rocket className="w-32 h-32 text-blue-500" />
                        </div>

                        <div className="relative z-10">
                            <div className="w-14 h-14 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-400 mb-6 border border-blue-500/20">
                                <Rocket className="w-7 h-7" />
                            </div>
                            <h3 className="text-2xl font-bold mb-2">Galactic Explorer</h3>
                            <p className="text-sm text-gray-400 mb-6 uppercase tracking-widest font-bold">Personal & Enthusiast</p>

                            <div className="mb-8">
                                <span className="text-4xl font-bold">$9.99</span>
                                <span className="text-gray-500">/month</span>
                                <div className="text-xs text-gray-500 mt-1">or Free Tier available</div>
                            </div>

                            <div className="space-y-4 mb-8 flex-1">
                                {['Advanced Cosmic Weather', 'High-Res Satellite Tools', 'Ad-Free Experience', '4K Texture Packs', 'Offline Mode'].map((feat, i) => (
                                    <div key={i} className="flex items-center gap-3">
                                        <div className="p-1 rounded-full bg-blue-500/20 text-blue-400"><Check className="w-3 h-3" /></div>
                                        <span className="text-sm text-gray-300">{feat}</span>
                                    </div>
                                ))}
                            </div>

                            <button className="w-full py-4 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white font-bold transition-all shadow-lg shadow-blue-900/40">
                                Start Free Trial
                            </button>
                        </div>
                    </motion.div>

                    {/* 2. SCHOOL TIER */}
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="bg-[#0F1623]/80 backdrop-blur-xl border border-white/10 rounded-[2.5rem] p-8 flex flex-col relative overflow-hidden group hover:border-purple-500/50 transition-colors"
                    >
                        <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
                            <GraduationCap className="w-32 h-32 text-purple-500" />
                        </div>

                        <div className="relative z-10">
                            <div className="w-14 h-14 rounded-2xl bg-purple-500/10 flex items-center justify-center text-purple-400 mb-6 border border-purple-500/20">
                                <GraduationCap className="w-7 h-7" />
                            </div>
                            <h3 className="text-2xl font-bold mb-2">Educational Nexus</h3>
                            <p className="text-sm text-gray-400 mb-6 uppercase tracking-widest font-bold">Schools & Institutions</p>

                            <div className="mb-8">
                                <span className="text-4xl font-bold">Custom</span>
                                <span className="text-gray-500"> Licensing</span>
                                <div className="text-xs text-gray-500 mt-1">Per student / Per campus</div>
                            </div>

                            <div className="space-y-4 mb-8 flex-1">
                                {['Full "Learning Zone" Access', 'Interactive Curriculum', 'Classroom Management', 'Student Progress Analytics', 'Teacher Resources'].map((feat, i) => (
                                    <div key={i} className="flex items-center gap-3">
                                        <div className="p-1 rounded-full bg-purple-500/20 text-purple-400"><Check className="w-3 h-3" /></div>
                                        <span className="text-sm text-gray-300">{feat}</span>
                                    </div>
                                ))}
                            </div>

                            <button className="w-full py-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold transition-all flex items-center justify-center gap-2">
                                <Mail className="w-4 h-4" /> Contact Sales
                            </button>
                        </div>
                    </motion.div>

                    {/* 3. COMMERCIAL TIER */}
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className="bg-[#0F1623]/80 backdrop-blur-xl border border-white/10 rounded-[2.5rem] p-8 flex flex-col relative overflow-hidden group hover:border-green-500/50 transition-colors"
                    >
                        <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
                            <Globe className="w-32 h-32 text-green-500" />
                        </div>

                        <div className="relative z-10">
                            <div className="w-14 h-14 rounded-2xl bg-green-500/10 flex items-center justify-center text-green-400 mb-6 border border-green-500/20">
                                <Box className="w-7 h-7" />
                            </div>
                            <h3 className="text-2xl font-bold mb-2">Data Stream</h3>
                            <p className="text-sm text-gray-400 mb-6 uppercase tracking-widest font-bold">Commercial Enterprise</p>

                            <div className="mb-8">
                                <span className="text-4xl font-bold">API</span>
                                <span className="text-gray-500"> Access</span>
                                <div className="text-xs text-gray-500 mt-1">Usage-based pricing</div>
                            </div>

                            <div className="space-y-4 mb-8 flex-1">
                                {['Real-time Space Weather JSON', 'Curated Mission Data Feeds', 'High-Frequency Updates', 'Enterprise SLA Support', 'Commercial Usage Rights'].map((feat, i) => (
                                    <div key={i} className="flex items-center gap-3">
                                        <div className="p-1 rounded-full bg-green-500/20 text-green-400"><Check className="w-3 h-3" /></div>
                                        <span className="text-sm text-gray-300">{feat}</span>
                                    </div>
                                ))}
                            </div>

                            <button className="w-full py-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold transition-all flex items-center justify-center gap-2">
                                <CreditCard className="w-4 h-4" /> Request API Key
                            </button>
                        </div>
                    </motion.div>

                </div>
            </main>
        </div>
    );
};

export default PremiumPage;

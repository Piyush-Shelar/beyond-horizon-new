import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { modules, quizData, getUserProgress, saveProgress, calculateAchievements, calculateTotalXP, getLevelInfo, syncAchievements } from '../../utils/educationData';
import { missions } from '../../utils/missionsData';
import { supabase } from '../../lib/supabaseClient';
import Starfield from '../components/Starfield';
import SolarSystemLoader from '../components/SolarSystemLoader';
import { X, Play, Award, CheckCircle, ChevronRight, Brain, Lock, Stars, AlertCircle, RefreshCw, Trophy, Rocket, Scan } from 'lucide-react';
import * as Progress from '@radix-ui/react-progress';
import * as Tabs from '@radix-ui/react-tabs';

import SpaceVisionTab from '../components/SpaceVisionTab';
import AstrophysicsProfessor from '../components/AstrophysicsProfessor'; // Import Professor Component
import { fetchLiveSatelliteData } from '../../utils/satelliteService'; // Import Service

const EducationHub = ({ onBack }: { onBack: () => void }) => {
    const [activeTab, setActiveTab] = useState('learn');
    const [progress, setProgress] = useState<any[]>([]);
    const [userId, setUserId] = useState<string | null>(null);

    // Live Satellite Data State
    const [perspective, setPerspective] = useState<'orbit' | 'impact'>('orbit');
    const [liveMetrics, setLiveMetrics] = useState<any | null>(null);
    const [loadingMetrics, setLoadingMetrics] = useState(false);

    // Import service dynamically or assuming it's imported at top
    // functionality to fetch data on item selection

    const fetchProgress = async () => {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
            setUserId(user.id);
            let p = await getUserProgress(user.id);

            // Sync badges to DB
            const hasNew = await syncAchievements(user.id, p);
            if (hasNew) {
                p = await getUserProgress(user.id); // Refresh if new badges saved
            }

            setProgress(p);
        }
    };

    useEffect(() => {
        fetchProgress();
    }, []);

    const dynamicAchievements = calculateAchievements(progress);

    // Unified XP Calculation
    const currentXP = calculateTotalXP(progress);
    const { levelProgress, currentRank } = getLevelInfo(currentXP);

    const [selectedTopic, setSelectedTopic] = useState<any | null>(null);
    const [selectedVisualItem, setSelectedVisualItem] = useState<any | null>(null);
    const [currentSlide, setCurrentSlide] = useState(0);

    const visualSpaceItems = [
        {
            id: 'crops',
            title: 'Crop Monitoring',
            subtitle: 'The Pulse of Global Food Security',
            image: '/src/assets/ndvi_deep_dive.png',
            desc: 'Satellite data has moved beyond simple photography; we are now measuring the "heartbeat" of plants using multi-spectral imaging.',
            scienceTitle: 'NDVI and Beyond',
            scienceDesc: 'By measuring the Normalized Difference Vegetation Index (NDVI), satellites detect how much near-infrared light plants reflect. Healthy plants reflect more of this light than stressed ones.',
            insights: [
                { title: 'Precision Agriculture', text: 'Farmers can now apply water and fertilizer only where needed, reducing waste by up to 30%.' },
                { title: 'Early Warning', text: 'Satellites can detect "invisible" crop stress caused by pests or drought up to two weeks before the human eye can see it on the ground.' },
                { title: 'Yield Prediction', text: 'By analyzing historical growth patterns, AI models can predict harvest volumes months in advance.' }
            ],
            color: 'green',
            cardImage: '/src/assets/crop_front.jpg'
        },
        {
            id: 'disasters',
            title: 'Flood Prediction',
            subtitle: 'Watching the Water Cycle from Space',
            image: '/src/assets/flood_deep_dive.png',
            desc: 'Modern flood management isn\'t just about watching rain; it\'s about monitoring soil saturation and snowmelt from 500 miles above.',
            scienceTitle: 'Synthetic Aperture Radar (SAR)',
            scienceDesc: 'Traditional cameras can\'t see through clouds or at night. SAR bounces microwave signals off the Earth\'s surface, allowing us to map floods even during the heaviest storms.',
            insights: [
                { title: 'Soil Moisture Analysis', text: 'Using sensors like NASA\'s SMAP, we monitor how "full" the ground is. If the soil is saturated, even light rain can trigger a catastrophic flood.' },
                { title: 'Hydrological Modeling', text: 'We use Digital Elevation Models (DEMs) to simulate exactly where water will flow, allowing for surgical evacuations.' },
                { title: 'Automated Change Detection', text: 'Change detection highlights exactly which buildings and roads have been submerged by comparing before/after signatures.' }
            ],
            color: 'blue',
            cardImage: '/src/assets/flood_front.jpg'
        },
        {
            id: 'pollution',
            title: 'Pollution Tracking',
            subtitle: 'Making the Invisible Visible',
            image: '/src/assets/pollution_deep_dive.png',
            desc: 'Satellites like Sentinel-5P are revolutionizing environmental law enforcement by pinpointing methane leaks and nitrogen dioxide plumes in real-time.',
            scienceTitle: 'Greenhouse Gases & Particulates',
            scienceDesc: 'We no longer rely on ground stations that only measure local air. Satellites provide a global heat map of human activity and its atmospheric impact.',
            insights: [
                { title: 'Methane "Super-emitters"', text: 'High-resolution satellites can now trace methane leaks back to a specific valve or pipeline in a remote oil field.' },
                { title: 'Aerosol Tracking', text: 'We track the movement of wildfire smoke and Sahara dust across oceans, proving that "local" pollution is a global problem.' },
                { title: 'Urban Heat Islands', text: 'Thermal infrared sensors show how concrete jungles trap heat, helping city planners design "cool corridors".' }
            ],
            color: 'red',
            cardImage: '/src/assets/pollution_front.jpg'
        }
    ];

    const handleTopicClick = (topic: any) => {
        if (!userId) return;
        setSelectedTopic(topic);
        setCurrentSlide(0);
    };

    const handleCompleteTopic = async () => {
        if (!userId || !selectedTopic) return;
        await saveProgress(userId, selectedTopic.id, 'module');
        const p = await getUserProgress(userId);
        setProgress(p);
        setSelectedTopic(null);
        setCurrentSlide(0);
    };

    // Quiz State
    const [quizLevel, setQuizLevel] = useState<'beginner' | 'intermediate' | 'advanced' | null>(null);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [score, setScore] = useState(0);
    const [showResult, setShowResult] = useState(false);
    const [selectedOption, setSelectedOption] = useState<number | null>(null);
    const [isAnswered, setIsAnswered] = useState(false);

    const handleStartQuiz = (level: 'beginner' | 'intermediate' | 'advanced') => {
        setQuizLevel(level);
        setCurrentQuestionIndex(0);
        setScore(0);
        setShowResult(false);
        setSelectedOption(null);
        setIsAnswered(false);
    };


    // Visual Quiz State
    const [visualQuizActive, setVisualQuizActive] = useState(false);
    const [visualQuizIndex, setVisualQuizIndex] = useState(0);
    const [visualQuizScore, setVisualQuizScore] = useState(0);
    const [visualQuizInput, setVisualQuizInput] = useState('');
    const [visualQuizFeedback, setVisualQuizFeedback] = useState<'correct' | 'incorrect' | null>(null);
    const [randomMissions, setRandomMissions] = useState<any[]>([]);

    const handleStartStartVisualQuiz = () => {
        // Pick 5 random missions
        const shuffled = [...missions].sort(() => 0.5 - Math.random());
        setRandomMissions(shuffled.slice(0, 5));
        setVisualQuizActive(true);
        setVisualQuizIndex(0);
        setVisualQuizScore(0);
        setVisualQuizInput('');
        setVisualQuizFeedback(null);
        setShowResult(false);
    };

    const handleVisualSubmit = () => {
        if (!visualQuizInput.trim()) return;
        const currentMission = randomMissions[visualQuizIndex];
        const inputWords = visualQuizInput.trim().toLowerCase().split(/\s+/);
        const missionNameLower = currentMission.name.toLowerCase();
        // Pass if AT LEAST ONE word from input is found in the mission name
        const isCorrect = inputWords.some(word => word.length > 2 && missionNameLower.includes(word)) || (inputWords.length > 0 && missionNameLower === visualQuizInput.trim().toLowerCase());

        if (isCorrect) {
            setVisualQuizScore(prev => prev + 1);
            setVisualQuizFeedback('correct');
        } else {
            setVisualQuizFeedback('incorrect');
        }
    };

    const handleNextVisual = () => {
        if (visualQuizIndex + 1 < randomMissions.length) {
            setVisualQuizIndex(prev => prev + 1);
            setVisualQuizInput('');
            setVisualQuizFeedback(null);
        } else {
            setShowResult(true);
            saveProgress(userId || '', 'quiz-visual-recon', 'quiz', visualQuizScore, randomMissions.length).then(() => {
                // Refresh progress
                if (userId) getUserProgress(userId).then(setProgress);
            });
        }
    };

    // Handle Enter Key
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (visualQuizActive && !showResult && e.key === 'Enter') {
                if (visualQuizFeedback) {
                    handleNextVisual();
                } else {
                    handleVisualSubmit();
                }
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [visualQuizActive, showResult, visualQuizFeedback, visualQuizInput]);


    const handleAnswerClick = (optionIndex: number, correctIndex: number) => {
        if (isAnswered) return;
        setSelectedOption(optionIndex);
        setIsAnswered(true);
        if (optionIndex === correctIndex) {
            setScore(prev => prev + 1);
        }
    };

    const handleNextQuestion = () => {
        if (!quizLevel) return;
        const totalQuestions = quizData[quizLevel].length;
        if (currentQuestionIndex + 1 < totalQuestions) {
            setCurrentQuestionIndex(prev => prev + 1);
            setSelectedOption(null);
            setIsAnswered(false);
        } else {
            setShowResult(true);
            if (userId && quizLevel) {
                saveProgress(userId, `quiz-${quizLevel}`, 'quiz', score, totalQuestions).then(() => {
                    getUserProgress(userId).then(setProgress);
                });
            }
        }
    };

    const handleQuitQuiz = () => {
        setQuizLevel(null);
        setVisualQuizActive(false);
        setCurrentQuestionIndex(0);
        setScore(0);
        setShowResult(false);
        setSelectedOption(null);
        setIsAnswered(false);
    };

    // Live Data Effect
    useEffect(() => {
        if (selectedVisualItem) {
            setLoadingMetrics(true);
            // Default to Orbit view
            setPerspective('orbit');

            if (['crops', 'disasters', 'pollution'].includes(selectedVisualItem.id)) {
                fetchLiveSatelliteData(selectedVisualItem.id)
                    .then(data => {
                        setLiveMetrics(data);
                        setLoadingMetrics(false);
                    })
                    .catch(() => {
                        setLiveMetrics(null);
                        setLoadingMetrics(false);
                    });
            } else {
                setLiveMetrics(null);
                setLoadingMetrics(false);
            }
        }
    }, [selectedVisualItem]);

    return (
        <div className="min-h-screen bg-[#000814] text-white relative overflow-x-hidden font-['Montserrat'] selection:bg-purple-500/30">

            {/* Ambient Background */}
            {/* Ambient Background */}
            <Starfield />

            {/* Navbar */}
            <nav className="relative z-20 flex items-center justify-between px-8 py-6 backdrop-blur-md bg-black/20 border-b border-white/5 sticky top-0">
                <div className="flex items-center gap-4">
                    <button onClick={onBack} className="p-2 hover:bg-white/10 rounded-full transition-colors group">
                        <X className="w-6 h-6 text-gray-400 group-hover:text-white group-hover:rotate-90 transition-all" />
                    </button>
                    <div>
                        <h1 className="text-2xl font-['Playfair_Display'] font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-purple-400 to-white">
                            Student Hub
                        </h1>
                        <p className="text-xs text-gray-400 tracking-widest uppercase">Start Learning & Exploring</p>
                    </div>
                </div>

                <div className="flex items-center gap-6">
                    <div className="hidden md:flex items-center gap-3 bg-white/5 px-4 py-2 rounded-full border border-white/10">
                        <span className="text-xs text-gray-400 uppercase font-bold">{currentRank}</span>
                        <div className="w-24 h-2 bg-gray-700 rounded-full overflow-hidden">
                            <div
                                className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full shadow-[0_0_10px_rgba(59,130,246,0.5)] transition-all duration-1000"
                                style={{ width: `${levelProgress}%` }}
                            />
                        </div>
                    </div>
                    <div className="p-2 bg-gradient-to-br from-yellow-400/20 to-orange-500/20 rounded-full border border-yellow-500/30 animate-pulse">
                        <Stars className="w-5 h-5 text-yellow-400" />
                    </div>
                </div>
            </nav>

            {/* Main Content */}
            <main className="relative z-10 container mx-auto px-4 py-8 md:py-12 max-w-6xl">

                <Tabs.Root value={activeTab} onValueChange={setActiveTab} className="w-full">
                    <Tabs.List className="flex gap-8 border-b border-white/10 mb-12 overflow-x-auto pb-2 scrollbar-hide w-full">
                        {[
                            { id: 'learn', label: 'Learn' },
                            { id: 'visual-space', label: 'Visual Space' },
                            { id: 'quizzes', label: 'Quizzes' },
                            { id: 'ai-infographics', label: 'AI Infographics' },
                            { id: 'professor', label: 'The Astrophysics Professor' },
                            { id: 'achievements', label: 'Achievements' }
                        ].map((tab) => (
                            <Tabs.Trigger
                                key={tab.id}
                                value={tab.id}
                                disabled={quizLevel !== null && tab.id !== 'quizzes'}
                                className={`
                                    pb-4 text-sm font-medium tracking-wide uppercase transition-all relative whitespace-nowrap
                                    ${activeTab === tab.id ? 'text-white' : 'text-gray-500 hover:text-gray-300'}
                                    ${quizLevel !== null && tab.id !== 'quizzes' ? 'opacity-30 cursor-not-allowed' : ''}
                                `}
                            >
                                {tab.label}
                                {activeTab === tab.id && (
                                    <motion.div
                                        layoutId="activeTab"
                                        className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-blue-500 to-purple-500 shadow-[0_0_10px_rgba(168,85,247,0.8)]"
                                    />
                                )}
                            </Tabs.Trigger>
                        ))}
                    </Tabs.List>

                    <AnimatePresence mode="wait">
                        <motion.div
                            key={activeTab}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            transition={{ duration: 0.3 }}
                        >
                            <Tabs.Content value="learn" className="space-y-8">
                                <div className="grid md:grid-cols-2 gap-6">
                                    {modules.map((module) => (
                                        <div key={module.id} className="group relative p-8 rounded-3xl bg-[#0F1623]/80 border border-white/5 hover:border-blue-500/50 hover:shadow-2xl hover:shadow-blue-900/20 transition-all duration-500 overflow-hidden">
                                            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />

                                            <div className="relative z-10">
                                                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500">
                                                    <module.icon className="w-6 h-6 text-blue-400 group-hover:text-white transition-colors" />
                                                </div>

                                                <h3 className="text-2xl font-bold mb-2 font-['Playfair_Display']">{module.title}</h3>
                                                <p className="text-gray-400 text-sm mb-6 leading-relaxed">{module.description}</p>

                                                <div className="space-y-3">
                                                    {module.topics?.map((topic: any) => {
                                                        const isDone = progress.some(p => p.item_id === topic.id && p.completed);
                                                        return (
                                                            <div key={topic.id} onClick={() => handleTopicClick(topic)} className="flex items-center gap-3 p-3 rounded-xl bg-white/5 hover:bg-white/10 cursor-pointer transition-colors group/item">
                                                                <div className={`w-8 h-8 rounded-full flex items-center justify-center border transition-all ${isDone ? 'bg-green-500/20 border-green-500/50' : 'bg-black/50 border-white/10 group-hover/item:border-blue-500/50 group-hover/item:bg-blue-500/20'}`}>
                                                                    {isDone ? <CheckCircle className="w-4 h-4 text-green-400" /> : <Play className="w-3 h-3 text-gray-400 group-hover/item:text-blue-400 fill-current" />}
                                                                </div>
                                                                <span className={`text-sm font-medium ${isDone ? 'text-green-400' : 'text-gray-300 group-hover/item:text-white'}`}>{topic.title}</span>
                                                                <ChevronRight className="w-4 h-4 text-gray-600 ml-auto group-hover/item:translate-x-1 transition-transform" />
                                                            </div>
                                                        );
                                                    })}
                                                    {module.levels?.map((level: any) => (
                                                        <div key={level.id} className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5">
                                                            <div className="flex items-center gap-3">
                                                                <div className={`w-2 h-2 rounded-full ${level.difficulty === 'Easy' ? 'bg-green-500' : 'bg-yellow-500'}`} />
                                                                <span className="text-sm font-medium text-gray-300">{level.title}</span>
                                                            </div>
                                                            {/* Hook up the Level Selection within Learn Tab to the Quiz Tab if desired, currently purely presentational or can switch tab */}
                                                            <button
                                                                onClick={() => {
                                                                    setActiveTab('quizzes');
                                                                    // Optional: Auto-start quiz based on level map
                                                                }}
                                                                className="text-xs font-bold text-blue-400 hover:text-white transition-colors"
                                                            >
                                                                START
                                                            </button>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </Tabs.Content>

                            <Tabs.Content value="visual-space" className="grid md:grid-cols-3 gap-6">
                                {visualSpaceItems.map((item, i) => (
                                    <div key={item.id} className="aspect-[3/4] rounded-3xl bg-gradient-to-b from-[#1a2333] to-[#0b1221] border border-white/5 p-6 relative group overflow-hidden cursor-pointer hover:border-purple-500/50 transition-all">
                                        <div
                                            className="absolute inset-0 bg-cover bg-center opacity-60 group-hover:scale-110 transition-transform duration-700"
                                            style={{ backgroundImage: `url('${(item as any).cardImage}')` }}
                                        />
                                        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#0b1221] via-[#0b1221]/80 to-transparent" />

                                        <div className="relative z-10 h-full flex flex-col justify-end">
                                            <span className="text-xs font-bold text-purple-400 uppercase tracking-widest mb-2">Infographic</span>
                                            <h3 className="text-xl font-bold leading-tight mb-2 font-['Playfair_Display']">{item.title}</h3>
                                            <p className="text-[11px] text-gray-400 line-clamp-2 mb-4 leading-relaxed">{item.desc}</p>
                                            <button
                                                onClick={() => setSelectedVisualItem(item)}
                                                className="w-full py-3 rounded-xl bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/10 font-bold text-xs uppercase tracking-wider transition-all hover:tracking-[0.2em]"
                                            >
                                                In Depth
                                            </button>
                                        </div>
                                    </div>
                                ))}
                                {/* Added Solar System Animation */}
                                <div className="md:col-span-3 mt-12 mb-12">
                                    <SolarSystemLoader />
                                </div>
                            </Tabs.Content>

                            <Tabs.Content value="quizzes" className="min-h-[500px]">
                                <AnimatePresence mode="wait">
                                    {/* 1. QUIZ MENU (LEVEL SELECTION) */}
                                    {!quizLevel && !visualQuizActive && (
                                        <motion.div
                                            key="menu"
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -10 }}
                                            className="grid md:grid-cols-3 gap-6"
                                        >
                                            {[
                                                { id: 'beginner', title: 'Cadet', desc: 'Space basics for new explorers.', color: 'green', icon: Rocket },
                                                { id: 'intermediate', title: 'Officer', desc: 'Challenge your knowledge of the cosmos.', color: 'blue', icon: Brain },
                                                { id: 'advanced', title: 'Commander', desc: 'Deep space mysteries for experts.', color: 'purple', icon: Award }
                                            ].map((level) => (
                                                <div
                                                    key={level.id}
                                                    onClick={() => handleStartQuiz(level.id as any)}
                                                    className="group relative p-8 rounded-3xl bg-[#0F1623]/80 border border-white/5 hover:border-white/20 cursor-pointer transition-all hover:-translate-y-2 hover:shadow-2xl flex flex-col items-center text-center"
                                                >
                                                    <div className={`w-20 h-20 rounded-full mb-6 flex items-center justify-center bg-${level.color}-500/10 border border-${level.color}-500/20 text-${level.color}-400 group-hover:scale-110 transition-transform duration-500 group-hover:bg-${level.color}-500/20`}>
                                                        <level.icon className="w-10 h-10" />
                                                    </div>
                                                    <h3 className="text-3xl font-bold mb-3 font-['Playfair_Display']">{level.title}</h3>
                                                    <p className="text-white/60 text-sm mb-8 leading-relaxed max-w-[200px]">{level.desc}</p>

                                                    <div className="mt-auto w-full py-3 rounded-xl bg-white/5 border border-white/5 group-hover:bg-white/10 group-hover:border-white/20 transition-all font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2">
                                                        Start Mission <ChevronRight className="w-4 h-4" />
                                                    </div>
                                                </div>
                                            ))}

                                            {/* VISUAL RECON CARD */}
                                            <div
                                                onClick={handleStartStartVisualQuiz}
                                                className="group relative p-8 rounded-3xl bg-[#0F1623]/80 border border-white/5 hover:border-white/20 cursor-pointer transition-all hover:-translate-y-2 hover:shadow-2xl flex flex-col items-center text-center md:col-start-2"
                                            >
                                                <div className="w-20 h-20 rounded-full mb-6 flex items-center justify-center bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 group-hover:scale-110 transition-transform duration-500 group-hover:bg-yellow-500/20">
                                                    <Scan className="w-10 h-10" />
                                                </div>
                                                <h3 className="text-3xl font-bold mb-3 font-['Playfair_Display']">Visual Recon</h3>
                                                <p className="text-white/60 text-sm mb-8 leading-relaxed max-w-[200px]">Identify the mission from classified images.</p>

                                                <div className="mt-auto w-full py-3 rounded-xl bg-white/5 border border-white/5 group-hover:bg-white/10 group-hover:border-white/20 transition-all font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2">
                                                    Start Recon <ChevronRight className="w-4 h-4" />
                                                </div>
                                            </div>
                                        </motion.div>
                                    )}

                                    {/* 2. ACTIVE QUIZ GAME */}
                                    {quizLevel && !showResult && (
                                        <motion.div
                                            key="quiz"
                                            initial={{ opacity: 0, scale: 0.95 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            exit={{ opacity: 0, scale: 0.95 }}
                                            className="max-w-4xl mx-auto"
                                        >
                                            {/* Game Header */}
                                            <div className="flex items-center justify-between mb-8">
                                                <button onClick={handleQuitQuiz} className="text-white/40 hover:text-white transition-colors flex items-center gap-2 group">
                                                    <div className="p-2 rounded-full bg-white/5 group-hover:bg-white/10"><X className="w-4 h-4" /></div>
                                                    <span className="text-xs font-bold uppercase tracking-wider">Abort Mission</span>
                                                </button>
                                                <div className="flex items-center gap-4">
                                                    <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Progress</span>
                                                    <div className="w-32 h-2 bg-white/10 rounded-full overflow-hidden">
                                                        <div
                                                            className="h-full bg-blue-500 transition-all duration-500 ease-out"
                                                            style={{ width: `${((currentQuestionIndex + 1) / quizData[quizLevel].length) * 100}%` }}
                                                        />
                                                    </div>
                                                    <span className="font-mono text-blue-400 font-bold">{currentQuestionIndex + 1}/{quizData[quizLevel].length}</span>
                                                </div>
                                            </div>

                                            {/* Question Card */}
                                            <div className="bg-[#131b2c] border border-white/10 rounded-[2rem] p-8 md:p-12 shadow-2xl relative overflow-hidden">
                                                {/* Background decoration */}
                                                <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none">
                                                    <Brain className="w-64 h-64" />
                                                </div>

                                                <h3 className="text-3xl md:text-4xl font-bold mb-10 leading-tight font-['Playfair_Display'] max-w-3xl relative z-10">
                                                    {quizData[quizLevel][currentQuestionIndex].question}
                                                </h3>

                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 relative z-10">
                                                    {quizData[quizLevel][currentQuestionIndex].options.map((option, idx) => {
                                                        const isCorrect = idx === quizData[quizLevel][currentQuestionIndex].correctAnswer;
                                                        const isSelected = selectedOption === idx;

                                                        let buttonClass = "bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20"; // Default

                                                        if (isAnswered) {
                                                            if (isCorrect) buttonClass = "bg-green-500/20 border-green-500/50 text-green-300 ring-1 ring-green-500/50";
                                                            else if (isSelected) buttonClass = "bg-red-500/20 border-red-500/50 text-red-300 ring-1 ring-red-500/50";
                                                            else buttonClass = "bg-white/5 border-white/10 opacity-40";
                                                        }

                                                        return (
                                                            <button
                                                                key={idx}
                                                                disabled={isAnswered}
                                                                onClick={() => handleAnswerClick(idx, quizData[quizLevel][currentQuestionIndex].correctAnswer)}
                                                                className={`
                                                                    relative p-6 rounded-2xl border text-left transition-all duration-300 group
                                                                    ${buttonClass}
                                                                `}
                                                            >
                                                                <div className="flex items-center justify-between">
                                                                    <span className="text-lg font-medium">{option}</span>
                                                                    {isAnswered && isCorrect && <CheckCircle className="w-6 h-6 text-green-400" />}
                                                                    {isAnswered && isSelected && !isCorrect && <AlertCircle className="w-6 h-6 text-red-400" />}
                                                                </div>
                                                                {!isAnswered && (
                                                                    <div className="absolute inset-0 border-2 border-transparent group-hover:border-blue-500/30 rounded-2xl transition-all" />
                                                                )}
                                                            </button>
                                                        );
                                                    })}
                                                </div>

                                                {/* Explanation & Next */}
                                                <AnimatePresence>
                                                    {isAnswered && (
                                                        <motion.div
                                                            initial={{ opacity: 0, height: 0 }}
                                                            animate={{ opacity: 1, height: 'auto' }}
                                                            className="mt-8 pt-8 border-t border-white/10 overflow-hidden"
                                                        >
                                                            <div className="bg-blue-900/20 rounded-2xl p-6 border border-blue-500/20 flex flex-col md:flex-row gap-6 items-center">
                                                                <div className="flex-1">
                                                                    <div className="flex items-center gap-2 mb-2">
                                                                        <div className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                                                                        <span className="text-xs font-bold text-blue-300 uppercase tracking-widest">Feedback</span>
                                                                    </div>
                                                                    <p className="text-white/90 text-lg leading-relaxed">
                                                                        {quizData[quizLevel][currentQuestionIndex].explanation}
                                                                    </p>
                                                                </div>
                                                                <button
                                                                    onClick={handleNextQuestion}
                                                                    className="px-10 py-4 rounded-full bg-white text-black font-bold hover:scale-105 transition-transform flex items-center gap-2 shadow-lg shadow-white/10 whitespace-nowrap"
                                                                >
                                                                    {currentQuestionIndex + 1 === quizData[quizLevel].length ? 'Complete Mission' : 'Next Question'}
                                                                    <ChevronRight className="w-4 h-4" />
                                                                </button>
                                                            </div>
                                                        </motion.div>
                                                    )}
                                                </AnimatePresence>
                                            </div>
                                        </motion.div>
                                    )}

                                    {/* 2b. ACTIVE VISUAL RECON GAME */}
                                    {visualQuizActive && !showResult && randomMissions.length > 0 && (
                                        <motion.div
                                            key="visual-quiz"
                                            initial={{ opacity: 0, scale: 0.95 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            exit={{ opacity: 0, scale: 0.95 }}
                                            className="max-w-4xl mx-auto"
                                        >
                                            <div className="flex items-center justify-between mb-8">
                                                <button onClick={handleQuitQuiz} className="text-white/40 hover:text-white transition-colors flex items-center gap-2 group">
                                                    <div className="p-2 rounded-full bg-white/5 group-hover:bg-white/10"><X className="w-4 h-4" /></div>
                                                    <span className="text-xs font-bold uppercase tracking-wider">Abort Recon</span>
                                                </button>
                                                <div className="flex items-center gap-4">
                                                    <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Intel</span>
                                                    <div className="px-3 py-1 bg-yellow-500/10 border border-yellow-500/20 rounded-full text-yellow-400 font-mono font-bold text-xs">
                                                        {visualQuizIndex + 1} / {randomMissions.length}
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="bg-[#131b2c] border border-white/10 rounded-[2rem] p-8 shadow-2xl relative overflow-hidden flex flex-col items-center">
                                                {/* Image Display */}
                                                <div className="w-full h-80 md:h-96 rounded-2xl overflow-hidden mb-8 border border-white/10 bg-black/50 relative">
                                                    <img
                                                        src={randomMissions[visualQuizIndex].image}
                                                        alt="Classified Mission Object"
                                                        className={`w-full h-full object-cover transition-all duration-700 ${visualQuizFeedback ? 'blur-0' : 'blur-none'}`}
                                                    />
                                                    {/* Optional: Add "Classified" overlay or effects if needed */}
                                                </div>

                                                <h3 className="text-xl font-bold mb-6 text-center text-white/80">Identify this Mission Object or Launch</h3>

                                                {/* Input Area */}
                                                <div className="w-full max-w-lg relative">
                                                    <input
                                                        type="text"
                                                        value={visualQuizInput}
                                                        onChange={(e) => setVisualQuizInput(e.target.value)}
                                                        disabled={!!visualQuizFeedback}
                                                        placeholder="Enter Mission Name (e.g. Apollo 11)"
                                                        className={`
                                                            w-full bg-white/5 border border-white/20 rounded-xl px-6 py-4 text-center text-xl font-bold tracking-wider
                                                            focus:outline-none focus:border-blue-500/50 focus:bg-blue-500/5 transition-all
                                                            ${visualQuizFeedback === 'correct' ? 'border-green-500 text-green-400 bg-green-500/10' :
                                                                visualQuizFeedback === 'incorrect' ? 'border-red-500 text-red-400 bg-red-500/10' : ''}
                                                        `}
                                                        autoFocus
                                                    />

                                                    {/* Feedback Message */}
                                                    <AnimatePresence>
                                                        {visualQuizFeedback && (
                                                            <motion.div
                                                                initial={{ opacity: 0, y: 10 }}
                                                                animate={{ opacity: 1, y: 0 }}
                                                                className={`absolute -bottom-12 left-0 right-0 text-center font-bold uppercase tracking-widest text-sm
                                                                    ${visualQuizFeedback === 'correct' ? 'text-green-400' : 'text-red-400'}
                                                                `}
                                                            >
                                                                {visualQuizFeedback === 'correct' ? 'Visual Confirmed' : `Target Identification Failed: ${randomMissions[visualQuizIndex].name}`}
                                                            </motion.div>
                                                        )}
                                                    </AnimatePresence>
                                                </div>

                                                {/* Controls */}
                                                <div className="mt-16 w-full max-w-lg">
                                                    {!visualQuizFeedback ? (
                                                        <button
                                                            onClick={handleVisualSubmit}
                                                            className="w-full py-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold transition-all shadow-lg shadow-blue-900/30"
                                                        >
                                                            Verify Target
                                                        </button>
                                                    ) : (
                                                        <button
                                                            onClick={handleNextVisual}
                                                            ref={(btn) => btn?.focus()}
                                                            className="w-full py-4 rounded-xl bg-white text-black font-bold hover:bg-gray-200 transition-colors shadow-lg shadow-white/10 flex items-center justify-center gap-2"
                                                        >
                                                            {visualQuizIndex + 1 === randomMissions.length ? 'Submit Report' : 'Next Target'} <ChevronRight className="w-4 h-4" />
                                                        </button>
                                                    )}
                                                </div>

                                            </div>
                                        </motion.div>
                                    )}

                                    {/* 3. RESULT SCREEN */}
                                    {showResult && (quizLevel || visualQuizActive) && (
                                        <motion.div
                                            key="result"
                                            initial={{ opacity: 0, scale: 0.9 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            className="max-w-xl mx-auto text-center"
                                        >
                                            <div className="bg-[#131b2c] p-12 rounded-[3rem] border border-white/10 shadow-3xl relative overflow-hidden">
                                                {/* Confetti/Glow effects could go here */}
                                                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-1/2 bg-gradient-to-b from-blue-500/10 to-transparent pointer-events-none" />

                                                <div className="relative z-10">
                                                    <div className="w-32 h-32 mx-auto bg-gradient-to-tr from-yellow-300 to-yellow-600 rounded-full flex items-center justify-center mb-8 shadow-[0_0_50px_rgba(234,179,8,0.3)] border-4 border-[#131b2c]">
                                                        <Trophy className="w-16 h-16 text-white drop-shadow-md" />
                                                    </div>

                                                    <h3 className="text-4xl font-bold mb-2 font-['Playfair_Display']">Mission Accomplished!</h3>
                                                    <p className="text-gray-400 mb-10 text-lg">You've completed the {quizLevel || 'Visual Recon'} training module.</p>

                                                    <div className="bg-white/5 rounded-3xl p-8 mb-10 border border-white/5">
                                                        <span className="text-sm font-bold text-gray-500 uppercase tracking-widest block mb-2">Final Score</span>
                                                        <div className="flex justify-center items-baseline gap-2">
                                                            <span className="text-7xl font-black text-transparent bg-clip-text bg-gradient-to-b from-white to-gray-400">
                                                                {quizLevel ? score : visualQuizScore}
                                                            </span>
                                                            <span className="text-3xl text-gray-600 font-medium">/{quizLevel ? quizData[quizLevel].length : randomMissions.length}</span>
                                                        </div>
                                                    </div>

                                                    <div className="flex flex-col gap-3">
                                                        <button
                                                            onClick={handleQuitQuiz}
                                                            className="w-full py-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold transition-all shadow-lg shadow-blue-900/30 hover:shadow-blue-900/50"
                                                        >
                                                            Return to Hub
                                                        </button>
                                                        <button
                                                            onClick={() => quizLevel ? handleStartQuiz(quizLevel) : handleStartStartVisualQuiz()}
                                                            className="w-full py-4 rounded-xl bg-transparent hover:bg-white/5 text-gray-400 hover:text-white font-bold transition-colors flex items-center justify-center gap-2"
                                                        >
                                                            <RefreshCw className="w-4 h-4" /> Replay Mission
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </Tabs.Content>

                            <Tabs.Content value="ai-infographics">
                                <SpaceVisionTab onAnalysisComplete={fetchProgress} />
                            </Tabs.Content>

                            <Tabs.Content value="achievements" className="space-y-8">
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    <div className="md:col-span-2 p-8 rounded-3xl bg-gradient-to-br from-blue-900/20 to-purple-900/20 border border-white/10 relative overflow-hidden">
                                        <div className="relative z-10 flex items-center justify-between mb-8">
                                            <div>
                                                <h3 className="text-2xl font-bold mb-1">Your Progress</h3>
                                                <p className="text-sm text-gray-400">{currentRank}</p>
                                            </div>
                                            <div className="text-3xl font-bold text-blue-400">{Math.round(levelProgress)}%</div>
                                        </div>
                                        <Progress.Root className="h-4 w-full bg-black/40 rounded-full overflow-hidden" value={levelProgress}>
                                            <Progress.Indicator
                                                className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-1000 ease-out"
                                                style={{ transform: `translateX(-${100 - levelProgress}%)` }}
                                            />
                                        </Progress.Root>
                                    </div>

                                    <div className="p-8 rounded-3xl bg-[#0F1623] border border-white/5 flex flex-col items-center justify-center text-center">
                                        <Award className="w-12 h-12 text-yellow-500 mb-4 drop-shadow-[0_0_15px_rgba(234,179,8,0.5)]" />
                                        <div className="text-3xl font-bold text-white mb-1">{dynamicAchievements.filter(a => a.unlocked).length}</div>
                                        <p className="text-xs text-gray-400 uppercase tracking-widest">Badges Earned</p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                    {dynamicAchievements.map((badge) => (
                                        <div key={badge.id} className={`p-6 rounded-2xl border ${badge.unlocked ? 'bg-gradient-to-b from-blue-500/10 to-transparent border-blue-500/30' : 'bg-black/20 border-white/5 opacity-50'} text-center group`}>
                                            <div className={`w-12 h-12 mx-auto rounded-full flex items-center justify-center mb-4 ${badge.unlocked ? 'bg-blue-500 text-white shadow-[0_0_20px_rgba(59,130,246,0.4)]' : 'bg-white/5 text-gray-500'}`}>
                                                {badge.unlocked ? <badge.icon className="w-6 h-6" /> : <Lock className="w-5 h-5" />}
                                            </div>
                                            <h4 className="font-bold text-sm mb-1">{badge.title}</h4>
                                            <p className="text-[10px] text-gray-400">{badge.description}</p>
                                        </div>
                                    ))}
                                </div>
                            </Tabs.Content>
                        </motion.div>
                    </AnimatePresence>

                    {/* PERSISTENT PROFESSOR COMPONENT */}
                    {/* Rendered outside AnimatePresence so it never unmounts when switching tabs */}
                    {/* We toggle visibility using hidden class instead of conditional rendering */}
                    <div className={activeTab === 'professor' ? 'block h-[calc(100vh-250px)] md:h-[800px] rounded-3xl overflow-hidden border border-white/10 shadow-2xl' : 'hidden'}>
                        <AstrophysicsProfessor />
                    </div>


                    {/* Learning Modal */}
                    <AnimatePresence>
                        {selectedTopic && (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
                            >
                                <motion.div
                                    initial={{ scale: 0.9, y: 20 }}
                                    animate={{ scale: 1, y: 0 }}
                                    exit={{ scale: 0.9, y: 20 }}
                                    className="bg-[#0F1623] w-full max-w-4xl h-[80vh] rounded-3xl border border-white/10 shadow-2xl relative overflow-hidden flex flex-col"
                                >
                                    {/* Header */}
                                    <div className="p-6 border-b border-white/10 flex justify-between items-center bg-black/20">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 bg-blue-500/20 rounded-lg text-blue-400"><Brain size={20} /></div>
                                            <div>
                                                <h2 className="text-xl font-bold font-['Playfair_Display']">{selectedTopic.title}</h2>
                                                <p className="text-xs text-gray-400 uppercase tracking-widest">{currentSlide + 1} / {selectedTopic.content?.length || 0} Slides</p>
                                            </div>
                                        </div>
                                        <button onClick={() => setSelectedTopic(null)} className="p-2 hover:bg-white/10 rounded-full transition-colors"><X size={20} /></button>
                                    </div>

                                    {/* Content */}
                                    <div className="flex-1 overflow-auto p-8 lg:p-12 flex flex-col items-center justify-center relative [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-white/10 [&::-webkit-scrollbar-thumb]:rounded-full hover:[&::-webkit-scrollbar-thumb]:bg-white/20">
                                        {/* Background Decoration */}
                                        <div className={`
                                            absolute inset-0 pointer-events-none opacity-30 transition-colors duration-1000
                                            ${selectedTopic.id === 'crops' ? 'bg-[radial-gradient(circle_at_center,_rgba(34,197,94,0.15)_0%,_transparent_70%)]' :
                                                selectedTopic.id === 'disasters' ? 'bg-[radial-gradient(circle_at_center,_rgba(59,130,246,0.15)_0%,_transparent_70%)]' :
                                                    selectedTopic.id === 'pollution' ? 'bg-[radial-gradient(circle_at_center,_rgba(239,68,68,0.15)_0%,_transparent_70%)]' :
                                                        'bg-[radial-gradient(circle_at_center,_rgba(147,51,234,0.1)_0%,_transparent_70%)]'}
                                        `} />

                                        <AnimatePresence mode="wait">
                                            <motion.div
                                                key={currentSlide}
                                                initial={{ opacity: 0, x: 20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                exit={{ opacity: 0, x: -20 }}
                                                className="max-w-4xl w-full relative z-10"
                                            >
                                                <div className={`flex flex-col ${selectedTopic.type === 'infographic' ? 'lg:flex-row gap-12 items-center text-left' : 'items-center text-center'}`}>
                                                    {selectedTopic.content?.[currentSlide]?.image && (
                                                        <div className={`
                                                            rounded-2xl overflow-hidden shadow-2xl border border-white/10 bg-black/50
                                                            ${selectedTopic.type === 'infographic' ? 'w-full lg:w-1/2 aspect-video lg:aspect-square' : 'mb-8 max-h-[50vh]'}
                                                        `}>
                                                            <img
                                                                src={selectedTopic.content[currentSlide].image}
                                                                alt={selectedTopic.content[currentSlide].title}
                                                                className="w-full h-full object-cover"
                                                                onError={(e) => {
                                                                    (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?q=80&w=2000&auto=format&fit=crop';
                                                                }}
                                                            />
                                                        </div>
                                                    )}

                                                    <div className={selectedTopic.type === 'infographic' ? 'w-full lg:w-1/2' : 'max-w-2xl'}>
                                                        {selectedTopic.type === 'infographic' && (
                                                            <div className="flex items-center gap-2 mb-4">
                                                                <span className="px-2 py-1 bg-purple-500/20 border border-purple-500/30 rounded text-[10px] font-black uppercase tracking-tighter text-purple-400">
                                                                    In Depth Analysis
                                                                </span>
                                                            </div>
                                                        )}
                                                        <h3 className="text-3xl md:text-4xl font-bold mb-6 text-transparent bg-clip-text bg-gradient-to-r from-blue-300 to-white font-['Playfair_Display']">
                                                            {selectedTopic.content?.[currentSlide]?.title}
                                                        </h3>
                                                        <p className="text-lg text-gray-300 leading-relaxed font-light">
                                                            {selectedTopic.content?.[currentSlide]?.text}
                                                        </p>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        </AnimatePresence>
                                    </div>

                                    {/* Footer / Navigation */}
                                    <div className="p-6 border-t border-white/10 bg-black/40 backdrop-blur-xl flex justify-between items-center">
                                        <button
                                            onClick={() => setCurrentSlide(prev => Math.max(0, prev - 1))}
                                            disabled={currentSlide === 0}
                                            className="px-6 py-3 rounded-full border border-white/10 hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-all font-bold text-sm text-gray-300 flex items-center gap-2 group"
                                        >
                                            <div className="p-1 rounded-full bg-white/5 group-hover:bg-white/10"><ChevronRight className="w-4 h-4 rotate-180" /></div>
                                            Previous
                                        </button>

                                        <div className="flex flex-col items-center gap-2">
                                            <div className="flex items-center gap-1.5">
                                                {selectedTopic.content?.map((_: any, idx: number) => (
                                                    <div
                                                        key={idx}
                                                        className={`h-1.5 rounded-full transition-all duration-300 ${currentSlide === idx ? 'w-8 bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.6)]' : 'w-4 bg-white/10'}`}
                                                    />
                                                ))}
                                            </div>
                                        </div>

                                        {currentSlide === (selectedTopic.content?.length || 0) - 1 ? (
                                            <button
                                                onClick={handleCompleteTopic}
                                                className="px-8 py-3 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold shadow-lg shadow-blue-900/30 transition-all flex items-center gap-2"
                                            >
                                                Complete <CheckCircle size={18} />
                                            </button>
                                        ) : (
                                            <button
                                                onClick={() => setCurrentSlide(prev => Math.min((selectedTopic.content?.length || 0) - 1, prev + 1))}
                                                className="px-8 py-3 rounded-full bg-white text-black font-bold hover:bg-gray-200 transition-colors shadow-lg shadow-white/5 flex items-center gap-2"
                                            >
                                                Next <ChevronRight size={18} />
                                            </button>
                                        )}
                                    </div>
                                </motion.div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Visual Space Modal (Unified/Single Page) */}
                    <AnimatePresence>
                        {selectedVisualItem && (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-xl"
                            >
                                <motion.div
                                    initial={{ scale: 0.95, y: 30 }}
                                    animate={{ scale: 1, y: 0 }}
                                    exit={{ scale: 0.95, y: 30 }}
                                    className="bg-[#0b1221] w-full max-w-6xl h-[90vh] rounded-[2.5rem] border border-white/10 shadow-3xl relative overflow-hidden flex flex-col lg:flex-row"
                                >
                                    {/* Close Button */}
                                    <button
                                        onClick={() => setSelectedVisualItem(null)}
                                        className="absolute top-8 right-8 z-20 p-3 bg-white/5 hover:bg-white/10 rounded-full border border-white/10 transition-all text-white group"
                                    >
                                        <X className="w-5 h-5 group-hover:rotate-90 transition-transform" />
                                    </button>

                                    {/* Hero Image Section */}
                                    <div className="w-full lg:w-1/2 relative bg-black/40">
                                        <img
                                            src={selectedVisualItem.image}
                                            alt={selectedVisualItem.title}
                                            className="w-full h-full object-cover opacity-80"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-r from-[#0b1221] via-transparent to-transparent hidden lg:block" />
                                        <div className="absolute inset-0 bg-gradient-to-t from-[#0b1221] via-transparent to-transparent lg:hidden" />

                                        {/* Technical Overlay */}
                                        <div className="absolute bottom-12 left-12 right-12 z-10 text-left">
                                            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/5 backdrop-blur-md rounded-full border border-white/10 mb-4 animate-pulse">
                                                <div className={`w-2 h-2 rounded-full ${selectedVisualItem.color === 'green' ? 'bg-green-400' : selectedVisualItem.color === 'blue' ? 'bg-blue-400' : 'bg-red-400'}`} />
                                                <span className="text-[10px] uppercase font-bold tracking-widest text-white/70">Live Telemetry Analysis</span>
                                            </div>
                                            <h2 className="text-4xl lg:text-5xl font-['Playfair_Display'] font-black text-white leading-tight">
                                                {selectedVisualItem.title}
                                            </h2>
                                        </div>
                                    </div>

                                    {/* Data Content Section */}
                                    <div className="w-full lg:w-1/2 overflow-y-auto p-12 lg:p-16 relative text-left">
                                        <div className={`absolute top-0 right-0 w-64 h-64 opacity-10 pointer-events-none blur-3xl rounded-full ${selectedVisualItem.color === 'green' ? 'bg-green-500' : selectedVisualItem.color === 'blue' ? 'bg-blue-500' : 'bg-red-500'}`} />

                                        <div className="relative z-10 space-y-12">

                                            {/* PERSPECTIVE SWITCHER */}
                                            {loadingMetrics ? (
                                                <div className="animate-pulse h-10 w-48 bg-white/10 rounded-lg"></div>
                                            ) : liveMetrics && (
                                                <div className="flex bg-white/5 p-1 rounded-xl w-fit border border-white/10">
                                                    {(['orbit', 'impact'] as const).map((mode) => (
                                                        <button
                                                            key={mode}
                                                            onClick={() => setPerspective(mode)}
                                                            className={`
                                                                px-6 py-2 rounded-lg text-xs font-bold uppercase tracking-widest transition-all
                                                                ${perspective === mode ? 'bg-blue-600 text-white shadow-lg' : 'text-gray-400 hover:text-white hover:bg-white/5'}
                                                            `}
                                                        >
                                                            {mode === 'orbit' ? 'Orbit View' : 'Ground Impact'}
                                                        </button>
                                                    ))}
                                                </div>
                                            )}

                                            <div>
                                                <p className="text-purple-400 font-bold uppercase tracking-[0.3em] text-xs mb-4">
                                                    {liveMetrics ? (perspective === 'orbit' ? liveMetrics.orbitView.sensor : "Real-World Consequence") : selectedVisualItem.subtitle}
                                                </p>
                                                <p className="text-xl text-gray-300 leading-relaxed font-light italic">
                                                    {liveMetrics ? (perspective === 'orbit' ? selectedVisualItem.desc : liveMetrics.impactView.summary) : selectedVisualItem.desc}
                                                </p>
                                                {liveMetrics && perspective === 'orbit' && <p className="text-xs text-blue-400 mt-2 font-mono">{liveMetrics.orbitView.passDate}</p>}
                                            </div>

                                            {/* Dynamic Metrics Grid */}
                                            {liveMetrics ? (
                                                <div className="grid grid-cols-2 gap-4">
                                                    {(perspective === 'orbit' ? liveMetrics.orbitView.metrics : liveMetrics.impactView.stats).map((m: any, i: number) => (
                                                        <div key={i} className={`p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-${m.color}-500/50 relative overflow-hidden group transition-all`}>
                                                            <div className={`absolute inset-0 bg-gradient-to-br from-${m.color}-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity`} />
                                                            <h5 className="text-[10px] uppercase tracking-widest text-gray-400 mb-2">{m.label}</h5>
                                                            <div className="text-2xl font-['Playfair_Display'] font-bold text-white mb-1">
                                                                {m.value} <span className="text-sm font-sans text-gray-500 font-normal">{m.unit}</span>
                                                            </div>
                                                            {m.trend && (
                                                                <div className={`text-[10px] font-bold mt-2 flex items-center gap-1 ${m.trend === 'up' ? 'text-red-400' : 'text-green-400'}`}>
                                                                    {m.trend === 'up' ? '▲ RISING' : '▼ FALLING'}
                                                                </div>
                                                            )}
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : (
                                                /* Fallback to Static Insights */
                                                <div className="space-y-6">
                                                    <h4 className="text-white font-black uppercase tracking-widest text-xs">Technical Insights</h4>
                                                    <div className="grid gap-4">
                                                        {selectedVisualItem.insights?.map((insight: any, idx: number) => (
                                                            <div key={idx} className="group p-6 rounded-2xl bg-white/5 border border-white/5 hover:border-purple-500/30 transition-all flex gap-6 text-left">
                                                                <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center flex-shrink-0 text-purple-400 group-hover:scale-110 transition-transform">
                                                                    <CheckCircle className="w-5 h-5" />
                                                                </div>
                                                                <div>
                                                                    <h5 className="text-white font-bold mb-1">{insight.title}</h5>
                                                                    <p className="text-sm text-gray-500 leading-relaxed">{insight.text}</p>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}

                                            {/* Science Description (Show if Orbit or Static) */}
                                            {(!liveMetrics || perspective === 'orbit') && (
                                                <div className="p-8 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-sm shadow-xl mt-8">
                                                    <h4 className="text-white font-bold text-lg mb-4 flex items-center gap-2">
                                                        <Brain className="w-5 h-5 text-purple-400" />
                                                        {selectedVisualItem.scienceTitle}
                                                    </h4>
                                                    <p className="text-gray-400 leading-relaxed">
                                                        {selectedVisualItem.scienceDesc}
                                                    </p>
                                                </div>
                                            )}

                                            <button
                                                onClick={() => setSelectedVisualItem(null)}
                                                className="w-full py-5 rounded-2xl bg-white text-[#0b1221] font-black uppercase tracking-widest text-sm hover:scale-[1.02] active:scale-[0.98] transition-all shadow-2xl shadow-purple-500/10"
                                            >
                                                Acknowledge Mission Intelligence
                                            </button>
                                        </div>
                                    </div>
                                </motion.div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </Tabs.Root>
            </main >
        </div >
    );
};

export default EducationHub;

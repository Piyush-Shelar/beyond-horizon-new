import { Rocket, Award, Brain, Satellite, Target } from 'lucide-react';

export interface QuizQuestion {
    id: number;
    question: string;
    options: string[];
    correctAnswer: number; // Index of the correct option
    explanation: string;
}

export const quizData = {
    beginner: [
        {
            id: 1,
            question: "Which planet is known as the Red Planet?",
            options: ["Venus", "Mars", "Jupiter", "Saturn"],
            correctAnswer: 1,
            explanation: "Mars is called the Red Planet because of iron oxide (rust) on its surface."
        },
        {
            id: 2,
            question: "What comes after 'Past' and 'Present' in time?",
            options: ["The Future", "The Galaxy", "The Universe", "Yesterday"],
            correctAnswer: 0,
            explanation: "Time flows from Past to Present to Future."
        },
        {
            id: 3,
            question: "What is the name of our galaxy?",
            options: ["Andromeda", "Milky Way", "Triangulum", "Sombrero"],
            correctAnswer: 1,
            explanation: "Our solar system is located in the Milky Way galaxy."
        },
        {
            id: 4,
            question: "Which celestial body orbits the Earth?",
            options: ["The Sun", "The Moon", "Mars", "Venus"],
            correctAnswer: 1,
            explanation: "The Moon is Earth's only natural satellite."
        },
        {
            id: 5,
            question: "What do astronauts wear in space?",
            options: ["Swimsuits", "Space Suits", "Formal Suits", "Pajamas"],
            correctAnswer: 1,
            explanation: "Space suits protect astronauts from the harsh environment of space."
        }
    ] as QuizQuestion[],
    intermediate: [
        {
            id: 1,
            question: "What is the Great Red Spot on Jupiter?",
            options: ["A Volcano", "A Storm", "A Crater", "A Lake"],
            correctAnswer: 1,
            explanation: "The Great Red Spot is a giant storm that has been raging for hundreds of years."
        },
        {
            id: 2,
            question: "Which agency launched the Apollo 11 mission?",
            options: ["ESA", "Roscosmos", "NASA", "ISRO"],
            correctAnswer: 2,
            explanation: "NASA (USA) launched Apollo 11, landing the first humans on the Moon."
        },
        {
            id: 3,
            question: "What is the main gas in the Sun?",
            options: ["Oxygen", "Helium", "Hydrogen", "Nitrogen"],
            correctAnswer: 2,
            explanation: "The Sun is mostly composed of Hydrogen (~73%), which fuses into Helium."
        },
        {
            id: 4,
            question: "What is a light-year?",
            options: ["A measure of time", "A measure of distance", "A measure of brightness", "A measure of speed"],
            correctAnswer: 1,
            explanation: "A light-year is the distance light travels in one year (about 9.46 trillion km)."
        },
        {
            id: 5,
            question: "Which planet has the most extensive ring system?",
            options: ["Jupiter", "Uranus", "Saturn", "Neptune"],
            correctAnswer: 2,
            explanation: "Saturn is famous for its bright and complex system of rings."
        }
    ] as QuizQuestion[],
    advanced: [
        {
            id: 1,
            question: "What is the event horizon of a black hole?",
            options: ["The center", "The point of no return", "The accretion disk", "The jet stream"],
            correctAnswer: 1,
            explanation: "The event horizon is the boundary beyond which nothing, not even light, can escape."
        },
        {
            id: 2,
            question: "What is the name of the first interstellar object detected passing through our solar system?",
            options: ["Halley's Comet", "Oumuamua", "Voyager 1", "Borisov"],
            correctAnswer: 1,
            explanation: "'Oumuamua was discovered in 2017 and is the first known interstellar object."
        },
        {
            id: 3,
            question: "Which moon of Saturn has methane lakes?",
            options: ["Enceladus", "Titan", "Mimas", "Rhea"],
            correctAnswer: 1,
            explanation: "Titan is the only object in space other than Earth known to have stable bodies of liquid (methane/ethane) on its surface."
        },
        {
            id: 4,
            question: "What phenomenon causes the expansion of the universe to accelerate?",
            options: ["Dark Matter", "Dark Energy", "Gravity", "Supernovas"],
            correctAnswer: 1,
            explanation: "Dark Energy is the mysterious force driving the accelerated expansion of the universe."
        },
        {
            id: 5,
            question: "What is the Chandrasekhar limit?",
            options: ["Max mass of a white dwarf", "Max speed of light", "Size of a black hole", "Temp of a star"],
            correctAnswer: 0,
            explanation: "The Chandrasekhar limit (approx 1.4 solar masses) is the maximum mass of a stable white dwarf star."
        }
    ] as QuizQuestion[]
};

export const modules = [
    {
        id: "journey-to-space",
        title: "Journey to Space",
        icon: Rocket,
        description: "Master the basics of space travel and satellite mechanics.",
        topics: [
            {
                id: "satellites",
                title: "Satellites",
                type: "video",
                content: [
                    { title: "What is a Satellite?", text: "A satellite is a moon, planet or machine that orbits a planet or star. Artificial satellites are used for communication, weather forecasting, and navigation.", image: "/learn/sat_1.jpg" },
                    { title: "Key Components", text: "Satellites have a power source (solar panels), antennas to send/receive data, and a bus (the body) that holds scientific instruments.", image: "/learn/sat_2.jpg" },
                    { title: "Communication", text: "They act as mirrors in space, bouncing signals from one side of Earth to the other, enabling TV, internet, and phone calls globally.", image: "/learn/sat_3.jpg" }
                ]
            },
            {
                id: "orbits",
                title: "Orbits & Trajectories",
                type: "interactive",
                content: [
                    { title: "Low Earth Orbit (LEO)", text: "Altitudes of 160-2,000 km. Used by the ISS and Starlink. Fast orbits (approx 90 mins).", image: "/learn/orbit_1.png" },
                    { title: "Geostationary Orbit (GEO)", text: "35,786 km above the equator. Satellites match Earth's rotation, appearing stationary from the ground. Perfect for TV and Weather.", image: "/learn/orbit_2.jpg" },
                    { title: "Polar Orbits", text: "Satellites travel north-south over poles as Earth spins beneath, scanning the entire globe daily.", image: "/learn/orbit_3.png" }
                ]
            },
            {
                id: "space-weather",
                title: "Space Weather",
                type: "video",
                content: [
                    { title: "The Solar Wind", text: "The Sun releases a constant stream of particles and magnetic fields called the solar wind. This wind slams worlds across the solar system, but Earth is largely protected by its magnetic field.", image: "/learn/sw_1.jpg" },
                    { title: "Auroras", text: "When solar particles hit our atmosphere near the poles, they glow, creating Aurora Borealis (Northern Lights).", image: "/learn/sw_2.jpg" },
                    { title: "Geomagnetic Storms", text: "Strong solar flares can disrupt GPS, radio communications, and even power grids on Earth. The aurora can be seen further south during these storms.", image: "/learn/sw_3.jpg" }
                ]
            },
            {
                id: "earth-obs",
                title: "Earth Observation",
                type: "article",
                content: [
                    { title: "Remote Sensing", text: "Satellites scan Earth using visible, infrared, and radar sensors to monitor changes over time.", image: "/learn/eo_1.jpg" },
                    { title: "Seeing the Invisible", text: "Infrared sensors can see heat (fires), plant health, and ocean temperatures that human eyes cannot.", image: "/learn/eo_2.jpg" },
                    { title: "Big Data", text: "Petabytes of data help scientists model climate change, track deforestation, and manage urban growth.", image: "/learn/eo_3.jpg" }
                ]
            }
        ]
    },
    {
        id: "infographics",
        title: "How Space Helps Earth",
        icon: Satellite,
        description: "Interactive visual guides on real-world space applications.",
        topics: [
            {
                id: "crops",
                title: "Crop Monitoring",
                type: "infographic",
                content: [
                    { title: "The Pulse of Food Security", text: "Multi-spectral imaging allows us to measure the 'heartbeat' of plants. Healthy vegetation reflects strong near-infrared light, creating a signature measurable from 500 miles above.", image: "/src/assets/ndvi_crop.png" },
                    { title: "Precision NDVI Tracking", text: "By calculating the Normalized Difference Vegetation Index, farmers can pinpoint exact fields that need water or nitrogen, reducing global fertilizer waste by up to 30%.", image: "/src/assets/ndvi_crop.png" },
                    { title: "Early Warning Systems", text: "AI-driven satellites detect 'invisible' crop stress caused by pests or drought up to two weeks before the human eye can see it on the ground.", image: "/src/assets/ndvi_crop.png" }
                ]
            },
            {
                id: "disasters",
                title: "Flood Prediction",
                type: "infographic",
                content: [
                    { title: "Radar Vision (SAR)", text: "Synthetic Aperture Radar (SAR) bounces microwave signals off the surface, allowing us to map flood extent even through the thickest clouds and total darkness.", image: "/src/assets/flood_sar.png" },
                    { title: "Soil Moisture Analysis", text: "Sensors like NASA's SMAP monitor ground saturation. If the soil is 'full', even a light rain can trigger a catastrophic flood event.", image: "/src/assets/flood_sar.png" },
                    { title: "Hydrological Modeling", text: "Digital Elevation Models (DEMs) simulate water flow in real-time, allowing for surgical evacuations that save lives while minimizing panic.", image: "/src/assets/flood_sar.png" }
                ]
            },
            {
                id: "pollution",
                title: "Pollution Tracking",
                type: "infographic",
                content: [
                    { title: "Making the Invisible Visible", text: "Satellites like Sentinel-5P provide high-resolution heat maps of human activity, pinpointing toxic nitrogen dioxide plumes and methane leaks in real-time.", image: "/src/assets/pollution_map.png" },
                    { title: "Tracing Super-Emitters", text: "Space-based sensors can now trace industrial leaks back to a specific valve or pipeline, holding polluters accountable globally.", image: "/src/assets/pollution_map.png" },
                    { title: "Urban Heat Islands", text: "Thermal infrared sensors reveal how concrete traps heat. City planners use this space data to design 'cool corridors' with more urban vegetation.", image: "/src/assets/pollution_map.png" }
                ]
            }
        ]
    },
    {
        id: "quizzes",
        title: "Mission Control Quiz",
        icon: Brain,
        description: "Test your knowledge and earn mission badges.",
        levels: [
            { id: "beginner", title: "Cadet Training", difficulty: "Easy" },
            { id: "intermediate", title: "Mission Specialist", difficulty: "Medium" }
        ]
    }
];

import { supabase } from '../lib/supabaseClient';

export interface Achievement {
    id: string;
    title: string;
    icon: any;
    description: string;
    unlocked: boolean;
}

export const staticAchievements = [
    { id: "sky-watcher", title: "Sky Watcher", icon: Target, description: "Ace the Cadet (Beginner) Quiz" },
    { id: "mission-expert", title: "Mission Expert", icon: Award, description: "Ace the Mission Specialist (Intermediate) Quiz" },
    { id: "rocket-scientist", title: "Rocket Scientist", icon: Brain, description: "Ace the Commander (Advanced) Quiz" },

    // Module Badges
    { id: "satellite-master", title: "Satellite Master", icon: Satellite, description: "Complete 'Satellites' Module" },
    { id: "orbit-analyst", title: "Orbit Analyst", icon: Rocket, description: "Complete 'Orbits & Trajectories'" },
    { id: "weather-guardian", title: "Weather Guardian", icon: Rocket, description: "Complete 'Space Weather' Module" },
    { id: "earth-guardian", title: "Earth Guardian", icon: Satellite, description: "Complete 'Earth Observation' Module" },

    // Infographic Badges
    { id: "crop-monitor", title: "Agri-Tech Pro", icon: Satellite, description: "Complete 'Monitoring Crops'" },
    { id: "flood-responder", title: "Disaster Response", icon: Satellite, description: "Complete 'Predicting Floods'" },
    { id: "eco-warrior", title: "Eco Warrior", icon: Satellite, description: "Complete 'Tracking Pollution'" },

    // Visual Recon Badge
    { id: "visual-intel-officer", title: "Visual Intel", icon: Target, description: "Ace the Visual Recon Mission" }
];

// --- Service Functions ---

export const getUserProgress = async (userId: string) => {
    const { data, error } = await supabase
        .from('student_progress')
        .select('*')
        .eq('user_id', userId);

    if (error) {
        console.error('Error fetching progress:', error);
        return [];
    }
    return data || [];
};

export const saveProgress = async (userId: string, itemId: string, type: 'quiz' | 'module' | 'vision' | 'badge', score?: number, maxScore?: number) => {
    const { data, error } = await supabase
        .from('student_progress')
        .upsert({
            user_id: userId,
            item_id: itemId,
            type,
            score,
            max_score: maxScore,
            completed: true,
            completed_at: new Date().toISOString()
        }, { onConflict: 'user_id,item_id' });

    if (error) console.error('Error saving progress:', error);
    return data;
};

export const syncAchievements = async (userId: string, currentProgress: any[]) => {
    const calculated = calculateAchievements(currentProgress);
    const existingBadges = currentProgress.filter(p => p.type === 'badge');
    let hasNew = false;

    // Use Promise.all for parallel saves
    const promises = calculated.map(async (ach) => {
        if (ach.unlocked) {
            // Check if already in DB
            const exists = existingBadges.some(b => b.item_id === ach.id);
            if (!exists) {
                hasNew = true;
                // Award 100 XP bonus for badge? Or just mark it. Let's say 0 score for now to avoid double XP counting if not intended.
                // User didn't ask for XP for badges specifically, just storage.
                await saveProgress(userId, ach.id, 'badge', 0, 0);
            }
        }
    });

    await Promise.all(promises);
    return hasNew;
};

export const calculateTotalXP = (progress: any[]) => {
    let xp = 0;

    // 1. Quizzes: 10 XP per correct answer
    const quizProgress = progress.filter(p => p.type === 'quiz');
    xp += quizProgress.reduce((acc, curr) => acc + ((curr.score || 0) * 10), 0);

    // 2. Modules: 50 XP per completed module topic
    const moduleProgress = progress.filter(p => p.type === 'module');
    xp += moduleProgress.length * 50;

    // 3. Vision: 50 XP per successful analysis
    const visionProgress = progress.filter(p => p.type === 'vision');
    // If we stored score as 50 in database, we can just sum it, or count count * 50
    // In SpaceVisionTab we did: saveProgress(..., 50, 50) -> score is 50.
    // So we can just sum the scores for vision as well.
    xp += visionProgress.reduce((acc, curr) => acc + (curr.score || 0), 0);

    return xp;
};

export const calculateAchievements = (progress: any[]): Achievement[] => {
    // Helper to check if an item is completed
    const isCompleted = (id: string) => progress.some(p => p.item_id === id && p.completed);
    // Helper to check quiz score (e.g., Ace = 100%)
    const isAced = (id: string) => progress.some(p => p.item_id === id && Number(p.score) >= Number(p.max_score) && Number(p.max_score) > 0);

    return staticAchievements.map(ach => ({
        ...ach,
        unlocked: (() => {
            switch (ach.id) {
                case 'sky-watcher': return isAced('quiz-beginner');
                case 'mission-expert': return isAced('quiz-intermediate');
                case 'rocket-scientist': return isAced('quiz-advanced');

                case 'satellite-master': return isCompleted('satellites');
                case 'orbit-analyst': return isCompleted('orbits');
                case 'weather-guardian': return isCompleted('space-weather');
                case 'earth-guardian': return isCompleted('earth-obs');

                case 'crop-monitor': return isCompleted('crops');
                case 'flood-responder': return isCompleted('disasters');
                case 'eco-warrior': return isCompleted('pollution');

                case 'visual-intel-officer': return isAced('quiz-visual-recon');

                default: return false;
            }
        })()
    }));
};

// Backwards compatibility export (will be empty initially, components should use calculateAchievements)
export const achievements = staticAchievements.map(a => ({ ...a, unlocked: false }));

export const getLevelInfo = (xp: number) => {
    // XP per level = 1000 (Simplified linear progression)
    // Level 1: 0-999
    // Level 2: 1000-1999
    const level = Math.floor(xp / 1000) + 1;

    // XP needed for next level total
    const nextLevelXP = level * 1000;

    // XP progress within current level
    const currentLevelBaseXP = (level - 1) * 1000;
    const levelProgress = Math.min(((xp - currentLevelBaseXP) / 1000) * 100, 100);

    let title = "Cadet";
    if (level >= 3) title = "Officer";
    if (level >= 5) title = "Mission Specialist";
    if (level >= 8) title = "Commander";
    if (level >= 11) title = "Admiral";

    return {
        level,
        title,
        nextLevelXP, // Total XP needed to reach next level
        levelProgress, // 0-100%
        currentRank: `${title} Level ${level}`
    };
};


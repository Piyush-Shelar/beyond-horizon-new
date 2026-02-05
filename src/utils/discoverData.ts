import { Rocket, Sun, CloudRain, Zap, Globe, Satellite, Clock } from 'lucide-react';

export const discoverData = {
    featuredInsight: {
        id: 'daily-1',
        title: "Solar Maximum is Here",
        subtitle: "Insight of the Day",
        description: "The Sun has entered its peak activity phase. Expect more auroras and potential satellite disruptions this month.",
        icon: Sun,
        color: "orange",
        linkTarget: "cosmic",
        image: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?q=80&w=2670&auto=format&fit=crop"
    },
    updates: [
        {
            id: 'u1',
            type: 'Event',
            title: "ISS Visible Tonight",
            date: "Today, 19:42",
            icon: Satellite,
            color: "blue",
            linkTarget: "cosmic" // Or profile for saved events
        },
        {
            id: 'u2',
            type: 'Mission',
            title: "Artemis II Update",
            date: "This Week",
            icon: Rocket,
            color: "purple",
            linkTarget: "missions"
        }
    ],
    impactStories: [
        {
            id: 's1',
            title: "Predicting Floods",
            description: "How Sentinel-1 sees through clouds to map flood waters.",
            icon: CloudRain,
            color: "blue",
            linkTarget: "earth"
        },
        {
            id: 's2',
            title: "Precision Agriculture",
            description: "Using infrared data to optimize crop watering.",
            icon: Globe,
            color: "green",
            linkTarget: "earth"
        }
    ],
    didYouKnow: [
        {
            id: 'f1',
            text: "A day on Venus is longer than a year on Venus.",
            icon: Clock,
            color: "pink"
        },
        {
            id: 'f2',
            text: "The ISS orbits Earth every 90 minutes. That's 16 sunrises a day!",
            icon: Satellite,
            color: "cyan"
        }
    ],
    explainers: [
        {
            id: 'e1',
            title: "Orbits 101",
            subtitle: "Physics",
            description: "Why don't satellites fall down?",
            icon: Globe,
            linkTarget: "education"
        },
        {
            id: 'e2',
            title: "Solar Wind",
            subtitle: "Space Weather",
            description: "What happens when the sun sneezes?",
            icon: Zap,
            linkTarget: "education"
        }
    ]
};

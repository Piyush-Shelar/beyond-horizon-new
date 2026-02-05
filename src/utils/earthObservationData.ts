import { Satellite, CloudRain, Droplets, Thermometer, Sprout, AlertTriangle, Shield, Globe, Activity } from 'lucide-react';
import disasterPreNew from '../assets/disaster_pre_new.jpg';
import pollutionClearNew from '../assets/pollution_clear_new.jpg';


export const earthObservationData = [
    {
        id: "agriculture",
        title: "Agriculture",
        icon: Sprout,
        gradient: "from-green-400 to-emerald-600",
        color: "green",
        description: "Monitoring crop health and soil conditions from space.",
        satellite: {
            name: "Sentinel-2",
            type: "Optical Imaging",
            icon: Satellite,
            description: "Captures high-resolution images of vegetation health."
        },
        observation: {
            parameter: "Soil Moisture & NDVI",
            icon: Droplets,
            description: "Detects water content and chlorophyll activity."
        },
        impact: {
            action: "Precision Farming",
            icon: Activity,
            description: "Farmers optimize irrigation and fertilizer use."
        },
        outcome: {
            result: "Food Security",
            icon: Shield,
            description: "Higher yields and sustainable resource management."
        },
        comparison: {
            beforeLabel: "Traditional Farming",
            afterLabel: "Satellite-Guided",
            beforeImage: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=2664&auto=format&fit=crop", // Dry/Basic field
            afterImage: "https://images.unsplash.com/photo-1625246333195-78d9c38ad449?q=80&w=2670&auto=format&fit=crop", // Lush/High-tech field
            description: "Without data, irrigation is guesswork. With satellite data, water is applied exactly where needed."
        }
    },
    {
        id: "climate",
        title: "Climate",
        icon: Thermometer,
        gradient: "from-orange-400 to-red-600",
        color: "orange",
        description: "Tracking global temperature changes and ice melt.",
        satellite: {
            name: "Jason-3",
            type: "Altimetry",
            icon: Satellite,
            description: "Measures sea level rise with millimeter precision."
        },
        observation: {
            parameter: "Sea Surface Temp",
            icon: Thermometer,
            description: "Monitors ocean heat content and circulation."
        },
        impact: {
            action: "Climate Modeling",
            icon: Globe,
            description: "Scientists predict long-term weather patterns."
        },
        outcome: {
            result: "Climate Resilience",
            icon: Shield,
            description: "Better preparation for extreme weather events."
        },
        comparison: {
            beforeLabel: "1980 Ice Extent",
            afterLabel: "2024 Ice Extent",
            beforeImage: "https://images.unsplash.com/photo-1520336681025-a134674044be?q=80&w=2600&auto=format&fit=crop", // Massive Ice Wall
            afterImage: "https://images.unsplash.com/photo-1533580525287-321dc9175d27?q=80&w=2600&auto=format&fit=crop", // Melting/Water
            description: "Visualizing the dramatic loss of polar ice over decades, tracked precisely by altimetry satellites."
        }
    },
    {
        id: "disasters",
        title: "Disasters",
        icon: AlertTriangle,
        gradient: "from-red-500 to-rose-700",
        color: "red",
        description: "Rapid response to floods, fires, and earthquakes.",
        satellite: {
            name: "Sentinel-1",
            type: "Radar (SAR)",
            icon: Satellite,
            description: "Sees through clouds to map flood extent day/night."
        },
        observation: {
            parameter: "Flood Extent",
            icon: CloudRain,
            description: "Maps inundated areas in near real-time."
        },
        impact: {
            action: "Emergency Response",
            icon: Activity,
            description: "Responders prioritize rescue efforts efficiently."
        },
        outcome: {
            result: "Saved Lives",
            icon: Shield,
            description: "Faster evacuations and reduced casualty rates."
        },
        comparison: {
            beforeLabel: "Pre-Disaster",
            afterLabel: "Flood Impact",
            beforeImage: disasterPreNew, // Normal City/River
            afterImage: "https://images.unsplash.com/photo-1545638520-a616428c9b31?q=80&w=2600&auto=format&fit=crop", // Flooded Area
            description: "Satellite-based analysis contrasts the serene pre-event landscape with the catastrophic impact zone, providing vital data for rescue operations."
        }
    },
    {
        id: "pollution",
        title: "Pollution",
        icon: CloudRain, // Using CloudRain as generic for atmosphere
        gradient: "from-gray-400 to-slate-600",
        color: "gray",
        description: "Monitoring air quality and greenhouse gases.",
        satellite: {
            name: "Sentinel-5P",
            type: "Spectrometer",
            icon: Satellite,
            description: "Detects trace gases like NO2 and Ozone."
        },
        observation: {
            parameter: "Air Quality (NO2)",
            icon: CloudRain,
            description: "Concentration of pollutants in the atmosphere."
        },
        impact: {
            action: "Policy Making",
            icon: Globe,
            description: "Governments enforce regulations to reduce emissions."
        },
        outcome: {
            result: "Public Health",
            icon: Shield,
            description: "Reduced respiratory diseases and cleaner cities."
        },
        comparison: {
            beforeLabel: "Clear Atmosphere",
            afterLabel: "High Pollution",
            beforeImage: pollutionClearNew, // Clear City
            afterImage: "https://images.unsplash.com/photo-1528657683120-d6621375d048?q=80&w=2600&auto=format&fit=crop", // Smog City
            description: "Satellites detect invisible gases like NO2, revealing pollution hotspots that ground sensors miss."
        }
    }
];

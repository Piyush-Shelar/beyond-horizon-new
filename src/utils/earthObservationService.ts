import { Satellite, CloudRain, Droplets, Thermometer, Sprout, AlertTriangle, Shield, Globe, Activity, Wind } from 'lucide-react';
import climate1980 from '../assets/climate_1980.png';
import climate2024 from '../assets/climate_2024.png';
import disasterImpact from '../assets/disaster_impact.jpg';
import pollutionHigh from '../assets/pollution_high.jpg';
import disasterPreNew from '../assets/disaster_pre_new.jpg';
import pollutionClearNew from '../assets/pollution_clear_new.jpg';


export interface EarthObservationItem {
    id: string;
    title: string;
    icon: any;
    gradient: string;
    color: string;
    description: string;
    satellite: {
        name: string;
        type: string;
        icon: any; // Lucide Icon
        description: string;
        image?: string; // NEW: Real image of the satellite or better yet, the sensor view
    };
    observation: {
        parameter: string;
        icon: any;
        description: string;
        value?: string; // NEW: Real data value (e.g. "410 ppm")
        date?: string;  // NEW: Date of observation
    };
    impact: {
        action: string;
        icon: any;
        description: string;
    };
    outcome: {
        result: string;
        icon: any;
        description: string;
    };
    comparison: {
        beforeLabel: string;
        afterLabel: string;
        beforeImage: string;
        afterImage: string;
        description: string;
    };
}

// --- Service Functions ---

// 1. DISASTERS: Fetch from NASA EONET
// We look for a recent "Wildfire" or "Flood" to create a specific example.
export const fetchDisasterData = async (): Promise<Partial<EarthObservationItem>> => {
    try {
        // Try multiple categories to find *something* active
        const res = await fetch('https://eonet.gsfc.nasa.gov/api/v3/events?status=open&limit=10&category=wildfires,severeStorms,floods');
        const data = await res.json();

        // Find first valid event with coordinates
        const event = data.events?.find((e: any) => e.geometry && e.geometry.length > 0);

        if (event) {
            const coords = event.geometry[0].coordinates; // [lon, lat]
            const date = new Date(event.geometry[0].date).toISOString().split('T')[0];

            // Generate "Real Time" satellite context from event details
            const lat = coords[1];
            const lon = coords[0];

            return {
                description: `Tracking active events like '${event.title}'. Detected by satellite constellation networks.`,
                observation: {
                    parameter: "Anomaly Detected",
                    icon: AlertTriangle,
                    description: `Event coordinates: ${lat.toFixed(2)}°N, ${lon.toFixed(2)}°E.`,
                    value: "Active Alert",
                    date: date
                },
                comparison: {
                    beforeLabel: "Pre-Event",
                    afterLabel: "Impact Zone",
                    // Visuals are static specifically because generating dynamic satellite imagery crops of random coordinates 
                    // requires a complex backend tile stitching service. We prioritize high-quality visuals here.
                    beforeImage: disasterPreNew, // Using new user image
                    afterImage: disasterImpact, // Using real asset
                    description: `Satellite-based analysis contrasts the serene pre-event landscape with the catastrophic impact of '${event.title}', providing vital data for rescue operations.`
                }
            };
        }
    } catch (e) {
        console.warn("EONET fetch failed", e);
    }
    return {};
};

// 2. POLLUTION: Fetch from Open-Meteo Air Quality (Replaces OpenAQ v2)
export const fetchPollutionData = async (): Promise<Partial<EarthObservationItem>> => {
    try {
        // Fetch Delhi (known for variable air quality) or user location if possible. 
        // Using Berlin for stability or Delhi for contrast? Let's use Delhi (28.61, 77.20) for significant numbers.
        const res = await fetch('https://air-quality-api.open-meteo.com/v1/air-quality?latitude=28.61&longitude=77.20&current=pm2_5');
        const data = await res.json();

        if (data.current && data.current.pm2_5) {
            const pmVal = data.current.pm2_5;
            const unit = data.current_units?.pm2_5 || 'µg/m³';
            const time = new Date(data.current.time).toLocaleTimeString();

            return {
                description: `Monitoring air quality in New Delhi. Real-time sensor data provided by Open-Meteo.`,
                observation: {
                    parameter: "PM 2.5 Concentration",
                    icon: Wind,
                    description: `Fine particulate matter concentration.`,
                    value: `${pmVal} ${unit}`,
                    date: `Data: ${time}`
                }
            };
        }
    } catch (e) {
        console.warn("Open-Meteo fetch failed", e);
    }
    return {};
};


// 3. CLIMATE: Fetch Global Temp Anomaly (Global Warming API or Fallback)
export const fetchClimateData = async (): Promise<Partial<EarthObservationItem>> => {
    try {
        const res = await fetch('https://global-warming.org/api/temperature-api');
        if (!res.ok) throw new Error('API Error');

        const data = await res.json();

        // data.result is array of { time: "2024.04", station: "1.02", land: "1.56" }
        if (data.result && data.result.length > 0) {
            const latest = data.result[data.result.length - 1]; // Last entry
            return {
                description: "Tracking global temperature anomalies versus pre-industrial baselines.",
                observation: {
                    parameter: "Global Temp Anomaly",
                    icon: Thermometer,
                    description: `Deviation from 1951-1980 mean.`,
                    value: `+${latest.station}°C`,
                    date: `Period: ${latest.time}`
                }
            };
        }
    } catch (e) {
        console.warn("Climate API failed", e);
        // Fallback with a generally accurate recent value if API is down
        return {
            observation: {
                parameter: "Global Temp Anomaly",
                icon: Thermometer,
                description: `Deviation from 1951-1980 mean.`,
                value: `+1.18°C`, // 2024 approx
                date: `Estimated 2025`
            }
        }
    }
    return {};
};


export const fetchEarthObservationData = async (): Promise<EarthObservationItem[]> => {
    // Start with the base structure (educational backbone)
    const baseData: EarthObservationItem[] = [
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
                parameter: "Vegetation Index (NDVI)",
                icon: Droplets,
                description: "Detects water content and chlorophyll activity.",
                value: "Live Index",
                date: "Daily Revisit"
            },
            impact: {
                action: "Precision Farming",
                icon: Activity,
                description: "Farmers optimize irrigation and fertilizer use based on satellite maps."
            },
            outcome: {
                result: "Food Security",
                icon: Shield,
                description: "Higher yields and sustainable resource management."
            },
            comparison: {
                beforeLabel: "Traditional Farming",
                afterLabel: "Satellite-Guided",
                beforeImage: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=2664&auto=format&fit=crop",
                afterImage: "https://images.unsplash.com/photo-1625246333195-78d9c38ad449?q=80&w=2670&auto=format&fit=crop",
                description: "Without data, irrigation is guesswork. With satellite data, water is applied exactly where needed."
            }
        },
        {
            id: "climate",
            title: "Climate",
            icon: Thermometer,
            gradient: "from-orange-400 to-red-600",
            color: "orange",
            description: "Tracking global temperature changes.",
            satellite: {
                name: "Jason-3 / Sentinel-6",
                type: "Altimetry",
                icon: Satellite,
                description: "Measures sea level rise with millimeter precision."
            },
            observation: {
                parameter: "Sea Surface Temp",
                icon: Thermometer,
                description: "Monitors ocean heat content and circulation.",
                value: "Loading...", // Dynamic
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
                beforeImage: climate1980,
                afterImage: climate2024,
                description: "Visualizing the dramatic loss of polar ice over decades."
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
                parameter: "Event Detection",
                icon: CloudRain,
                description: "Maps inundated areas in near real-time.",
                value: "Scanning...", // Dynamic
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
                afterLabel: "Impact Zone",
                beforeImage: disasterPreNew,
                afterImage: disasterImpact,
                description: "Satellite-based analysis contrasts the serene pre-event landscape with the catastrophic impact zone, providing vital data for rescue operations."
            }
        },
        {
            id: "pollution",
            title: "Pollution",
            icon: CloudRain,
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
                icon: Wind,
                description: "Concentration of pollutants in the atmosphere.",
                value: "Loading...", // Dynamic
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
                beforeImage: pollutionClearNew,
                afterImage: pollutionHigh,
                description: "Satellites detect invisible gases, revealing pollution hotspots that ground sensors miss."
            }
        }
    ];

    // Fetch dynamic overrides
    const [disasterUpdates, pollutionUpdates, climateUpdates] = await Promise.all([
        fetchDisasterData(),
        fetchPollutionData(),
        fetchClimateData()
    ]);

    // Merge logic
    return baseData.map(item => {
        if (item.id === 'disasters' && Object.keys(disasterUpdates).length > 0) {
            return {
                ...item,
                ...disasterUpdates,
                observation: {
                    ...item.observation,
                    ...disasterUpdates.observation
                },
                comparison: {
                    ...item.comparison,
                    ...disasterUpdates.comparison as any
                }
            };
        }
        if (item.id === 'pollution' && Object.keys(pollutionUpdates).length > 0) {
            return {
                ...item,
                ...pollutionUpdates,
                observation: {
                    ...item.observation,
                    ...pollutionUpdates.observation
                }
            };
        }
        if (item.id === 'climate' && Object.keys(climateUpdates).length > 0) {
            return {
                ...item,
                ...climateUpdates,
                observation: {
                    ...item.observation,
                    ...climateUpdates.observation
                }
            };
        }
        return item;
    });
};

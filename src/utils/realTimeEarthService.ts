
// NASA EONET API for Disasters
const EONET_API = 'https://eonet.gsfc.nasa.gov/api/v3/events';

// Open-Meteo Air Quality API
const AIR_QUALITY_API = 'https://air-quality-api.open-meteo.com/v1/air-quality';

export interface DisasterEvent {
    id: string;
    title: string;
    category: string;
    date: string;
    coordinates: [number, number]; // Log, Lat
}

export interface AirQualityData {
    aqi: number;
    no2: number;
    so2: number;
    pm2_5: number;
}

export const fetchActiveDisasters = async (limit = 5): Promise<DisasterEvent[]> => {
    try {
        const response = await fetch(`${EONET_API}?status=open&limit=${limit}`);
        const data = await response.json();

        return data.events.map((event: any) => ({
            id: event.id,
            title: event.title,
            category: event.categories[0]?.title || 'Unknown',
            date: event.geometry[0]?.date,
            coordinates: event.geometry[0]?.coordinates || [0, 0]
        }));
    } catch (error) {
        console.error("Failed to fetch EONET data:", error);
        return [];
    }
};

export const fetchAirQuality = async (lat: number, lng: number): Promise<AirQualityData | null> => {
    try {
        // Fetch US AQI, NO2, SO2, PM2.5
        const response = await fetch(`${AIR_QUALITY_API}?latitude=${lat}&longitude=${lng}&current=us_aqi,nitrogen_dioxide,sulphur_dioxide,pm2_5`);
        const data = await response.json();

        if (!data.current) return null;

        return {
            aqi: data.current.us_aqi,
            no2: data.current.nitrogen_dioxide,
            so2: data.current.sulphur_dioxide,
            pm2_5: data.current.pm2_5
        };
    } catch (error) {
        console.error("Failed to fetch Air Quality:", error);
        return null;
    }
};

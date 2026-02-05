
import * as Astronomy from 'astronomy-engine';

// --- Types ---
export interface SkyEvent {
    id: string;
    type: 'ISS' | 'Meteor' | 'Conjunction' | 'Eclipse' | 'Aurora' | 'Moon' | 'Season';
    name: string;
    date: string;
    visibility: string; // Dynamic status e.g. "Good", "Global Event", "Totality"
    details: string;
    direction?: string;
    peakTime?: string; // e.g. "2026-08-12T02:00:00Z" (ISO) or human readable
    peakISO?: string; // For countdown logic
    separation?: string; // For Conjunctions
    mapType?: 'Point' | 'Polyline' | 'Polygon';
    mapData?: any; // GeoJSON or path array
}

// --- Constants ---
const MAJOR_METEOR_SHOWERS = [
    { name: 'Quadrantids', month: 0, day: 3, zhr: 110 },
    { name: 'Lyrids', month: 3, day: 22, zhr: 18 },
    { name: 'Eta Aquariids', month: 4, day: 6, zhr: 50 },
    { name: 'Perseids', month: 7, day: 12, zhr: 100 },
    { name: 'Draconids', month: 9, day: 8, zhr: 10 },
    { name: 'Orionids', month: 9, day: 21, zhr: 20 },
    { name: 'Leonids', month: 10, day: 17, zhr: 15 },
    { name: 'Geminids', month: 11, day: 14, zhr: 150 },
    { name: 'Ursids', month: 11, day: 22, zhr: 10 },
];

export const generateUpcomingEvents = async (limit = 10): Promise<SkyEvent[]> => {
    const events: SkyEvent[] = [];
    const now = new Date();
    const oneYearLater = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000);

    // 1. Meteor Showers (Next 12 Months)
    MAJOR_METEOR_SHOWERS.forEach(shower => {
        let peakDate = new Date(now.getFullYear(), shower.month, shower.day, 2, 0, 0); // 2 AM local approx
        if (peakDate < now) {
            peakDate.setFullYear(now.getFullYear() + 1);
        }
        if (peakDate < oneYearLater) {
            events.push({
                id: `meteor-${shower.name}-${peakDate.getFullYear()}`,
                type: 'Meteor',
                name: `${shower.name} Meteor Shower`,
                date: peakDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
                visibility: 'Global Event',
                details: `Annual meteor shower. ZHR ~${shower.zhr}. Best viewing after midnight.`,
                peakISO: peakDate.toISOString(),
                peakTime: peakDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                direction: 'Zenith',
            });
        }
    });

    // 2. Next Solar Eclipse
    const solarEclipse = Astronomy.SearchGlobalSolarEclipse(now);
    if (solarEclipse && solarEclipse.peak.date < oneYearLater) {
        events.push({
            id: 'solar-eclipse',
            type: 'Eclipse',
            name: `${solarEclipse.kind} Solar Eclipse`,
            date: solarEclipse.peak.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
            visibility: 'Path Dependent',
            details: `Global solar eclipse event. Check map for visibility path.`,
            peakISO: solarEclipse.peak.date.toISOString(),
            peakTime: solarEclipse.peak.date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            direction: 'Sun',
        });
    }

    // 3. Next Lunar Eclipse
    const lunarEclipse = Astronomy.SearchLunarEclipse(now);
    if (lunarEclipse && lunarEclipse.peak.date < oneYearLater) {
        events.push({
            id: 'lunar-eclipse',
            type: 'Eclipse',
            name: `${lunarEclipse.kind} Lunar Eclipse`,
            date: lunarEclipse.peak.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
            visibility: 'Night Side',
            details: `Lunar eclipse visible from the night side of Earth.`,
            peakISO: lunarEclipse.peak.date.toISOString(),
            peakTime: lunarEclipse.peak.date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            direction: 'Moon',
        });
    }

    // 4. Next Full Moon (Supermoon check is complex, basic Full Moon for now)
    // Astronomy.SearchMoonPhase searches for specific phase angle.
    // 0 = New, 90 = First Quarter, 180 = Full, 270 = Last Quarter.
    const fullMoon = Astronomy.SearchMoonPhase(180, now, 60);
    if (fullMoon) {
        events.push({
            id: 'full-moon',
            type: 'Moon',
            name: 'Full Moon',
            date: fullMoon.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
            visibility: 'Global',
            details: '100% Illumination. Bright night sky.',
            peakISO: fullMoon.date.toISOString(),
            peakTime: fullMoon.date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            direction: 'Moon',
        });
    }

    // 5. Seasons (Equinox/Solstice)
    const seasons = Astronomy.Seasons(now.getFullYear());
    // Find first one after 'now'
    const seasonEvents = [
        { name: 'March Equinox', date: seasons.mar_equinox.date },
        { name: 'June Solstice', date: seasons.jun_solstice.date },
        { name: 'September Equinox', date: seasons.sep_equinox.date },
        { name: 'December Solstice', date: seasons.dec_solstice.date },
    ];

    // Check next year too if close to end of year
    const nextSeasons = Astronomy.Seasons(now.getFullYear() + 1);
    seasonEvents.push(
        { name: 'March Equinox', date: nextSeasons.mar_equinox.date },
        { name: 'June Solstice', date: nextSeasons.jun_solstice.date }
    );

    const nextSeason = seasonEvents.find(s => s.date > now);
    if (nextSeason) {
        events.push({
            id: 'season',
            type: 'Season',
            name: nextSeason.name,
            date: nextSeason.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
            visibility: 'Global',
            details: 'Astronomical change of season.',
            peakISO: nextSeason.date.toISOString(),
            peakTime: nextSeason.date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        });
    }

    // Sort by date
    events.sort((a, b) => new Date(a.peakISO!).getTime() - new Date(b.peakISO!).getTime());

    return events.slice(0, limit);
};


// --- Helpers ---

// Haversine Distance (km)
export const getDistanceKm = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371; // Radius of the earth in km
    const dLat = deg2rad(lat2 - lat1);
    const dLon = deg2rad(lon2 - lon1);
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
};

const deg2rad = (deg: number) => {
    return deg * (Math.PI / 180);
};

// --- API Fetchers ---

// 3. Geomagnetic Storm (NOAA)
// Returns current Kp index (0-9)
export const fetchKpIndex = async (): Promise<{ kp: number, scale: string }> => {
    try {
        // Fetching standard NOAA planetary K-index (1-minute or estimated)
        // Since we can't depend on the heavy JSON, we'll try the 'planetary-k-index.json' which is lighter
        const response = await fetch('https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json');
        const data = await response.json();
        // data format: [ ["time_tag", "kp_index", ...], ["2026-...", "3.33", ...] ]
        // Get last entry
        if (Array.isArray(data) && data.length > 1) {
            const lastEntry = data[data.length - 1]; // [time, kp, ...]
            const kp = parseFloat(lastEntry[1]);

            let scale = 'Geomagnetic Quiet';
            if (kp >= 5) scale = 'G1 (Minor) Storm';
            if (kp >= 6) scale = 'G2 (Moderate) Storm';
            if (kp >= 7) scale = 'G3 (Strong) Storm';
            if (kp >= 8) scale = 'G4 (Severe) Storm';
            if (kp >= 9) scale = 'G5 (Extreme) Storm';

            return { kp, scale };
        }
        return { kp: 1, scale: 'Quiet' };
    } catch (e) {
        console.warn('Failed to fetch NOAA Kp', e);
        return { kp: 2, scale: 'Quiet (Fallback)' }; // Fallback
    }
};

// --- Orbital Math Helpers ---

// --- Orbital Math Helpers ---

export const MAGNETIC_NORTH = { lat: 80.65, lon: -72.68 };

// Destination Point Formula (Haversine Type) - Calculates lat/lon given start, distance, bearing
export const getDestinationPoint = (lat: number, lon: number, distKm: number, bearingDeg: number): [number, number] => {
    const R = 6371;
    const brng = bearingDeg * (Math.PI / 180);
    const lat1 = lat * (Math.PI / 180);
    const lon1 = lon * (Math.PI / 180);

    const lat2 = Math.asin(Math.sin(lat1) * Math.cos(distKm / R) + Math.cos(lat1) * Math.sin(distKm / R) * Math.cos(brng));
    const lon2 = lon1 + Math.atan2(Math.sin(brng) * Math.sin(distKm / R) * Math.cos(lat1), Math.cos(distKm / R) - Math.sin(lat1) * Math.sin(lat2));

    return [lat2 * (180 / Math.PI), lon2 * (180 / Math.PI)];
};

// Simulated Zhang-Paxton Model for Aurora Oval
// Returns a polygon forming the auroral oval based on Kp index
export const getAuroraOvalCoordinates = (kp: number, radiusMultiplier: number = 1.0) => {
    const points: [number, number][] = [];
    const centerLat = MAGNETIC_NORTH.lat;
    const centerLon = MAGNETIC_NORTH.lon;

    // Model: Oval expands significantly with Kp
    // Base radius (magnetic degrees) at Kp=0 is approx 18 degrees.
    // Expansion: ~2.2 degrees per Kp unit.
    const expansion = kp * 2.2;
    const radiusDeg = (18 + expansion) * radiusMultiplier;
    const distKm = radiusDeg * 111.32;

    for (let i = 0; i <= 360; i += 5) {
        points.push(getDestinationPoint(centerLat, centerLon, distKm, i));
    }
    return points;
};

// Determine max visibility latitude (Red Line) - the horizon limit
export const getAuroraVisibilityLat = (kp: number) => {
    // Determine the southernmost edge of the oval (magnetic)
    const ovalEdgeMagLat = 90 - (18 + kp * 2.2);
    // Visibility is approx 15 degrees further south (due to height of aurora ~100-400km)
    return ovalEdgeMagLat - 15; // In Magnetic Coordinates approx
    // For simplicity in the UI check, we return a "Distance from Pole" metric or simple Lat threshold?
    // Let's return the simplified geographic threshold for "average" longevity.
    // 80.65 - (18 + kp*2.2 + 15)
    return 80.65 - (33 + kp * 2.2);
};

const getGMST = (date: Date) => {
    const julianDate = date.getTime() / 86400000 + 2440587.5;
    const D = julianDate - 2451545.0;
    let gmst = 18.697374558 + 24.06570982441908 * D;
    gmst = gmst % 24;
    if (gmst < 0) gmst += 24;
    return gmst;
};

// Calculate where a star (RA/Dec) is currently directly overhead (Sub-stellar point)
// RA in hours, Dec in degrees
const getSubstellarPoint = (ra: number, dec: number, date: Date) => {
    const gmst = getGMST(date);
    // Longitude = RA - GMST (in hours) * 15 per hour
    // But RA is fixed. Earth rotates.
    // Lng = (RA - GST) * 15
    let lng = (ra - gmst) * 15;
    // Normalize to -180 to 180
    if (lng > 180) lng -= 360;
    if (lng < -180) lng += 360;

    return [dec, lng] as [number, number]; // [lat, lng]
};

// Known Meteor Radiants (RA in hours, Dec in degrees)
const RADIANTS: Record<string, { ra: number, dec: number }> = {
    'Perseids': { ra: 3.07, dec: 58 },   // Per (Alpha Persei approx)
    'Geminids': { ra: 7.47, dec: 33 },   // Gem
    'Lyrids': { ra: 18.07, dec: 34 },    // Lyr
};


// 2. Process Events with Dynamic Geometry & Weather
export const processSkyEvents = (events: SkyEvent[], cloudCover?: number, conjunctionData?: any, userPos?: { lat: number, lon: number }): SkyEvent[] => {
    return events.map(event => {
        const now = new Date();
        let mapData = event.mapData;
        let visibility = event.visibility; // Start with default (usually Global Event or Good)
        let direction = event.direction;
        let details = event.details;

        // --- CLOUD COVER CHECK (Global downgrade) ---
        if (typeof cloudCover === 'number' && cloudCover > 75) {
            // Only downgrade if it was previously Good or Partial
            if (!visibility.includes('Not Visible') && !visibility.includes('Obscured')) {
                visibility = 'Obscured (Cloudy)';
            }
        }

        // --- CONJUNCTION LIVE DATA ---
        if (event.type === 'Conjunction' && conjunctionData && conjunctionData.separation) {
            details = `Live Angular Separation: ${conjunctionData.separation}. ${conjunctionData.details}`;
            if (conjunctionData.isConjunction) {
                visibility = 'Visible Now!'; // Upgrade if they are actually close
            } else {
                // If widely separated, maybe change text? But event might be in future.
                // Keep default visibility but add live info.
            }
        }

        // --- AURORA VISIBILITY ---
        if (event.type === 'Aurora') {
            const kpString = event.details?.match(/Kp-index: (\d+(\.\d+)?)/)?.[1];
            const kp = kpString ? parseFloat(kpString) : 5;

            // Dynamic Map Data (Oval)
            // We can let the map component generate it live to save bandwidth, 
            // but we can set visibility here.

            // Badge / Status Update
            if (userPos) {
                const visLat = getAuroraVisibilityLat(kp);
                // Check North Hemisphere Logic (Aurora Borealis)
                if (userPos.lat >= visLat) {
                    visibility = 'Visible (Horizon Glow)';
                    direction = 'Look North';
                } else if (userPos.lat >= visLat - 5) {
                    visibility = 'POTENTIAL HORIZON GLOW';
                    direction = 'Look North (Horizon)';
                } else {
                    visibility = 'High Latitude Event';
                }
            } else {
                visibility = `Global Event (Kp ${kp})`;
            }
        }

        // --- DYNAMIC METEOR RADIANT ---
        if (event.type === 'Meteor') {
            let radiant = RADIANTS['Perseids'];
            if (event.name.includes('Geminid')) radiant = RADIANTS['Geminids'];
            if (event.name.includes('Lyrid')) radiant = RADIANTS['Lyrids'];

            // 1. Map Data (Zenith)
            const zenith = getSubstellarPoint(radiant.ra, radiant.dec, now);
            mapData = zenith;

            // 2. Global Visibility Only
            visibility = 'Global Event';
            // General direction based on Hemisphere of the Radiant
            direction = radiant.dec > 0 ? "Northern Hemisphere (Best)" : "Southern Hemisphere (Best)";
        }

        // --- ECLIPSE PATH & OBSCURATION ---
        if (event.type === 'Eclipse' && event.date.includes('2026')) {
            // Total Solar Eclipse 2026 Path (Approximated Polygon)
            mapData = [
                [75, -20], [70, -10], [65, -5], [63, 0], [45, 0], // Greenland/Iceland
                [43, -5], [40, -4], [39, 2], [41, 4], [43, 0],   // Spain
                [60, 10], [80, 0]
            ];

            // Default
            visibility = 'Global Event';

            // Calculate Obscuration if we know User Location
            if (userPos) {
                const p1 = { lat: 65, lon: -18 };
                const p2 = { lat: 40, lon: -4 };

                // Distance to line segment p1-p2
                const dist = getDistanceFromLine(userPos, p1, p2);

                // Max radius for partial ~3000km
                const maxRad = 3500;
                if (dist < 100) {
                    visibility = 'Path of Totality';
                    details = 'You are in the path of totality! 100% Obscuration.';
                } else if (dist < maxRad) {
                    const obscurity = Math.round(100 * (1 - dist / maxRad));
                    visibility = `${obscurity}% Partial`;
                    details = `Partial Eclipse visible. ${obscurity}% obscuration expected.`;
                } else {
                    visibility = 'Not Visible';
                    details = 'Eclipse strictly not visible from your location.';
                }
            }

            // TIME CHECK: Is it over? (Temporal Global)
            const peakTime = new Date(event.peakISO || now);
            const endTime = new Date(peakTime.getTime() + 4 * 60 * 60 * 1000);
            if (now > endTime) {
                visibility = 'Event Concluded';
            }
        }

        return { ...event, visibility, mapData, direction, details };
    });
};

// Helper for Line Segment Distance (Approx)
function getDistanceFromLine(p: { lat: number, lon: number }, a: { lat: number, lon: number }, b: { lat: number, lon: number }) {
    // Simple approach: Check distance to both ends and mid points? 
    // Let's iterate a few points on line.
    const steps = 10;
    let minD = 50000;
    for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const l = a.lat + t * (b.lat - a.lat);
        const ln = a.lon + t * (b.lon - a.lon);
        const d = getDistanceKm(p.lat, p.lon, l, ln);
        if (d < minD) minD = d;
    }
    return minD;
}

// ISS Visibility Check
export const checkISSVisibility = (issLat: number, issLon: number, userLat: number, userLon: number): boolean => {
    const dist = getDistanceKm(issLat, issLon, userLat, userLon);
    return dist < 1500;
};

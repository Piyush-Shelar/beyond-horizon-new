// Local Keplerian Geometry Engine
// Eliminates dependence on JPL Horizons API Proxy
// Calculates Geocentric RA/Dec for Conjunctions (Venus/Jupiter)

const D2R = Math.PI / 180;
const R2D = 180 / Math.PI;

interface OrbitalElements {
    N: number; // Longitude of Ascending Node
    i: number; // Inclination
    w: number; // Argument of Perihelion
    a: number; // Semi-major axis
    e: number; // Eccentricity
    M0: number; // Mean Anomaly at epoch
    n: number; // Mean Daily Motion
}

// Low-precision J2000 elements (sufficient for visual conjunction check)
const ELEMENTS: Record<string, OrbitalElements> = {
    Venus: { N: 76.68, i: 3.39, w: 131.57, a: 0.7233, e: 0.0068, M0: 50.42, n: 1.6021 },
    Jupiter: { N: 100.45, i: 1.30, w: 273.88, a: 5.2043, e: 0.0485, M0: 19.90, n: 0.0831 },
    Earth: { N: 0.0, i: 0.0, w: 102.9, a: 1.0000, e: 0.0167, M0: 100.46, n: 0.9856 }
};

function solveKepler(M: number, e: number): number {
    let E = M;
    for (let i = 0; i < 5; i++) {
        E = M + e * Math.sin(E);
    }
    return E;
}

function getHeliocentricCoords(body: OrbitalElements, d: number) {
    const M = (body.M0 + body.n * d) * D2R;
    const E = solveKepler(M, body.e);

    // X, Y in orbital plane
    const x = body.a * (Math.cos(E) - body.e);
    const y = body.a * Math.sqrt(1 - body.e * body.e) * Math.sin(E);

    // Rotate to Ecliptic
    const w = body.w * D2R;
    const i = body.i * D2R;
    const N = body.N * D2R;

    const r = Math.sqrt(x * x + y * y);
    const v = Math.atan2(y, x);

    const xe = r * (Math.cos(N) * Math.cos(v + w) - Math.sin(N) * Math.sin(v + w) * Math.cos(i));
    const ye = r * (Math.sin(N) * Math.cos(v + w) + Math.cos(N) * Math.sin(v + w) * Math.cos(i));
    const ze = r * (Math.sin(v + w) * Math.sin(i));

    return { x: xe, y: ye, z: ze };
}

export const calculatePlanetPosition = (planetName: string, date = new Date()) => {
    // Days since J2000
    const d = (date.getTime() - 946727935816) / 86400000;

    const body = ELEMENTS[planetName];
    if (!body) return null;
    const earth = ELEMENTS['Earth'];

    const pos = getHeliocentricCoords(body, d);
    const earthPos = getHeliocentricCoords(earth, d);

    // Geocentric Coords
    const x = pos.x - earthPos.x;
    const y = pos.y - earthPos.y;
    const z = pos.z - earthPos.z;

    // RA/Dec
    // Obliquity of Ecliptic (approx)
    const obl = 23.44 * D2R;

    // Rotate from Ecliptic to Equatorial
    const x_eq = x;
    const y_eq = y * Math.cos(obl) - z * Math.sin(obl);
    const z_eq = y * Math.sin(obl) + z * Math.cos(obl);

    const ra = Math.atan2(y_eq, x_eq) * R2D;
    const dec = Math.atan2(z_eq, Math.sqrt(x_eq * x_eq + y_eq * y_eq)) * R2D;
    const dist = Math.sqrt(x * x + y * y + z * z);

    return {
        name: planetName,
        ra: (ra < 0 ? ra + 360 : ra),
        dec: dec,
        dist: dist
    };
};

export interface EphemerisData {
    name: string;
    ra: number;
    dec: number;
    dist: number;
    timestamp: string;
}

// Legacy Bridge (mimics fetch)
export const fetchBodyPosition = async (_id: string, name: string): Promise<EphemerisData | null> => {
    try {
        const d = calculatePlanetPosition(name);
        return d ? { ...d, timestamp: new Date().toISOString() } : null;
    } catch (e) {
        return null;
    }
};

export const getConjunctionStatus = async () => {
    const venus = calculatePlanetPosition('Venus');
    const jupiter = calculatePlanetPosition('Jupiter');

    if (venus && jupiter) {
        const toRad = (d: number) => d * Math.PI / 180;
        const dRA = toRad(venus.ra - jupiter.ra);
        const lat1 = toRad(venus.dec);
        const lat2 = toRad(jupiter.dec);

        const angleRad = Math.acos(Math.sin(lat1) * Math.sin(lat2) + Math.cos(lat1) * Math.cos(lat2) * Math.cos(dRA));
        const angleDeg = angleRad * 180 / Math.PI;

        return {
            isConjunction: angleDeg < 5,
            separation: angleDeg.toFixed(1) + '°',
            details: `Live Separation: ${angleDeg.toFixed(2)}° (Venus-Jupiter)`
        };
    }

    return {
        isConjunction: false,
        separation: '--',
        details: 'Planetary Data Unavailable'
    };
};

// Sub-stellar point calculation (simplified) for finding geographic visualization point
export const calculatePlanetGeographic = (name: string, date = new Date()) => {
    const pos = calculatePlanetPosition(name, date);
    if (!pos) return null;

    // GMST (Greenwich Mean Sidereal Time) approximation
    const d = (date.getTime() - 946727935816) / 86400000;
    const GMST = (18.697374558 + 24.06570982441908 * d) % 24;
    const GMSTdeg = GMST * 15;

    // Geographic Lat = Declination
    const lat = pos.dec;

    // Geographic Lon = RA - GMST (normalized to -180..180)
    // RA is in degrees here (from calculatePlanetPosition)
    let lon = pos.ra - GMSTdeg;
    lon = ((lon % 360) + 360) % 360; // 0..360
    if (lon > 180) lon -= 360;

    return { lat, lon, name, ra: pos.ra, dec: pos.dec };
};

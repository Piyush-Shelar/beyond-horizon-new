


// --- Types ---
interface LatLng {
    lat: number;
    lng: number;
}

// --- 1. Date Line Crossing Fix ---
// Splits a path into multiple segments if it jumps across the 180th meridian.
export const splitPathAtDateLine = (path: { lat: number; lng: number }[]): LatLng[][] => {
    if (!path || path.length === 0) return [];

    const segments: LatLng[][] = [];
    let currentSegment: LatLng[] = [path[0]];

    for (let i = 1; i < path.length; i++) {
        const prev = path[i - 1];
        const curr = path[i];

        // If longitude jumps by more than 180 deg, it's a date line cross
        if (Math.abs(curr.lng - prev.lng) > 180) {
            segments.push(currentSegment);
            currentSegment = [curr];
        } else {
            currentSegment.push(curr);
        }
    }
    segments.push(currentSegment);
    return segments;
};

// --- 2. Terminator (Day/Night) Polygon ---
// Calculates the coordinates of the terminator (shadow line) for a given date.

const D2R = Math.PI / 180;
const R2D = 180 / Math.PI;

function getSunPosition(date: Date) {
    // Julian Date
    const centuries = (date.getTime() / 86400000.0 + 2440587.5 - 2451545.0) / 36525.0;

    // Sun longitude and mean anomaly
    const longitude = (280.46646 + 36000.76983 * centuries) % 360;
    const anomaly = (357.52911 + 35999.05029 * centuries) % 360;

    // Ecliptic longitude
    const eclipticLongitude = longitude + 1.914602 * Math.sin(anomaly * D2R) + 0.019993 * Math.sin(2 * anomaly * D2R);

    // Obliquity of the ecliptic
    const obliquity = 23.439291 - 0.01300416 * centuries;

    // Sun Declination
    const declination = Math.asin(Math.sin(obliquity * D2R) * Math.sin(eclipticLongitude * D2R)) * R2D;

    // Equation of time (for RA/GHA) - Approximation
    // Actually we just need the relation to UTC.
    // Sub-solar longitude = -15 * (UTC_hours + EquationOfTime_hours)
    // Simplified: Sun tracks roughly -15 deg per hour from Greenwich noon.
    // Accurate: lat = declination, lng = -15 * (GMT_decimal - 12) + EoT... this is creating bugs mostly.

    // Let's use the standard "Greenwich Hour Angle" approach

    // This is getting complex for a "glance" UI.
    // Let's use a simpler heuristic for Sun Longitude:
    // At UTC 12:00, Sun is near 0° Longitude. At UTC 00:00, Sun is near 180°.
    // Lng = -(UTC_hours - 12) * 15.

    const utcHours = date.getUTCHours() + date.getUTCMinutes() / 60 + date.getUTCSeconds() / 3600;
    const sunLng = -(utcHours - 12) * 15;

    return { lat: declination, lng: sunLng };
}

export const getTerminatorPolygon = (date: Date): LatLng[] => {
    const sunPos = getSunPosition(date);
    const sunLat = sunPos.lat;
    const sunLng = sunPos.lng;

    // We want the circle 90 degrees from the sun.
    // Lat/Lon of points on the circle.

    const latLngs: LatLng[] = [];
    const step = 2; // Degrees

    // Formulas from spherical trigonometry for great circle
    // For a point (lat, lng) to be 90 deg from (sunLat, sunLng):
    // sin(lat)*sin(sunLat) + cos(lat)*cos(sunLat)*cos(lng - sunLng) = cos(90) = 0
    // => tan(lat) = -1 / (tan(sunLat) * cos(lng - sunLng))
    // We iterate lng from -180 to 180.

    for (let l = -180; l <= 180; l += step) {
        const delta = l - sunLng;
        const latRad = Math.atan(-Math.cos(delta * D2R) / Math.tan(sunLat * D2R));
        latLngs.push({ lat: latRad * R2D, lng: l });
    }

    // Close the polygon to cover the night side.
    // If Sun is North (Summer), Night is South. 
    // We need to enclose the South Pole if Sun Dist > 0 (North), or North Pole if Sun < 0.
    // Wait, the "Night" polygon needs to be the area NOT facing the sun.
    // The great circle divides the world.

    // Simple closure: Add points at the "dark" pole for -180 and 180.
    const antiSunLat = -sunLat;
    if (antiSunLat > 0) {
        // Night viewing North Pole?
        latLngs.push({ lat: 90, lng: 180 });
        latLngs.push({ lat: 90, lng: -180 });
    } else {
        // Night viewing South Pole
        latLngs.push({ lat: -90, lng: 180 });
        latLngs.push({ lat: -90, lng: -180 });
    }

    return latLngs;
};

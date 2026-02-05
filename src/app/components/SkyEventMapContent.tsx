import { useEffect, useRef, useLayoutEffect } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './SkyEventMapContent.css';
import { SkyEvent, getAuroraOvalCoordinates, getAuroraVisibilityLat, MAGNETIC_NORTH, getDestinationPoint } from '../../utils/skyEventsService';
import { calculatePlanetGeographic } from '../../utils/nasaService';
import { splitPathAtDateLine, getTerminatorPolygon } from '../../utils/mapUtils';
import * as SunCalc from 'suncalc';

// Fix for default marker icons in Vanilla Leaflet (Webpack/Vite issue)
const iconUrl = 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png';
const shadowUrl = 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png';
// @ts-ignore
if (typeof window !== 'undefined') {
    // @ts-ignore
    delete L.Icon.Default.prototype._getIconUrl;
    L.Icon.Default.mergeOptions({
        iconUrl,
        shadowUrl,
        iconRetinaUrl: iconUrl // simplifying
    });
}

interface SkyEventMapContentProps {
    centerLat: number;
    centerLon: number;
    zoom: number;
    hasLocation: boolean;
    userLat?: number;
    userLon?: number;
    event: SkyEvent;
    liveIssPath?: { lat: number; lng: number }[];
}

export default function SkyEventMapContent(props: SkyEventMapContentProps) {
    const mapContainerRef = useRef<HTMLDivElement>(null);
    const mapInstance = useRef<L.Map | null>(null);
    const layersRef = useRef<L.LayerGroup | null>(null);
    const tileLayerRef = useRef<L.TileLayer | null>(null);

    // 1. Initialize Map (Vanilla - Bypasses Context)
    useLayoutEffect(() => {
        if (!mapContainerRef.current || mapInstance.current) return;

        // Initialize "Stripped Down" Leaflet Map
        const map = L.map(mapContainerRef.current, {
            zoomControl: false,
            attributionControl: false,
            zoomAnimation: true,
            maxBounds: [[-90, -180], [90, 180]]
        });

        // Add Default Tiles (Esri Satellite by default for "Astro-Tactical")
        tileLayerRef.current = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
            attribution: 'Esri',
            maxZoom: 19
        }).addTo(map);

        // Add Country Names & Borders Overlay (CartoDB Labels Only)
        // EXCLUDE for Moon events as requested (Clean Dark View)
        if (props.event.type !== 'Moon') {
            map.createPane('labels');
            map.getPane('labels')!.style.zIndex = '600';
            map.getPane('labels')!.style.pointerEvents = 'none';
            L.tileLayer('https://{s}.basemaps.cartocdn.com/light_only_labels/{z}/{x}/{y}{r}.png', {
                attribution: '©OpenStreetMap, ©CartoDB',
                pane: 'labels'
            }).addTo(map);
        }

        // Layer Group for dynamic content
        layersRef.current = L.layerGroup().addTo(map);
        mapInstance.current = map;

        // Initial View
        map.setView([props.centerLat, props.centerLon], props.zoom);

        // Force Invalidate to ensure fill
        const timer = setTimeout(() => {
            map.invalidateSize();
        }, 500);

        return () => {
            clearTimeout(timer);
            map.remove();
            mapInstance.current = null;
        };
    }, []); // Run once on mount

    const lastEventIdRef = useRef<string | null>(null);

    // 2. Map View Control (Camera) - Only moves on new event or manual center change
    useEffect(() => {
        const map = mapInstance.current;
        if (!map) return;

        // Only flyTo if:
        // 1. It's a new event (ID changed)
        // 2. OR it's NOT an ISS event (ISS moves constantly, we don't want to auto-pan every second unless logic demands)
        // Actually, for ISS we want to center ONCE on open, then let user pan/track manually if they want.
        // The parent updates centerLat/Lon every second for ISS.

        if (lastEventIdRef.current !== props.event.id) {
            map.flyTo([props.centerLat, props.centerLon], props.zoom, { duration: 1.5 });
            lastEventIdRef.current = props.event.id;
        } else if (props.event.type !== 'ISS') {
            // For static events, if centerLat changes (e.g. user location update), we SHOULD flyTo?
            // If props.centerLat changes and it's not ISS, it might be a valid update.
            // But let's stick to "Only on Event Change" to be safe and stop "moving on its own".
            // If user wants to re-center, they can close/open or we add a button later.
            // Current logic: Only on mount/event switch.
        }

    }, [props.event.id, props.centerLat, props.centerLon, props.zoom]);

    // 3. Update Layers (Reactively - Drawing Only)
    useEffect(() => {
        const map = mapInstance.current;
        const group = layersRef.current;
        if (!map || !group) return;

        // Clean previous frame
        group.clearLayers();

        // Tile Layer Switcher
        // Always Esri World Imagery now (for Mission Control look)
        tileLayerRef.current?.setUrl('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}');
        tileLayerRef.current?.getContainer()?.classList.remove('earth-deep-night');

        // Determine Simulation Time (Accurate to Event)
        const simTime = props.event.peakISO ? new Date(props.event.peakISO) : new Date();

        // a. Day/Night Terminator (Tactical Shadow) - Synced to Event Time
        if (['ISS', 'Aurora', 'Moon', 'Eclipse'].includes(props.event.type)) {
            const terminator = getTerminatorPolygon(simTime);
            L.polygon(terminator, {
                color: 'transparent',
                fillColor: '#000000',
                fillOpacity: 0.6, // Slightly darker for clear day/night
                interactive: false
            }).addTo(group);
        }

        // b. User Location (Zenith Marker)
        // Default to Thane if location not set, as per user context implication
        const userLat = props.userLat ?? 19.2183;
        const userLon = props.userLon ?? 72.9781;
        const hasLoc = props.hasLocation || (props.userLat !== undefined);

        if (hasLoc) {
            L.circle([userLat, userLon], {
                radius: 5000,
                color: '#60a5fa',
                fillColor: '#3b82f6',
                fillOpacity: 0.8,
                weight: 2
            }).bindPopup('<div class="text-center font-mono">OP: YOUR LOCATION<br/>ZENITH</div>').addTo(group);
        }

        // c. Event Logic

        // --- AURORA (Tactical-Glow) ---
        if (props.event.type === 'Aurora') {
            const kpString = props.event.details?.match(/Kp-index: (\d+(\.\d+)?)/)?.[1];
            const kp = kpString ? parseFloat(kpString) : 5;

            // 1. Concentric Layers
            // Outer Fringe (Faint Neon)
            const outer = getAuroraOvalCoordinates(kp, 1.15);
            L.polygon(outer, {
                color: 'transparent',
                fillColor: '#00ff00',
                fillOpacity: 0.2, // Faint
                className: 'aurora-outer-blur' // Blur & Drop Shadow
            }).addTo(group);

            // Mid Band (Blur)
            const mid = getAuroraOvalCoordinates(kp, 1.05);
            L.polygon(mid, {
                color: 'transparent',
                fillColor: '#22c55e', // Green-500
                fillOpacity: 0.4,
                className: 'aurora-mid-blur'
            }).addTo(group);

            // Core (Deep Green)
            const core = getAuroraOvalCoordinates(kp, 0.95);
            L.polygon(core, {
                color: '#4ade80', // Green-400
                fillColor: '#16a34a', // Green-600
                fillOpacity: 0.8,
                weight: 2,
                className: 'aurora-pulse-path'
            }).bindPopup(`<strong>GEOMAGNETIC STORM</strong><br/>Kp-Index: ${kp}<br/>Status: ACTIVE`).addTo(group);

            // 2. Visibility Line (Red Neon)
            const visLat = getAuroraVisibilityLat(kp);
            L.polyline([[visLat, -180], [visLat, 0], [visLat, 180]], {
                color: '#ef4444',
                weight: 2,
                dashArray: '10, 5'
            }).bindPopup('<strong>Visibility Horizon (Red Line)</strong><br/>Potential Aurora View South of Here').addTo(group);

            // 3. Magnetic Pole
            L.circleMarker([MAGNETIC_NORTH.lat, MAGNETIC_NORTH.lon], {
                radius: 4, color: '#f59e0b', stroke: false, fillOpacity: 0.8
            }).bindPopup('Magnetic North Pole').addTo(group);

            // 4. Satellite Eye View (Pole Center)
            // map.flyTo([80.65, -72.68], 3, { duration: 1.5 }); // MOVED TO VIEW CONTROL OR IGNORED, let user pan
        }

        // --- ISS (Mission Control) ---
        if (props.event.type === 'ISS' && props.liveIssPath && props.liveIssPath.length > 0) {
            const iss = props.liveIssPath[0];
            const R = 6371; const h = 420;
            const theta = Math.acos(R / (R + h));
            const footprintRadiusMeters = R * theta * 1000;

            // 1. Atmospheric Glow Footprint
            L.circle([iss.lat, iss.lng], {
                radius: footprintRadiusMeters,
                color: 'transparent', // CSS handles glow stroke/fill via drop-shadow on class if supported, or fallback
                fillColor: '#06b6d4',
                fillOpacity: 0.1,
                className: 'iss-footprint-glow'
            }).addTo(group);

            // 2. Gradient Path (Next 90 mins)
            const segments = splitPathAtDateLine(props.liveIssPath);
            segments.forEach((seg: any) => {
                L.polyline(seg, {
                    color: '#06b6d4', // Fallback color
                    className: 'iss-path-gradient',
                    weight: 4,
                    opacity: 1
                }).addTo(group);
            });

            // 3. Station Icon (Tactical)
            const issIcon = L.icon({
                iconUrl: 'https://upload.wikimedia.org/wikipedia/commons/d/d0/International_Space_Station.svg',
                iconSize: [80, 50], // Larger
                iconAnchor: [40, 25],
                className: 'iss-icon-white'
            });

            L.marker([iss.lat, iss.lng], { icon: issIcon })
                .bindPopup(`<div class="font-mono"><strong>ISS TELEMETRY</strong><br/>ALT: ${h} KM<br/>VEL: 27,600 KM/H</div>`)
                .addTo(group);
        }

        // --- ECLIPSE (High Contrast) ---
        if (props.event.type === 'Eclipse' && props.event.mapData) {
            // Umbra (Approximated by main poly)
            L.polygon(props.event.mapData, {
                color: '#fbbf24', // Sun Gold Ring
                fillColor: '#000000', // Total Blackout
                fillOpacity: 0.9,
                weight: 2
            }).bindPopup(`<strong>TOTALITY ZONE</strong><br/>100% Obscuration`).addTo(group);
        }

        // --- METEOR (Radiant UI) ---
        if (props.event.type === 'Meteor') {
            const center = props.event.mapData || [58, 45];

            // 1. Radiant Pulse Center
            L.circleMarker(center, {
                radius: 5,
                color: '#eab308',
                fillColor: '#eab308',
                className: 'radiant-pulse'
            }).addTo(group);

            // 2. Vector Trails (Shooting Stars) - Dynamic Lines
            for (let i = 0; i < 8; i++) {
                const angle = i * 45;
                const len = 500000 + Math.random() * 500000; // 500-1000km tails
                const endPt = getDestinationPoint(center[0], center[1], len / 111.32, angle); // dist in km to degrees approx? getDestinationPoint takes km.
                L.polyline([center, endPt], {
                    color: '#eab308',
                    weight: 2,
                    opacity: 0.6 - (i * 0.05),
                    dashArray: '5, 10'
                }).addTo(group);
            }
        }

        // --- CONJUNCTION (Celestial High-Visibility) ---
        if (props.event.type === 'Conjunction') {
            // 1. Calculate Positions (Geo-Projected)
            const venus = calculatePlanetGeographic('Venus');
            const jupiter = calculatePlanetGeographic('Jupiter');

            if (venus && jupiter) {
                const vPos: [number, number] = [venus.lat, venus.lon];
                const jPos: [number, number] = [jupiter.lat, jupiter.lon];

                // 2. Glow Markers
                L.marker(vPos, {
                    icon: L.divIcon({ className: 'venus-glow', iconSize: [20, 20], iconAnchor: [10, 10] })
                }).bindPopup('<strong>Venus</strong><br/>Brightest Planet').addTo(group);

                L.marker(jPos, {
                    icon: L.divIcon({ className: 'jupiter-glow', iconSize: [24, 24], iconAnchor: [12, 12] })
                }).bindPopup('<strong>Jupiter</strong><br/>King of Planets').addTo(group);

                // 3. Angular Separation Line
                L.polyline([vPos, jPos], {
                    color: '#06b6d4', // Cyan Neon
                    weight: 2,
                    dashArray: '5, 10',
                    className: 'iss-path-gradient'
                }).bindPopup(props.event.details || 'Conjunction Pair').addTo(group);

                // Label (Midpoint)
                const midLat = (venus.lat + jupiter.lat) / 2;
                const midLon = (venus.lon + jupiter.lon) / 2;

                // Separation Text
                const sepText = props.event.separation || 'Close Alignment';
                L.marker([midLat, midLon], {
                    icon: L.divIcon({
                        className: '',
                        html: `<div style="background: rgba(15, 23, 42, 0.8); color: #06b6d4; padding: 4px 8px; border-radius: 6px; font-size: 11px; font-weight: bold; border: 1px solid rgba(255,255,255,0.2); transform: translate(-50%, -20px); white-space: nowrap; backdrop-filter: blur(4px);">${sepText} Separation</div>`
                    })
                }).addTo(group);

                // 4. Force Zoom & Center (Tactical View) -> MOVED TO VIEW CONTROL
                // map.flyTo([midLat, midLon], 4, { duration: 1.5 });

                // 5. Tactical FOV (Binocular View ~5 deg)
                L.circle([midLat, midLon], {
                    radius: 556000,
                    color: '#3b82f6',
                    fill: false,
                    dashArray: '10, 10',
                    weight: 1
                }).addTo(group);
            }
        }

        // --- MOON (Moon Vector) ---
        if (props.event.type === 'Moon') {
            const moonPos = SunCalc.getMoonPosition(simTime, userLat, userLon);
            const moonIllum = SunCalc.getMoonIllumination(simTime);

            if (moonPos) {
                const azimuthDeg = (moonPos.azimuth * 180 / Math.PI) + 180;
                const altitudeDeg = moonPos.altitude * 180 / Math.PI;
                const distKm = 8000; // Visual projection distance

                const endPt = getDestinationPoint(userLat, userLon, distKm, azimuthDeg);

                // 2. Trajectory (Path of Azimuth over +/- 4 hours)
                // Shows the user how the position will change throughout the event night
                const trajectoryPoints: [number, number][] = [];
                for (let i = -4; i <= 4; i++) {
                    const t = new Date(simTime.getTime() + i * 60 * 60 * 1000);
                    const mp = SunCalc.getMoonPosition(t, userLat, userLon);
                    const az = (mp.azimuth * 180 / Math.PI) + 180;
                    const pt = getDestinationPoint(userLat, userLon, distKm, az);
                    trajectoryPoints.push(pt);
                }

                L.polyline(trajectoryPoints, {
                    color: '#64748b', // Slate-500
                    weight: 1,
                    dashArray: '5, 8',
                    opacity: 0.5,
                    className: 'moon-trajectory'
                }).addTo(group);

                // 3. Current Direction Vector
                L.polyline([[userLat, userLon], endPt], {
                    color: '#e2e8f0', // Slate-200
                    weight: 2,
                    dashArray: '10, 10',
                    className: 'aurora-pulse-path'
                }).addTo(group);

                // 4. Moon Icon & Glow
                const isFull = moonIllum.fraction > 0.95;
                const moonColor = isFull ? '#ffffff' : '#f1f5f9';

                L.circleMarker(endPt, {
                    radius: 12, // Larger
                    color: moonColor,
                    fillColor: moonColor,
                    fillOpacity: 1,
                    className: 'moon-glow'
                }).addTo(group);

                // 5. Rich Info Label (Text on Map)
                const altText = altitudeDeg > 0 ? 'Above Horizon' : 'Below Horizon';
                const altColor = altitudeDeg > 0 ? '#4ade80' : '#f87171';
                const phaseText = isFull ? 'Full Moon' : `${(moonIllum.fraction * 100).toFixed(0)}% Illum`;

                // Determine rough cardinal direction
                const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
                const cardIndex = Math.round(azimuthDeg / 45) % 8;
                const cardinal = dirs[cardIndex];

                const labelHtml = `
                    <div style="
                        background: rgba(15, 23, 42, 0.9); 
                        border: 1px solid rgba(255,255,255,0.2); 
                        padding: 10px 14px; 
                        border-radius: 8px; 
                        color: white; 
                        width: 180px; 
                        transform: translate(-50%, 25px);
                        font-family: sans-serif;
                        box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.5);
                    ">
                        <div style="font-weight: bold; font-size: 14px; margin-bottom: 6px; color: #f8fafc; border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 4px;">
                            ${phaseText}
                        </div>
                        <div style="font-size: 11px; color: #cbd5e1; line-height: 1.5;">
                            <div style="display: flex; justify-content: space-between;">
                                <span>AZIMUTH:</span>
                                <span style="color: #38bdf8; font-weight: bold;">${azimuthDeg.toFixed(1)}° (${cardinal})</span>
                            </div>
                            <div style="display: flex; justify-content: space-between;">
                                <span>ALTITUDE:</span>
                                <span style="color: ${altColor}; font-weight: bold;">${altitudeDeg.toFixed(1)}°</span>
                            </div>
                            <div style="margin-top: 6px; font-style: italic; color: #94a3b8; text-align: right;">
                                ${altText}
                            </div>
                        </div>
                    </div>
                `;

                L.marker(endPt, {
                    icon: L.divIcon({
                        className: '', // No default styles
                        html: labelHtml,
                        iconSize: [200, 120],
                        iconAnchor: [100, 0]
                    }),
                    interactive: false
                }).addTo(group);

                // 6. Compass Context Ring (Around User)
                // Gives visual scale and direction
                L.circle([userLat, userLon], {
                    radius: 2000000, // 2000km ring
                    color: '#3b82f6',
                    weight: 1,
                    fill: false,
                    opacity: 0.2,
                    dashArray: '4, 8'
                }).addTo(group);

                // Compass Labels
                const compassDirs = [0, 90, 180, 270];
                const compassLabels = ['N', 'E', 'S', 'W'];
                compassDirs.forEach((d, i) => {
                    const p = getDestinationPoint(userLat, userLon, 2200, d);
                    L.marker(p, {
                        icon: L.divIcon({
                            className: '',
                            html: `<div style="color: #64748b; font-weight: bold; font-size: 12px; text-shadow: 0 0 5px black;">${compassLabels[i]}</div>`,
                            iconSize: [20, 20],
                            iconAnchor: [10, 10]
                        }),
                        interactive: false
                    }).addTo(group);
                });
            }
            // Switch to Night Mode Tiles
            tileLayerRef.current?.setUrl('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png');
            tileLayerRef.current?.getContainer()?.classList.add('earth-deep-night');
        }

        // --- SEASONS (Equinox Pulse) ---
        if (props.event.type === 'Season') {
            // Equinox Pulse Animation
            L.circle([userLat, userLon], {
                radius: 1000000,
                color: '#f59e0b', // Amber-500
                fillColor: '#f59e0b',
                fillOpacity: 0.1,
                className: 'radiant-pulse'
            }).addTo(group);

            L.circle([userLat, userLon], {
                radius: 500000,
                color: 'transparent',
                fillColor: '#fbbf24',
                fillOpacity: 0.2,
            }).addTo(group);

            // Text Label
            L.marker([userLat, userLon], {
                icon: L.divIcon({
                    className: '',
                    html: `<div style="text-align: center; color: #fbbf24; text-shadow: 0 0 10px black; font-weight: bold; font-family: 'Playfair Display'; font-size: 16px;">SEASONAL SHIFT<br/>${props.event.name}</div>`
                })
            }).addTo(group);

            // Switch to Night Mode Tiles
            tileLayerRef.current?.setUrl('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png');
        }

    }, [props.event.id, props.event.type, props.event.mapData, props.event.peakISO, props.liveIssPath, props.userLat, props.userLon, props.hasLocation]);

    // Handle Resize
    useEffect(() => {
        const handleResize = () => {
            mapInstance.current?.invalidateSize();
        };
        window.addEventListener('resize', handleResize);
        setTimeout(handleResize, 500);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    return (
        <div style={{ position: 'relative', height: '100%', width: '100%' }}>
            <div
                ref={mapContainerRef}
                className="leaflet-container"
                style={{
                    height: '100%',
                    width: '100%',
                    minHeight: '400px',
                    background: '#0b1221',
                    display: 'block',
                    position: 'relative',
                    zIndex: 0
                }}
            />
        </div>
    );
}

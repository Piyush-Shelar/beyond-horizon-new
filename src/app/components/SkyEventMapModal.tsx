import { useEffect, useState, lazy, Suspense } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { SkyEvent } from '../../utils/skyEventsService';
import ErrorBoundary from './ErrorBoundary';
import { format } from 'date-fns';

// Lazy load Map to prevent Leaflet "window is not defined" or other module-level crashes on initial load
const SkyEventMapContent = lazy(() => import('./SkyEventMapContent'));

interface SkyEventMapModalProps {
    event: SkyEvent | null;
    userLat?: number;
    userLon?: number;
    liveIssPath?: { lat: number; lng: number }[];
    onClose: () => void;
}

export default function SkyEventMapModal({ event, userLat, userLon, liveIssPath, onClose }: SkyEventMapModalProps) {
    const [mounted, setMounted] = useState(false);
    const [currentTime, setCurrentTime] = useState(new Date());
    const [regionName, setRegionName] = useState('CALCULATING...');

    useEffect(() => {
        setMounted(true);
        const t = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => {
            setMounted(false);
            clearInterval(t);
        };
    }, []);

    // Region Logic
    useEffect(() => {
        if (!event) return;

        if (event.type === 'ISS' && liveIssPath && liveIssPath.length > 0) {
            const lat = liveIssPath[0].lat;
            const lng = liveIssPath[0].lng;

            // Coarse Bounding Box Logic for Region Name
            let r = 'OVER OCEAN';
            if (lat > 8 && lat < 37 && lng > 68 && lng < 97) r = 'INDIA REGION';
            else if (lat > 24 && lat < 49 && lng > -125 && lng < -66) r = 'USA REGION';
            else if (lat > 35 && lat < 70 && lng > -10 && lng < 40) r = 'EUROPE';
            else if (lat > -35 && lat < 37 && lng > 10 && lng < 50) r = 'AFRICA';
            else if (lat > -55 && lat < 12 && lng > -85 && lng < -35) r = 'SOUTH AMERICA';
            else if (lat > 15 && lat < 55 && lng > 70 && lng < 145) r = 'ASIA';
            else if (lat < -10 && lng > 110 && lng < 180) r = 'OCEANIA';
            else if (lat > 50) r = 'NORTHERN HEMISPHERE';
            else if (lat < -50) r = 'SOUTHERN OCEANS';

            setRegionName(r);
        } else if (event.type === 'Eclipse') {
            setRegionName('TOTALITY: ICELAND / SPAIN');
        } else if (event.type === 'Aurora') {
            setRegionName('VIEWABLE FROM: SCANDINAVIA / CANADA / ALASKA');
        } else if (event.type === 'Conjunction') {
            setRegionName('WESTERN HORIZON');
        } else {
            setRegionName('GLOBAL EVENT');
        }
    }, [event, liveIssPath]);

    if (!event || !mounted) return null;

    // Determine Map Center
    let centerLat = userLat ?? 20;
    let centerLon = userLon ?? 0;

    // If visualizing ISS, center on it!
    if (event.type === 'ISS' && liveIssPath && liveIssPath.length > 0) {
        centerLat = liveIssPath[0].lat;
        centerLon = liveIssPath[0].lng;
    } else if (event.type === 'Eclipse') {
        // Center on Path of Totality (Iceland/Spain region) around 65N, 18W
        centerLat = 65.0;
        centerLon = -18.0;
    }

    const hasLocation = userLat !== undefined && userLon !== undefined;
    const timeZoneCode = currentTime.toLocaleTimeString('en-us', { timeZoneName: 'short' }).split(' ').pop();

    return createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <div className="bg-[#0b1221] w-full max-w-4xl h-[600px] rounded-2xl border border-white/20 shadow-2xl overflow-hidden flex flex-col relative z-[10000]">

                {/* Header */}
                <div className="p-4 border-b border-white/10 flex justify-between items-center bg-black/40">
                    <div>
                        <h3 className="text-xl font-bold font-['Playfair_Display'] text-white">{event.name}</h3>
                        <p className="text-xs text-blue-300 uppercase tracking-wider">Interactive Visibility Map</p>
                    </div>

                    {/* Active Region HUD */}
                    <div className={`hidden md:flex flex-col items-center justify-center bg-white/5 px-6 py-2 rounded-lg backdrop-blur-md border transition-all duration-500 ${event.type === 'Aurora' && hasLocation && (userLat || 0) >= (80.65 - (33 + (parseFloat(event.details?.match(/Kp-index: (\d+(\.\d+)?)/)?.[1] || '0') * 2.2) - 5)) ? 'border-green-500 shadow-[0_0_15px_rgba(34,197,94,0.4)] animate-pulse' : 'border-white/10'}`}>
                        <span className="text-[10px] text-emerald-400 tracking-[0.2em] font-mono mb-0.5">
                            {event.type === 'Aurora' ? `GEOMAGNETIC ACTIVITY (Kp ${event.details?.match(/Kp-index: (\d+(\.\d+)?)/)?.[1] || '?'})` : 'ACTIVE REGION MONITOR'}
                        </span>
                        <span className="text-sm font-mono font-bold text-white tracking-widest flex items-center gap-2">
                            <span className={`w-2 h-2 rounded-full ${(event.type === 'Aurora' && parseFloat(event.details?.match(/Kp-index: (\d+(\.\d+)?)/)?.[1] || '0') >= 5) ? 'bg-red-500' : 'bg-green-500'} animate-pulse`}></span>
                            {format(currentTime, 'HH:mm:ss')} {timeZoneCode} | {regionName}
                        </span>
                    </div>

                    <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                        <X className="text-white" />
                    </button>
                </div>

                {/* Map Area */}
                <div className="flex-1 relative bg-[#0b1221]">
                    <ErrorBoundary fallback={<div className="h-full w-full flex items-center justify-center text-white/50 p-4 text-center">Map Temporarily Unavailable (Telemetry Error)</div>}>
                        <Suspense fallback={<div className="h-full w-full flex items-center justify-center text-white/50">Loading Map...</div>}>
                            <SkyEventMapContent
                                centerLat={centerLat}
                                centerLon={centerLon}
                                zoom={event.type === 'ISS' ? 3 : (hasLocation ? 4 : 2)}
                                hasLocation={hasLocation}
                                userLat={userLat}
                                userLon={userLon}
                                event={event}
                                liveIssPath={liveIssPath}
                            />
                        </Suspense>
                    </ErrorBoundary>

                    {/* Data Overlay */}
                    <div className="absolute bottom-6 left-6 right-6 bg-black/80 backdrop-blur-md px-6 py-4 rounded-xl border border-white/10 flex justify-between items-center z-[1000]">
                        <div className="flex flex-col">
                            <span className="text-blue-400 text-xs font-bold tracking-wider mb-1">EVENT TIMING</span>
                            <span className="text-white text-sm font-medium">{event.date} &bull; {event.peakTime || 'All Day'}</span>
                        </div>
                        <div className="flex flex-col text-right">
                            <span className={`text-xs font-bold tracking-wider mb-1 ${event.visibility.includes('Good') || event.visibility.includes('Visible') ? 'text-green-400' : 'text-yellow-400'}`}>
                                VISIBILITY
                            </span>
                            <span className="text-white text-sm font-medium">{event.visibility}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>,
        document.body
    );
}

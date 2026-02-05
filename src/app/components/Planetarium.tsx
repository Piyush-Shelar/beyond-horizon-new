import { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'motion/react';

// Declare global types for VirtualSky
declare global {
    interface Window {
        jQuery: any;
        $: any;
        S: any; // VirtualSky global (Stuquery)
    }
}

export default function Planetarium() {
    const containerRef = useRef<HTMLDivElement>(null);
    const wrapperRef = useRef<HTMLElement>(null);
    // Only trigger when 10% of the component is visible to start loading early
    const isInView = useInView(wrapperRef, { margin: "200px", amount: 0.1 });

    const uniqueId = useRef("starmap-" + Math.random().toString(36).substr(2, 9)).current;

    const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
    const [permissionDenied, setPermissionDenied] = useState(false);
    const [status, setStatus] = useState<string>('Waiting to initialize...');
    const [error, setError] = useState<string | null>(null);
    const planetariumInstance = useRef<any>(null);

    // 1. Get User Location (Only once)
    useEffect(() => {
        if (!navigator.geolocation) {
            setPermissionDenied(true);
            setError('Geolocation not supported');
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (position) => {
                setLocation({
                    lat: position.coords.latitude,
                    lng: position.coords.longitude,
                });
            },
            (err) => {
                console.error('Error getting location:', err);
                setPermissionDenied(true);
                setError('Location access denied. Please enable location services.');
            },
            { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
        );
    }, []);

    // 2. Load Scripts and Initialize VirtualSky ONLY when in view
    useEffect(() => {
        // Initialization: Must have location and be in view
        if (!location || !isInView) {
            // Cleanup if previously running but now out of view
            if (planetariumInstance.current && !isInView) {
                // VirtualSky doesn't have a clean destroy, so we just clear the container
                if (containerRef.current) containerRef.current.innerHTML = '';
                planetariumInstance.current = null;
                setStatus('Paused (Scroll to view)');
            }
            return;
        }

        let mounted = true;

        const loadScripts = async () => {
            try {
                setStatus('Loading Astronomy Engine...');

                // Load Stuquery (Required Dependency)
                if (!window.S) {
                    await new Promise((resolve, reject) => {
                        const script = document.createElement('script');
                        script.src = 'https://slowe.github.io/VirtualSky/stuquery.min.js';
                        script.onload = resolve;
                        script.onerror = () => reject(new Error('Failed to load Stuquery script'));
                        document.head.appendChild(script);
                    });
                }

                // Load VirtualSky
                if (!window.S?.virtualsky) {
                    await new Promise((resolve, reject) => {
                        const script = document.createElement('script');
                        script.src = 'https://slowe.github.io/VirtualSky/virtualsky.min.js';
                        script.onload = resolve;
                        script.onerror = () => reject(new Error('Failed to load VirtualSky script'));
                        document.head.appendChild(script);
                    });
                }

                if (mounted) initializePlanetarium();
            } catch (err: any) {
                if (mounted) setError(err.message || 'Failed to load scripts');
            }
        };

        const initializePlanetarium = () => {
            if (!window.S || !window.S.virtualsky) {
                setError('VirtualSky engine was not properly initialized.');
                return;
            }

            // If already initialized, skip
            if (planetariumInstance.current) return;

            setStatus('Rendering Real-Time Sky...');

            // Cleanup previous content just in case
            if (containerRef.current) {
                containerRef.current.innerHTML = '';
            }

            try {
                // Initialize VirtualSky
                const planetarium = window.S.virtualsky({
                    id: uniqueId,
                    container: uniqueId,
                    projection: 'stereo',
                    latitude: location.lat,
                    longitude: location.lng,
                    clock: new Date(),
                    showposition: true,
                    showdate: true,
                    showtime: true,
                    constellations: true,
                    constellationlabels: true,
                    meteorshowers: true,
                    showplanets: true,
                    showplanetlabels: true,
                    showstarlabels: true,
                    gridlines_az: true,
                    live: true,
                    fov: 45,
                    cardinalpoints: true,
                    showgalaxy: true,
                    lang: 'en',
                });

                planetariumInstance.current = planetarium;
                setStatus('');

                // Resize logic
                const handleResize = () => planetarium.resize();
                window.addEventListener('resize', handleResize);

                setTimeout(() => planetarium.resize(), 100);

            } catch (err: any) {
                console.error("VirtualSky init error:", err);
                setError('Failed to initialize sky: ' + err.message);
            }
        };

        loadScripts();

        return () => {
            mounted = false;
        };
    }, [location, uniqueId, isInView]);

    return (
        <section ref={wrapperRef} className="relative min-h-[80vh] w-full flex flex-col items-center justify-center py-20 bg-[#000814]">
            <div className="text-center mb-10 px-4">
                <motion.h2
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    className="text-5xl text-white mb-4"
                    style={{ fontFamily: 'Playfair Display, serif' }}
                >
                    Live Sky Observatory
                </motion.h2>
                <p className="text-white/60 text-lg max-w-2xl mx-auto" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                    Real-time view of the cosmos from your exact location.
                </p>
            </div>

            <div className="relative w-full max-w-[1200px] aspect-[16/9] bg-black/40 rounded-3xl overflow-hidden border border-white/10 shadow-2xl backdrop-blur-sm">
                {/* Status / Error Overlay */}
                {(status || error || permissionDenied) && !error?.includes("VirtualSky init error") ? (
                    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/80 text-white p-8 text-center">
                        {permissionDenied ? (
                            <>
                                <p className="text-xl mb-4 text-red-400">Location Access Needed</p>
                                <p className="mb-6 opacity-80">We need your coordinates to show the sky above you.</p>
                                <button
                                    onClick={() => window.location.reload()}
                                    className="px-6 py-2 bg-white text-black rounded-full hover:bg-gray-200 transition-colors"
                                >
                                    Refresh & Allow Location
                                </button>
                            </>
                        ) : error ? (
                            <p className="text-red-400">Error: {error}</p>
                        ) : (
                            <p className="text-blue-300 animate-pulse">{status}</p>
                        )}
                    </div>
                ) : null}

                {location && (
                    // Important: valid ID matching the config
                    <div id={uniqueId} ref={containerRef} className="w-full h-full" />
                )}
            </div>

            <p className="mt-6 text-white/30 text-xs text-center">
                Powered by VirtualSky. Precise for {location?.lat.toFixed(2)}°, {location?.lng.toFixed(2)}°.
            </p>
        </section>
    );
}

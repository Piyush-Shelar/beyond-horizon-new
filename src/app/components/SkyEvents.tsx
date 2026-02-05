import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import {
    Star,
    Cloud,
    Droplets,
    Sun,

    Navigation,
    Eye,
    ArrowRight,
    MapPin,
    Search,
    ChevronLeft,
    ChevronRight,
} from 'lucide-react';
import { getISSPosition, getRealTimeISS, getIssPasses, IssPass } from '../../utils/issService';
import { fetchKpIndex, processSkyEvents, SkyEvent, generateUpcomingEvents } from '../../utils/skyEventsService';
import { getConjunctionStatus } from '../../utils/nasaService';
import * as SunCalc from 'suncalc';
import * as Astronomy from 'astronomy-engine';
import WeatherCard from './WeatherCard';
import SkyEventMapModal from './SkyEventMapModal';

// --- Local Context & Atmospheric Sync Hook ---
const useAtmosphericSync = (location: { lat: number; lon: number } | null) => {
    const [metrics, setMetrics] = useState({ cloudCover: 0, humidity: 0, aqi: 0, loading: true });

    useEffect(() => {
        if (!location) return;

        const fetchData = async () => {
            try {
                const [weatherRes, aqiRes] = await Promise.all([
                    fetch(`https://api.open-meteo.com/v1/forecast?latitude=${location.lat}&longitude=${location.lon}&current=cloud_cover,relative_humidity_2m`),
                    fetch(`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${location.lat}&longitude=${location.lon}&current=us_aqi`)
                ]);

                const weather = await weatherRes.json();
                const aqi = await aqiRes.json();

                setMetrics({
                    cloudCover: weather.current?.cloud_cover || 0,
                    humidity: weather.current?.relative_humidity_2m || 0,
                    aqi: aqi.current?.us_aqi || 0,
                    loading: false
                });
            } catch (err) {
                console.error("Atmospheric Sync Error:", err);
                setMetrics(prev => ({ ...prev, loading: false }));
            }
        };

        fetchData();
        const interval = setInterval(fetchData, 300000); // 5 minutes
        return () => clearInterval(interval);
    }, [location]);

    return metrics;
};

// --- Styled Components ---
const StyledAtmosphereCard = styled.div`
  width: 100%;
  min-height: 240px;
  height: 100%;
  border-radius: 32px;
  position: relative;
  display: flex;
  flex-direction: column;
  padding: 1.5rem;
  overflow: hidden;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  background: rgba(13, 17, 23, 0.7);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.05);
  box-shadow: 0 10px 40px -15px rgba(0, 0, 0, 0.6);
  
  &:hover {
      background: rgba(22, 27, 34, 0.85);
      border-color: rgba(255, 255, 255, 0.1);
      transform: translateY(-4px);
      box-shadow: 0 20px 40px -15px rgba(0, 0, 0, 0.8);
  }
`;

export default function SkyEvents() {
    const [location, setLocation] = useState<{ lat: number; lon: number; name: string } | null>(null);
    const [loadingLoc, setLoadingLoc] = useState(false);
    const [manualLoc, setManualLoc] = useState('');
    const [showInput, setShowInput] = useState(false);
    const [issPath, setIssPath] = useState<{ lat: number; lng: number }[]>([]);
    const [issData, setIssData] = useState<{ lat: number; lng: number } | null>(null);
    const [events, setEvents] = useState<SkyEvent[]>([]);
    const [selectedEvent, setSelectedEvent] = useState<SkyEvent | null>(null);

    const [upcomingPasses, setUpcomingPasses] = useState<IssPass[]>([]);

    // Horizontal Scroll Ref & Observer
    const scrollContainerRef = React.useRef<HTMLDivElement>(null);
    const sliderRef = React.useRef<HTMLInputElement>(null);

    useEffect(() => {
        // Observer for Active Card scaling
        const container = scrollContainerRef.current;
        if (!container) return;

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active-event');
                } else {
                    entry.target.classList.remove('active-event');
                }
            });
        }, { root: container, threshold: 0.6 });

        // Wait for render
        const timer = setTimeout(() => {
            const cards = container.querySelectorAll('.event-card');
            cards.forEach(card => observer.observe(card));
        }, 500);

        return () => {
            clearTimeout(timer);
            observer.disconnect();
        };
    }, [events, issPath]); // Re-attach when event lists update

    // Use Atmospheric Sync Hook
    const atmMetrics = useAtmosphericSync(location);

    // Live Clock for Smooth Timeline Updates (ticks every minute)
    // Synchronized to Asia/Kolkata as per requirements
    const [now, setNow] = useState(new Date());
    useEffect(() => {
        const timer = setInterval(() => {
            setNow(new Date());
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    // Auto-detect location
    const handleAutoDetect = () => {
        setLoadingLoc(true);
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                async (position) => {
                    const { latitude, longitude } = position.coords;
                    let locationName = 'Detected Location';

                    try {
                        const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
                        const data = await response.json();
                        locationName = data.address?.city ||
                            data.address?.town ||
                            data.address?.village ||
                            data.address?.suburb ||
                            data.address?.district ||
                            data.address?.county ||
                            data.address?.state ||
                            data.display_name?.split(',')[0] ||
                            'Detected Location';
                    } catch (error) {
                        console.error("Reverse geocoding failed", error);
                    }

                    setLocation({
                        lat: latitude,
                        lon: longitude,
                        name: locationName
                    });
                    setLoadingLoc(false);
                    setShowInput(false);
                },
                (error) => {
                    console.error("Error getting location: ", error);
                    setLoadingLoc(false);
                    alert("Could not detect location. Please try manually.");
                }
            );
        } else {
            setLoadingLoc(false);
            alert("Geolocation is not supported by this browser.");
        }
    };

    const handleManualSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoadingLoc(true);

        const coords = manualLoc.split(',').map(s => parseFloat(s.trim()));
        if (coords.length === 2 && !isNaN(coords[0]) && !isNaN(coords[1])) {
            let locationName = 'Custom Coordinates';
            try {
                const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${coords[0]}&lon=${coords[1]}`);
                const data = await response.json();
                locationName = data.address?.city || data.address?.town || data.address?.village || 'Custom Coordinates';
            } catch (e) { console.error(e); }

            setLocation({
                lat: coords[0],
                lon: coords[1],
                name: locationName
            });
            setLoadingLoc(false);
            setShowInput(false);
            return;
        }

        try {
            const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(manualLoc)}`);
            const data = await response.json();

            if (data && data.length > 0) {
                const result = data[0];
                setLocation({
                    lat: parseFloat(result.lat),
                    lon: parseFloat(result.lon),
                    name: result.name || result.display_name.split(',')[0]
                });
                setShowInput(false);
            } else {
                alert("Location not found. Please try a different query.");
            }
        } catch (error) {
            console.error("Geocoding failed", error);
            alert("Failed to search location.");
        } finally {
            setLoadingLoc(false);
        }
    };

    // Helper: Localized Countdown
    const getCountdown = (targetIso?: string) => {
        if (!targetIso) return null;
        const diff = new Date(targetIso).getTime() - now.getTime();
        if (diff <= 0) return "Started / Passed";

        const h = Math.floor(diff / 3600000);
        const m = Math.floor((diff % 3600000) / 60000);
        const s = Math.floor((diff % 60000) / 1000);
        return `Starts in ${h}h ${m}m ${s}s`;
    };

    // 0. Fetch ISS Passes on Location Change
    useEffect(() => {
        if (location) {
            getIssPasses(location.lat, location.lon)
                .then(setUpcomingPasses)
                .catch(err => console.error("Failed to fetch passes", err));
        }
    }, [location]);

    // 1. GLOBAL: Fetch ISS Path continuously
    useEffect(() => {
        const updateGlobalISS = async () => {
            try {
                // Get accurate NOW position
                const livePos = await getRealTimeISS();

                // Get future path (TLE)
                // We use TLE for the "line" because predicting 90 mins of points via API is heavy/unavailable
                const futurePath = await getISSPosition(0, 0, 5400);

                if (livePos) {
                    setIssData(livePos); // Update live stats
                    // Prepend live point to path for smooth connection
                    setIssPath([livePos, ...futurePath]);
                } else {
                    setIssPath(futurePath);
                }
            } catch (err) {
                console.error("Failed to update ISS path", err);
            }
        };

        updateGlobalISS();
        // Update live position faster (every 3s)
        const interval = setInterval(updateGlobalISS, 3000);
        return () => clearInterval(interval);
    }, []);

    // 2. GLOBAL & LOCAL: Update All Events (Aurora + Visibility Calculations)
    useEffect(() => {
        const refreshEvents = async () => {
            // 1. Fetch live APIs and base Event Generation parallel
            const [auroraData, conjData, generatedEvents] = await Promise.all([
                fetchKpIndex(),
                getConjunctionStatus(),
                generateUpcomingEvents()
            ]);

            // 2. Fetch Weather (Clouds) if location is set
            let cloudCover: number | undefined = undefined;
            if (location) {
                try {
                    const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${location.lat}&longitude=${location.lon}&current=cloud_cover`);
                    const data = await res.json();
                    if (data.current) {
                        cloudCover = data.current.cloud_cover; // 0-100
                    }
                } catch (e) {
                    console.warn("Weather fetch failed for SkyEvents", e);
                }
            }

            // 3. Add Aurora Forecast & Conjunction Logic
            const auroraEvent: SkyEvent = {
                id: 'aurora-forecast',
                type: 'Aurora',
                name: 'Aurora Forecast',
                date: 'Tonight',
                visibility: 'Partial',
                details: 'Real-time Kp-index monitoring active.',
                direction: 'North Horizon',
                peakTime: '23:00 - 02:00'
            };

            const conjunctionEvent: SkyEvent = {
                id: 'planetary-conjunction',
                type: 'Conjunction',
                name: 'Venus & Jupiter Conjunction',
                date: 'Tonight',
                visibility: conjData?.isConjunction ? 'Visible' : 'Monitoring',
                details: conjData?.details || 'Tracking relative alignment of Venus and Jupiter.',
                direction: 'West Horizon',
                peakTime: 'Post-Sunset'
            };

            const baseEvents = [...generatedEvents, auroraEvent, conjunctionEvent];

            // 4. Apply Visibility & Geometry Logic & Live JPL Data
            const updatedEvents = processSkyEvents(baseEvents, cloudCover, conjData, location || undefined);

            // 5. Merge Aurora Data
            const finalEvents = updatedEvents.map(ev => {
                if (ev.type === 'Aurora') {
                    const isStorm = auroraData.kp >= 4;
                    // Use calculated visibility from processSkyEvents (which handles location logic)
                    // Only override if clouds are heavy
                    let vis = ev.visibility;
                    if (cloudCover && cloudCover > 75) vis = 'Obscured (Cloudy)';

                    return {
                        ...ev,
                        name: isStorm ? `Geomagnetic Storm (${auroraData.scale})` : 'Aurora Forecast',
                        details: `Global Kp-index: ${auroraData.kp.toFixed(1)} (${auroraData.scale}). ${isStorm ? 'High geomagnetic activity.' : 'Quiet magnetosphere.'}`,
                        visibility: vis
                    } as SkyEvent;
                }
                return ev;
            });

            setEvents(finalEvents);
        };

        refreshEvents();

        // Refresh every minute to update Meteor positions (Earth rotation)
        const interval = setInterval(refreshEvents, 60000);
        return () => clearInterval(interval);

    }, [location]); // Re-run when location changes to update visibility badges







    return (
        <div className="relative z-30 w-full text-white py-20 px-8">
            <div className="max-w-[1600px] mx-auto">

                {/* 1. Header (Left Aligned) */}
                <div className="mb-10 text-left">
                    <h2 className="text-5xl mb-4 text-white" style={{ fontFamily: 'Playfair Display, serif' }}>Upcoming Celestial Events</h2>
                    <p className="text-white/60 text-lg w-full font-light whitespace-nowrap overflow-hidden text-ellipsis" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                        Track real-time celestial events, meteor showers, and ISS passes visible from your location.
                    </p>
                </div>


                {/* 3. Horizontal Cinematic Rail (Interstellar Momentum) */}
                <div className="relative group/rail">
                    {/* Parallax Background Layers (Scroll-Linked) - Nebula Only */}
                    <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-xl z-0"
                        style={{
                            maskImage: 'linear-gradient(to bottom, transparent, black 20%, black 80%, transparent), linear-gradient(to right, transparent, black 20%, black 80%, transparent)',
                            WebkitMaskImage: 'linear-gradient(to bottom, transparent, black 20%, black 80%, transparent), linear-gradient(to right, transparent, black 20%, black 80%, transparent)',
                            maskComposite: 'intersect',
                            WebkitMaskComposite: 'source-in'
                        }}
                    >
                        {/* Layer 2: Nebula Clouds (Fast) */}
                        <div id="nebula-layer-2" className="absolute top-1/2 left-0 w-[200%] h-[600px] -translate-y-1/2 bg-gradient-to-r from-cyan-500/10 via-purple-500/10 to-blue-500/10 blur-[100px] transition-transform duration-75 ease-out will-change-transform" />
                    </div>

                    {/* Navigation Arrows */}
                    <button
                        onClick={() => scrollContainerRef.current?.scrollBy({ left: -460, behavior: 'smooth' })}
                        className="absolute left-0 top-1/2 -translate-y-1/2 z-40 p-3 bg-black/40 hover:bg-black/80 backdrop-blur-md rounded-full border border-white/10 text-white/70 hover:text-cyan-400 transition-all -ml-6 opacity-0 group-hover/rail:opacity-100 shadow-[0_0_15px_rgba(0,0,0,0.5)]"
                    >
                        <ChevronLeft size={24} />
                    </button>
                    <button
                        onClick={() => scrollContainerRef.current?.scrollBy({ left: 460, behavior: 'smooth' })}
                        className="absolute right-0 top-1/2 -translate-y-1/2 z-40 p-3 bg-black/40 hover:bg-black/80 backdrop-blur-md rounded-full border border-white/10 text-white/70 hover:text-cyan-400 transition-all -mr-6 opacity-0 group-hover/rail:opacity-100 shadow-[0_0_15px_rgba(0,0,0,0.5)]"
                    >
                        <ChevronRight size={24} />
                    </button>

                    {/* Scroll Container */}
                    <div
                        ref={scrollContainerRef}
                        onScroll={(e) => {
                            // 1. Sync Parallax (Restored for Nebula)
                            const target = e.currentTarget;
                            const x = target.scrollLeft;
                            const nebula = document.getElementById('nebula-layer-2');
                            if (nebula) nebula.style.transform = `translateY(-50%) translateX(${-x * 0.2}px)`;

                            // 2. Sync Rocket Slider (New)
                            if (sliderRef.current) {
                                const maxScroll = target.scrollWidth - target.clientWidth;
                                if (maxScroll > 0) {
                                    const progress = (x / maxScroll) * 100;
                                    // Only update if not currently dragging (optimization? No, we need two-way bind essentially)
                                    // Actually, updating value while dragging is fine if it matches.
                                    // But if we drag, we update scroll, which updates onScroll, which updates slider... layout thrashing?
                                    // Usually it's fine.
                                    if (document.activeElement !== sliderRef.current) {
                                        sliderRef.current.value = progress.toString();
                                    }
                                }
                            }
                        }}
                        className="flex overflow-x-auto gap-8 pb-4 pt-8 px-8 snap-x snap-proximity hide-scrollbar overscroll-x-contain relative z-10"
                        style={{ perspective: '1000px', willChange: 'scroll-position', scrollbarWidth: 'none' }}
                    >
                        <style>{`
                            /* Hide Standard Scrollbar */
                            .hide-scrollbar::-webkit-scrollbar { display: none; }
                            
                            /* Card Physics (Interstellar Momentum) */
                            .event-card {
                                scroll-snap-align: center;
                                /* scroll-snap-stop: always; REMOVED for smooth scrolling */
                                min-width: 450px;
                                transition: all 0.6s cubic-bezier(0.2, 0.8, 0.2, 1);
                                transform-style: preserve-3d;
                                /* Warp State (Inactive) */
                                transform: scale(0.92) translateZ(-20px); 
                                opacity: 0.6;
                                filter: grayscale(0.7) blur(1px);
                                will-change: transform, filter;
                            }
                            
                            /* Active Warp State */
                            .event-card.active-event {
                                transform: scale(1) translateZ(0);
                                opacity: 1;
                                filter: grayscale(0) blur(0);
                                z-index: 20;
                                box-shadow: 0 0 40px rgba(6, 182, 212, 0.15); /* Star-Glow Pulse */
                                border-color: rgba(6, 182, 212, 0.4);
                            }

                            /* Mobile: Simplify */
                            @media (max-width: 1024px) {
                                .event-card {
                                    min-width: 85vw; /* Responsive on mobile */
                                    transform: none !important;
                                    filter: none !important;
                                    opacity: 1 !important;
                                }
                            }
                        `}</style>

                        {/* ISS CARD */}
                        <div className="min-w-[450px] snap-center event-card rounded-2xl">
                            <motion.div
                                className="bg-white/5 border border-white/10 rounded-2xl p-6 h-full flex flex-col justify-between backdrop-blur-md"
                            >
                                <div>
                                    <div className="flex justify-between items-start mb-4">
                                        <span className="text-xs font-bold px-3 py-1 rounded-full border bg-green-500/20 text-green-300 border-green-500/30">
                                            LIVE TRACKING
                                        </span>
                                        <span className="text-white/40 text-xs font-mono tracking-wider">ISS</span>
                                    </div>
                                    <h3 className="text-xl font-bold mb-2" style={{ fontFamily: 'Playfair Display, serif' }}>
                                        Live International Space Station Tracking
                                    </h3>
                                    <div className="grid grid-cols-2 gap-4 mb-6 mt-4">
                                        <div>
                                            <div className="text-white/30 text-[10px] mb-1 uppercase">Latitude</div>
                                            <div className="text-white/80 font-mono text-sm">{issData?.lat.toFixed(4) ?? '...'}°</div>
                                        </div>
                                        <div>
                                            <div className="text-white/30 text-[10px] mb-1 uppercase">Longitude</div>
                                            <div className="text-white/80 font-mono text-sm">{issData?.lng.toFixed(4) ?? '...'}°</div>
                                        </div>
                                        <div>
                                            <div className="text-white/30 text-[10px] mb-1 uppercase">Altitude</div>
                                            <div className="text-white/80 font-mono text-sm">~418 km</div>
                                        </div>
                                        <div>
                                            <div className="text-white/30 text-[10px] mb-1 uppercase">Velocity</div>
                                            <div className="text-white/80 font-mono text-sm">~27,600 km/h</div>
                                        </div>
                                    </div>
                                    {upcomingPasses.length > 0 && (
                                        <div className="mb-6 p-4 rounded-xl bg-gradient-to-r from-blue-900/40 to-purple-900/40 border border-blue-500/20">
                                            <div className="flex justify-between items-center mb-3">
                                                <div className="text-blue-300 text-xs font-bold uppercase tracking-wider flex items-center gap-2">
                                                    <Star size={12} /> Next Overhead Pass
                                                </div>
                                                <div className="text-white/50 text-xs">{upcomingPasses[0].date}</div>
                                            </div>
                                            <div className="grid grid-cols-3 gap-2 text-center">
                                                <div>
                                                    <div className="text-white/30 text-[10px] uppercase">RISES</div>
                                                    <div className="text-white font-mono font-bold">{upcomingPasses[0].startTime}</div>
                                                </div>
                                                <div>
                                                    <div className="text-white/30 text-[10px] uppercase">CULMINATION</div>
                                                    <div className="text-white font-mono font-bold text-lg text-blue-200">{upcomingPasses[0].peakTime}</div>
                                                </div>
                                                <div>
                                                    <div className="text-white/30 text-[10px] uppercase">SETS</div>
                                                    <div className="text-white font-mono font-bold">{upcomingPasses[0].endTime}</div>
                                                </div>
                                            </div>
                                            <div className="mt-2 text-center text-[10px] text-white/40 border-t border-white/5 pt-2">
                                                Duration: {upcomingPasses[0].duration} &bull; Max Elevation: {upcomingPasses[0].maxElevation}°
                                            </div>
                                        </div>
                                    )}
                                </div>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => {
                                            if (!issPath || issPath.length === 0) return;
                                            setSelectedEvent({
                                                id: 'iss-live',
                                                type: 'ISS',
                                                name: 'ISS Live Tracker',
                                                date: 'Now',
                                                visibility: 'Global',
                                                details: 'Real-time orbital tracking.',
                                                mapType: 'Polyline',
                                                mapData: issPath
                                            } as SkyEvent);
                                        }}
                                        className={`flex-1 py-3 rounded-xl transition-all text-sm font-medium flex items-center justify-center ${issPath.length > 0 ? 'bg-black/20 hover:bg-black/40 text-white/70 hover:text-white cursor-pointer' : 'bg-white/5 text-white/30 cursor-not-allowed'}`}
                                        disabled={issPath.length === 0}
                                    >
                                        <Eye size={16} className="mr-2" />
                                        {issPath.length > 0 ? 'View Live Tracking Map' : 'Loading Telemetry...'}
                                    </button>
                                </div>
                            </motion.div>
                        </div>

                        {/* OTHER CARDS */}
                        {events.map((event) => (
                            <div key={event.id} className="min-w-[450px] snap-center event-card rounded-2xl">
                                <motion.div className="bg-white/5 border border-white/10 rounded-2xl p-6 h-full flex flex-col justify-between backdrop-blur-md">
                                    <div>
                                        <div className="flex justify-between items-start mb-4">
                                            <span className={`text-xs font-bold px-3 py-1 rounded-full border ${event.visibility.includes('Good') || event.visibility.includes('Totality') || event.visibility.includes('Visible') ? 'bg-green-500/20 text-green-300 border-green-500/30' :
                                                event.visibility.includes('Partial') ? 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30' :
                                                    'bg-purple-500/20 text-purple-300 border-purple-500/30'
                                                }`}>
                                                {event.visibility.toUpperCase()}
                                            </span>
                                            <span className="text-white/40 text-xs font-mono tracking-wider">{event.type.toUpperCase()}</span>
                                        </div>

                                        <h3 className="text-xl font-bold mb-2" style={{ fontFamily: 'Playfair Display, serif' }}>{event.name}</h3>

                                        <div className="grid grid-cols-2 gap-4 mb-4 text-sm mt-4">
                                            <div>
                                                <div className="text-white/30 text-xs mb-1">DATE</div>
                                                <div className="text-white/80">{event.date}</div>
                                            </div>
                                            <div>
                                                <div className="text-white/30 text-xs mb-1">PEAK TIME</div>
                                                <div className="text-white/80 flex flex-col">
                                                    {event.peakISO ? (
                                                        <>
                                                            <span className="font-mono font-bold text-blue-200">
                                                                {getCountdown(event.peakISO) || 'Live Now'}
                                                            </span>
                                                            <span className="text-[10px] text-white/40">
                                                                {new Date(event.peakISO).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                            </span>
                                                        </>
                                                    ) : (
                                                        <span>{event.peakTime || 'Unknown'}</span>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="col-span-2">
                                                <div className="text-white/30 text-xs mb-1">DIRECTION</div>
                                                <div className="text-white/80">{event.direction || 'Check Sky Map'}</div>
                                            </div>
                                        </div>

                                        <p className="text-sm text-white/50 mb-6 border-t border-white/5 pt-4">
                                            {event.details}
                                        </p>
                                    </div>

                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => setSelectedEvent(event)}
                                            className="flex-1 py-3 bg-black/20 hover:bg-black/40 rounded-xl transition-all text-sm font-medium text-white/70 hover:text-white flex items-center justify-center"
                                        >
                                            <Eye size={16} className="mr-2" /> Check Visibility Map
                                        </button>
                                    </div>
                                </motion.div>
                            </div>
                        ))}
                    </div>

                    {/* ROCKET SLIDER CONTROL */}
                    <div className="relative w-full max-w-2xl mx-auto mt-6 px-8 z-30 group/rocket">
                        <input
                            ref={sliderRef}
                            type="range"
                            min="0"
                            max="100"
                            defaultValue="0"
                            className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer hover:bg-white/20 transition-all rocket-range"
                            onInput={(e) => {
                                const val = parseFloat(e.currentTarget.value);
                                if (scrollContainerRef.current) {
                                    const maxScroll = scrollContainerRef.current.scrollWidth - scrollContainerRef.current.clientWidth;
                                    scrollContainerRef.current.scrollLeft = (val / 100) * maxScroll;
                                }
                            }}
                        />
                        <style>{`
                            /* Rocket Thumb Style */
                            .rocket-range {
                                -webkit-appearance: none; /* Required for custom styling */
                                background: linear-gradient(to right, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.1) 100%);
                            }
                            .rocket-range::-webkit-slider-thumb {
                                -webkit-appearance: none;
                                appearance: none;
                                width: 40px;
                                height: 40px;
                                background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='white' stroke='white' stroke-width='0'%3E%3Cpath d='M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z'/%3E%3Cpath d='m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z'/%3E%3Cpath d='M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0'/%3E%3Cpath d='M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5'/%3E%3C/svg%3E");
                                background-size: contain;
                                background-repeat: no-repeat;
                                background-position: center;
                                background-color: transparent;
                                transform: rotate(45deg); /* Point forward */
                                border: none;
                                box-shadow: none;
                                cursor: grab; /* Grab hand */
                                transition: transform 0.2s, filter 0.2s;
                                margin-top: -18px; /* Center on track */
                                filter: drop-shadow(0 0 5px cyan); /* Cyan Engine Glow */
                            }
                            .rocket-range::-webkit-slider-thumb:hover {
                                filter: drop-shadow(0 0 10px cyan);
                                transform: rotate(45deg) scale(1.1);
                            }
                            .rocket-range::-webkit-slider-thumb:active {
                                cursor: grabbing;
                                transform: rotate(45deg) scale(0.95);
                                filter: drop-shadow(0 0 15px cyan);
                            }
                            
                            /* Firefox Support */
                            .rocket-range::-moz-range-thumb {
                                width: 40px;
                                height: 40px;
                                border: none;
                                background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='white' stroke='white' stroke-width='0'%3E%3Cpath d='M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z'/%3E%3Cpath d='m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z'/%3E%3Cpath d='M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0'/%3E%3Cpath d='M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5'/%3E%3C/svg%3E");
                                background-size: contain;
                                background-repeat: no-repeat;
                                background-color: transparent;
                                transform: rotate(45deg);
                                cursor: grab;
                                filter: drop-shadow(0 0 5px cyan);
                            }
                        `}</style>
                    </div>
                </div>

                {/* Bottom Controls (Location + Weather) */}
                <div className="mt-16 w-full border-t border-white/10 pt-10">

                    {/* Header Row: Title + Location Control */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-end mb-8">
                        <div className="text-left lg:col-span-2">
                            <h3 className="text-5xl text-white mb-4" style={{ fontFamily: 'Playfair Display, serif' }}>
                                Sky Clarity & Local Atmosphere
                            </h3>
                            <p className="text-white/60 text-lg w-full font-light whitespace-nowrap overflow-hidden text-ellipsis" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                                Real-time metrics for atmospheric transparency and local seeing conditions.
                            </p>
                        </div>

                        {/* Location Control - Aligned Right (Image 2 style) */}
                        <div className="lg:col-span-1 flex justify-center lg:justify-end relative z-50 pr-0 lg:pr-16">
                            <div className="flex flex-col items-end gap-2 w-full md:w-auto">
                                <div className="flex flex-col md:flex-row items-center bg-[#0d1117] border border-white/10 rounded-3xl md:rounded-full px-4 py-2 md:px-6 md:py-3 hover:bg-[#161b22] transition-all backdrop-blur-xl shadow-lg" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                                    <MapPin className="text-blue-500 mb-2 md:mb-0 md:mr-4" size={20} />
                                    <span className="text-xs md:text-sm font-semibold mb-2 md:mb-0 md:mr-6 text-white/90 min-w-[140px] text-center md:text-right">
                                        {location ? location.name : 'Location not set'}
                                    </span>
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={handleAutoDetect}
                                            className="w-9 h-9 bg-blue-600 hover:bg-blue-500 rounded-full transition-all flex items-center justify-center shadow-md shadow-blue-500/20 active:scale-95"
                                            disabled={loadingLoc}
                                            title="Auto-detect"
                                        >
                                            {loadingLoc ? (
                                                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                            ) : (
                                                <Navigation size={16} className="text-white" />
                                            )}
                                        </button>
                                        <button
                                            onClick={() => setShowInput(!showInput)}
                                            className="w-9 h-9 border border-white/10 hover:bg-white/5 rounded-full transition-all flex items-center justify-center active:scale-95"
                                            title="Search"
                                        >
                                            <Search size={16} className="text-white/60" />
                                        </button>
                                    </div>
                                </div>

                                {showInput && (
                                    <form onSubmit={handleManualSubmit} className="absolute mt-16 right-0 bg-black/95 border border-white/20 p-3 rounded-2xl flex gap-2 shadow-2xl z-[100] backdrop-blur-md" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                                        <input
                                            type="text"
                                            placeholder="City or coordinates..."
                                            className="bg-transparent border-none outline-none text-xs px-2 text-white placeholder-white/40 w-48"
                                            value={manualLoc}
                                            onChange={(e) => setManualLoc(e.target.value)}
                                            autoFocus
                                        />
                                        <button type="submit" className="bg-blue-600 text-white p-1.5 rounded-xl hover:bg-blue-500 transition-colors">
                                            <ArrowRight size={14} />
                                        </button>
                                    </form>
                                )}

                                <span className="text-[10px] text-white/30 uppercase tracking-[0.2em] font-medium mr-2">Location Required</span>
                            </div>
                        </div>
                    </div>

                    {/* Content Grid: Weather + Sky Analytics */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 w-full">

                        {/* 1. Sky Analytics Sub-Cards (Left) */}
                        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-3 gap-2">
                            {(() => {
                                // --- Real-time Calculations (High Precision via Astronomy-Engine) ---
                                const date = now;

                                // Default / Fallback
                                let moonAlt = '0.0';
                                let moonPercent = '0.0';
                                let daysToPhase = '0.0';
                                let nextPhaseName = 'Full Moon';

                                const sunTimes = location ? SunCalc.getTimes(date, location.lat, location.lon) : null;

                                if (location) {
                                    const observer = new Astronomy.Observer(location.lat, location.lon, 0);
                                    const astroTime = Astronomy.MakeTime(date);

                                    // 1. Precise Moon Position (Topocentric)
                                    const equator = Astronomy.Equator(Astronomy.Body.Moon, astroTime, observer, true, true);
                                    const horizon = Astronomy.Horizon(astroTime, observer, equator.ra, equator.dec, 'normal');
                                    moonAlt = horizon.altitude.toFixed(1);

                                    // 2. Precise Illumination
                                    const illum = Astronomy.Illumination(Astronomy.Body.Moon, astroTime);
                                    moonPercent = (illum.phase_fraction * 100).toFixed(1);

                                    // 3. Next Phase Logic
                                    const nextFull = Astronomy.SearchMoonPhase(180, date, 30); // 180 = Full
                                    const nextNew = Astronomy.SearchMoonPhase(0, date, 30);    // 0 = New

                                    if (nextFull && nextNew) {
                                        // Which one is sooner?
                                        if (nextFull.date < nextNew.date) {
                                            nextPhaseName = 'Full Moon';
                                            daysToPhase = ((nextFull.date.getTime() - date.getTime()) / (1000 * 60 * 60 * 24)).toFixed(1);
                                        } else {
                                            nextPhaseName = 'New Moon';
                                            daysToPhase = ((nextNew.date.getTime() - date.getTime()) / (1000 * 60 * 60 * 24)).toFixed(1);
                                        }
                                    }
                                }

                                // Seeing Score & Physics
                                const aqiPenalty = (atmMetrics.aqi / 500) * 20;
                                const rawScore = 100 - (atmMetrics.cloudCover * 0.5 + atmMetrics.humidity * 0.3 + aqiPenalty);
                                const score = location ? Math.max(0, Math.round(rawScore)) : 0;

                                const scoreLabel = score >= 80 ? 'Excellent' : score >= 60 ? 'Good' : score >= 40 ? 'Fair' : 'Poor';
                                const rotation = (score / 100) * 180 - 90;


                                // Bortle Logic (Heuristic based on AQI as proxy for urban density)
                                const bortle = atmMetrics.aqi > 150 ? 'Bortle 9 (City)' :
                                    atmMetrics.aqi > 100 ? 'Bortle 7-8 (Urban)' :
                                        atmMetrics.aqi > 50 ? 'Bortle 5-6 (Suburban)' :
                                            'Bortle 3-4 (Rural)';

                                // True Dark Timeline Logic
                                let timelineProgress = 0;
                                let darkStatus = 'Daylight';
                                let footerMsg = 'Wait for astronomical twilight.';
                                let startTimeStr = '--:--';
                                let endTimeStr = '--:--';

                                if (sunTimes?.nauticalDusk && sunTimes?.night) {
                                    const nowT = date.getTime();
                                    const startT = sunTimes.nauticalDusk.getTime();
                                    const endT = sunTimes.night.getTime();
                                    const windowDuration = endT - startT;

                                    startTimeStr = sunTimes.nauticalDusk.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                                    endTimeStr = sunTimes.night.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

                                    if (nowT < startT) {
                                        darkStatus = 'SKY TOO BRIGHT';
                                        footerMsg = 'Wait for astronomical twilight.';
                                        timelineProgress = 0;
                                    } else if (nowT > endT) {
                                        darkStatus = 'Optimal Seeing';
                                        footerMsg = 'Optimal Viewing Window Open';
                                        timelineProgress = 100;
                                    } else {
                                        darkStatus = 'TRANSITIONING';
                                        footerMsg = 'Sky is transitioning to dark...';
                                        timelineProgress = ((nowT - startT) / windowDuration) * 100;
                                    }
                                }

                                return (
                                    <>
                                        <style>{`
                                        @keyframes twinkle { 0% { opacity: 1; transform: scale(1.1); } 33% { opacity: 0.8; transform: scale(0.9); } 66% { opacity: 0.5; transform: scale(1.2); } 100% { opacity: 1; transform: scale(1); } }
                                        @keyframes pulse-slow { 0% { opacity: 1; transform: scale(1); } 50% { opacity: 0.9; transform: scale(1.05); } 100% { opacity: 1; transform: scale(1); } }
                                    `}</style>

                                        {/* 1. Lunar Observer Card */}
                                        <StyledAtmosphereCard className="group">
                                            <style>{`
                                            .solar-system-container {
                                                perspective: 1500px;
                                                width: 140px;
                                                height: 140px;
                                                margin: 0 auto; /* Adjusted from 50px for card fit */
                                                transform: scale(0.8); /* Slight Scale down to fit card */
                                            }
                                            
                                            .solar-system {
                                                position: relative;
                                                width: 100%;
                                                height: 100%;
                                                transform-style: preserve-3d;
                                                transition: all 0.5s ease-out;
                                                animation: rotate-center 12s linear infinite; /* Slowed down slightly for ambient feel */
                                            }
                                            
                                            .sun {
                                                position: absolute;
                                                top: 50%;
                                                left: 50%;
                                                width: 50px;
                                                height: 50px;
                                                background: radial-gradient(circle at 30% 30%, #fff, #ffd700, #ffa500);
                                                border-radius: 50%;
                                                transform: translate(-50%, -50%) translateZ(0);
                                                box-shadow: 0 0 20px #ffd700;
                                                transition: all 0.5s ease-out;
                                            }
                                            
                                            .earth-orbit {
                                                position: absolute;
                                                top: 50%;
                                                left: 50%;
                                                width: 150px;
                                                height: 150px;
                                                border: 1px dashed rgba(255, 255, 255, 0.1);
                                                border-radius: 50%;
                                                transform: translate(-50%, -50%) translateZ(-50px);
                                                transform-style: preserve-3d;
                                                transition: all 0.5s ease-out;
                                            }
                                            
                                            .earth {
                                                position: absolute;
                                                top: -10px;
                                                left: 50%;
                                                width: 20px;
                                                height: 20px;
                                                background: radial-gradient(circle at 30% 30%, #4b9cd3, #1b4f72);
                                                border-radius: 50%;
                                                transform: translateX(-50%) translateZ(0);
                                                transform-style: preserve-3d;
                                                transition: all 0.5s ease-out;
                                            }
                                            
                                            .moon-orbit {
                                                position: absolute;
                                                top: 50%;
                                                left: 50%;
                                                width: 40px;
                                                height: 40px;
                                                border: 1px dashed rgba(255, 255, 255, 0.15);
                                                border-radius: 50%;
                                                transform: translate(-50%, -50%) translateZ(-10px);
                                                animation: rotate-orbit 2s linear infinite;
                                                transform-style: preserve-3d;
                                                transition: all 0.5s ease-out;
                                            }
                                            
                                            .moon {
                                                position: absolute;
                                                top: -3px;
                                                left: 50%;
                                                width: 6px;
                                                height: 6px;
                                                background: radial-gradient(circle at 30% 30%, #fff, #ccc);
                                                border: 1px solid #000;
                                                border-radius: 50%;
                                                transform: translateX(-50%) translateZ(0);
                                                transition: all 0.5s ease-out;
                                            }
                                            
                                            /* Hover Effects */
                                            .solar-system-container:hover .solar-system {
                                                animation-play-state: paused;
                                                transform: rotateX(45deg) rotateY(-45deg);
                                            }
                                            
                                            .solar-system-container:hover .sun {
                                                transform: translate(-50%, -50%) translateZ(100px);
                                                box-shadow: 0 0 40px #ffd700;
                                            }
                                            
                                            .solar-system-container:hover .earth-orbit {
                                                transform: translate(-50%, -50%) translateZ(-100px) rotateX(75deg);
                                                border-color: rgba(0, 0, 54, 0.6);
                                            }
                                            
                                            .solar-system-container:hover .earth {
                                                transform: translateX(-50%) translateZ(20px);
                                                box-shadow: 0 0 15px rgba(75, 156, 211, 0.8);
                                            }
                                            
                                            .solar-system-container:hover .moon-orbit {
                                                transform: translate(-50%, -50%) translateZ(-120px) rotateX(75deg);
                                                border-color: rgba(0, 0, 54, 0.6);
                                            }
                                            
                                            .solar-system-container:hover .moon {
                                                transform: translateX(-50%) translateZ(10px);
                                                box-shadow: 0 0 8px rgba(255, 255, 255, 0.8);
                                            }
                                            
                                            /* Active state for even more depth */
                                            .solar-system-container:active .solar-system {
                                                transform: rotateX(55deg) rotateY(-55deg);
                                            }
                                            
                                            .solar-system-container:active .sun {
                                                transform: translate(-50%, -50%) translateZ(150px);
                                                box-shadow: 0 0 50px #ffd700;
                                            }
                                            
                                            .solar-system-container:active .earth-orbit {
                                                transform: translate(-50%, -50%) translateZ(-150px) rotateX(85deg);
                                            }
                                            
                                            .solar-system-container:active .moon-orbit {
                                                transform: translate(-50%, -50%) translateZ(-180px) rotateX(85deg);
                                            }
                                            
                                            @keyframes rotate-orbit {
                                                from { transform: translate(-50%, -50%) rotate(0deg); }
                                                to { transform: translate(-50%, -50%) rotate(360deg); }
                                            }
                                            
                                            @keyframes rotate-center {
                                                from { transform: rotate(0deg); }
                                                to { transform: rotate(360deg); }
                                            }
                                        `}</style>

                                            {/* Educational Tooltip */}
                                            <div className="absolute inset-0 bg-slate-900/90 flex items-center justify-center p-6 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-50 pointer-events-none text-center">
                                                <p className="text-white/80 text-xs leading-relaxed">
                                                    <span className="font-bold text-white block mb-1">Moon Guide</span>
                                                    Tracks the Moon's phase and position. 'Altitude' tells you how high it is, higher usually means a clearer view above obstacles.
                                                </p>
                                            </div>

                                            {/* Header Stats */}
                                            <div className="flex justify-between items-start z-10 w-full mb-6">
                                                <div>
                                                    <div className="text-[11px] uppercase tracking-[0.2em] text-white/40 font-black mb-2">Lunar Observer</div>
                                                    <div className="text-4xl font-bold text-white flex items-baseline gap-1">
                                                        {moonPercent}<span className="text-lg font-light text-white/30">%</span>
                                                    </div>
                                                    <div className="text-[10px] text-green-400/80 font-bold tracking-widest mt-2 uppercase">Alt: {moonAlt}°</div>
                                                </div>
                                            </div>

                                            {/* Center Visual: Solar System 3D Loader */}
                                            <div className="flex-1 flex items-center justify-center py-4 z-0">
                                                <div className="solar-system-container">
                                                    <div className="solar-system">
                                                        <div className="sun" />
                                                        <div className="earth-orbit">
                                                            <div className="earth">
                                                                <div className="moon-orbit">
                                                                    <div className="moon" />
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="mt-auto z-10">
                                                <div className="flex justify-between items-end border-t border-white/5 pt-5">
                                                    <div className="text-xs text-white/60">
                                                        <span className="block text-white/30 text-[9px] uppercase tracking-wider mb-1">Next Phase</span>
                                                        <span className="font-medium">{nextPhaseName}</span>
                                                    </div>
                                                    <div className="text-right">
                                                        <span className="text-xl font-bold text-white">{daysToPhase}d</span>
                                                    </div>
                                                </div>
                                            </div>
                                            {/* Background Glow */}
                                            <div className="absolute top-0 right-0 w-32 h-32 bg-yellow-100/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>
                                        </StyledAtmosphereCard>

                                        {/* 2. Atmospheric Sensor Card (Gauge) */}
                                        <StyledAtmosphereCard className="group">
                                            {/* Educational Tooltip */}
                                            <div className="absolute inset-0 bg-slate-900/90 flex items-center justify-center p-6 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-50 pointer-events-none text-center">
                                                <p className="text-white/80 text-xs leading-relaxed">
                                                    <span className="font-bold text-white block mb-1">Seeing Quality</span>
                                                    Rates how stable the air is for stargazing. A high score means stars are sharp and steady; a low score means they might look blurry or twinkle heavily.
                                                </p>
                                            </div>

                                            <div className="flex justify-between items-start mb-6">
                                                <div className="text-[11px] uppercase tracking-[0.2em] text-white/40 font-black">Atmospheric Sensor</div>
                                                <div className="text-[9px] bg-white/5 border border-white/10 px-2 py-1 rounded-full text-white/60 font-bold">{bortle}</div>
                                            </div>

                                            {/* Semi-Circle Gauge Container - Centered Vertically */}
                                            <div className="flex-1 flex flex-col justify-center items-center min-h-[100px]">
                                                <div className="relative w-full max-w-[160px] aspect-[2/1] flex justify-center items-end">
                                                    <svg viewBox="0 0 100 55" className="w-full h-full overflow-visible">
                                                        <defs>
                                                            <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                                                <stop offset="0%" stopColor="#6366f1" />   {/* Indigo-500 (Poor) */}
                                                                <stop offset="40%" stopColor="#6366f1" />
                                                                <stop offset="60%" stopColor="#0ea5e9" />   {/* Sky-500 (Fair/Good) */}
                                                                <stop offset="85%" stopColor="#22d3ee" />   {/* Cyan-400 (Excellent) */}
                                                                <stop offset="100%" stopColor="#22d3ee" />
                                                            </linearGradient>
                                                        </defs>
                                                        {/* Background Track */}
                                                        <path d="M 10 50 A 40 40 0 0 1 90 50" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="6" strokeLinecap="round" />
                                                        {/* Colored Track */}
                                                        <path d="M 10 50 A 40 40 0 0 1 90 50" fill="none" stroke="url(#gaugeGradient)" strokeWidth="6" strokeLinecap="round" strokeDasharray="126" strokeDashoffset="0" opacity="0.9" />

                                                        {/* Needle Group (Translate Pivot to 50,50) */}
                                                        <g transform="translate(50, 50)">
                                                            {/* Rotating Needle */}
                                                            <g style={{
                                                                transform: `rotate(${rotation}deg)`,
                                                                transition: 'transform 1.5s cubic-bezier(0.34, 1.56, 0.64, 1)',
                                                                willChange: 'transform'
                                                            }}>
                                                                <polygon points="-1,5 0,-40 1,5" fill="white" />
                                                            </g>
                                                            {/* Pin (Static at pivot) */}
                                                            <circle cx="0" cy="0" r="3" fill="white" stroke="#1e293b" strokeWidth="1" />
                                                        </g>
                                                    </svg>
                                                </div>

                                                {/* Status Badge - Positioned Below */}
                                                <div className="text-center mt-[-10px] z-10">
                                                    <div className="text-4xl font-bold leading-none text-white mb-2">{score}</div>
                                                    <div className="text-[10px] uppercase font-black tracking-[0.2em] text-blue-400">{scoreLabel}</div>
                                                </div>
                                            </div>

                                            {/* Interference Factors */}
                                            <div className="mt-auto grid grid-cols-3 gap-4 border-t border-white/5 pt-5">
                                                <div className="text-center">
                                                    <Cloud size={14} className="mx-auto text-white/20 mb-2" />
                                                    <div className="text-[10px] font-bold text-white/70">{atmMetrics.cloudCover}%</div>
                                                </div>
                                                {/* Humidity (Causes refraction/haze) */}
                                                <div className="text-center border-l border-white/5">
                                                    <Droplets size={14} className="mx-auto text-white/20 mb-2" />
                                                    <div className="text-[10px] font-bold text-white/70">{atmMetrics.humidity}%</div>
                                                </div>
                                                {/* AQI (Particulate scattering) */}
                                                <div className="text-center border-l border-white/5">
                                                    <div className="text-[9px] font-black text-white/20 mb-2 tracking-tighter uppercase">AQI</div>
                                                    <div className="text-[10px] font-bold text-white/70">{atmMetrics.aqi}</div>
                                                </div>
                                            </div>
                                        </StyledAtmosphereCard>

                                        {/* 3. True Dark Window Card */}
                                        <StyledAtmosphereCard className="group">
                                            {/* Educational Tooltip */}
                                            <div className="absolute inset-0 bg-slate-900/90 flex items-center justify-center p-6 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-50 pointer-events-none text-center">
                                                <p className="text-white/80 text-xs leading-relaxed">
                                                    <span className="font-bold text-white block mb-1">True Dark Window</span>
                                                    Indicates when the sky is truly dark. The best time to see fainter stars is during the 'Optimal Darkness' window, when no sunlight interferes.
                                                </p>
                                            </div>

                                            <div className="flex justify-between items-start mb-8">
                                                <div className="text-[11px] uppercase tracking-[0.2em] text-white/40 font-black mr-2">Observation Window</div>

                                                <div className="flex items-center gap-2 flex-shrink-0">
                                                    {/* Status Pill */}
                                                    <div className={`text-[9px] font-black tracking-widest px-2 py-1 rounded-full border shadow-lg backdrop-blur-xl ${darkStatus === 'Optimal Seeing' ? 'bg-green-500/10 text-green-400 border-green-500/20' :
                                                        darkStatus === 'Daylight' || darkStatus === 'SKY TOO BRIGHT' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
                                                            'bg-yellow-500/10 text-yellow-400 border-yellow-500/20'
                                                        }`}>
                                                        {darkStatus === 'SKY TOO BRIGHT' ? 'DAYLIGHT' : darkStatus.toUpperCase()}
                                                    </div>
                                                    <Sun size={16} className={darkStatus === 'Optimal Seeing' ? 'text-yellow-400/80' : 'text-white/20'} />
                                                </div>
                                            </div>

                                            {/* Custom Timeline Visual */}
                                            <div className="flex-1 flex flex-col justify-center py-2">
                                                <div className="relative h-1.5 bg-white/5 rounded-full w-full mt-6 overflow-hidden">
                                                    {/* Progress Bar */}
                                                    <div
                                                        className="absolute inset-y-0 left-0 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-600 rounded-full transition-all duration-1000"
                                                        style={{ width: `${timelineProgress}%` }}
                                                    >
                                                        {/* Current Indicator Glow */}
                                                        <div className="absolute right-0 top-0 bottom-0 w-[2px] bg-white shadow-[0_0_15px_rgba(255,255,255,1)]"></div>
                                                    </div>
                                                </div>
                                                <div className="mt-4 flex justify-between items-start">
                                                    <div className="text-[9px] text-white/20 font-black tracking-widest uppercase mb-1">NOW</div>
                                                </div>
                                                <div className="flex justify-between text-[10px] text-white/40 mt-2 font-bold tracking-[0.1em]">
                                                    <div className="flex flex-col">
                                                        <span className="text-white/60 mb-0.5">{startTimeStr}</span>
                                                        <span className="text-[8px] uppercase tracking-tighter opacity-50">Nautical</span>
                                                    </div>
                                                    <div className="flex flex-col text-right">
                                                        <span className="text-white/60 mb-0.5">{endTimeStr}</span>
                                                        <span className="text-[8px] uppercase tracking-tighter opacity-50">Dark</span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="mt-auto border-t border-white/5 pt-5">
                                                <div className="text-[11px] text-white/60 text-center font-bold tracking-wide italic">
                                                    "{footerMsg}"
                                                </div>
                                            </div>
                                        </StyledAtmosphereCard>
                                    </>
                                );
                            })()}
                        </div>

                        {/* 2. Weather Card (Right) */}
                        <div className="lg:col-span-1 w-full">
                            <motion.div
                                initial={{ opacity: 0, x: 20 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.2 }}
                            >
                                <WeatherCard location={location} />
                            </motion.div>
                        </div>

                    </div>

                </div>
            </div >

            {/* Map Modal */}
            {
                selectedEvent && (
                    <SkyEventMapModal
                        event={selectedEvent}
                        userLat={location?.lat}
                        userLon={location?.lon}
                        liveIssPath={selectedEvent?.type === 'ISS' ? issPath : undefined}
                        onClose={() => setSelectedEvent(null)}
                    />
                )
            }
        </div >
    );
}

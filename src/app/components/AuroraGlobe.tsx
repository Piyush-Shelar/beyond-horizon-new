
import React, { useState, useEffect } from 'react';
import { RefreshCw, ExternalLink } from 'lucide-react';

interface AuroraGlobeProps {
    kpIndex: number;
    probability?: string;
}

const AuroraGlobe: React.FC<AuroraGlobeProps> = ({ kpIndex, probability }) => {
    // Cache-busting for real-time image
    const [imageUrl, setImageUrl] = useState(`https://services.swpc.noaa.gov/images/aurora-forecast-northern-hemisphere.jpg?t=${Date.now()}`);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    // Refresh image every 5 minutes to stay "Real Time"
    useEffect(() => {
        const interval = setInterval(() => {
            setImageUrl(`https://services.swpc.noaa.gov/images/aurora-forecast-northern-hemisphere.jpg?t=${Date.now()}`);
        }, 5 * 60 * 1000);
        return () => clearInterval(interval);
    }, []);

    const handleRefresh = (e: React.MouseEvent) => {
        e.stopPropagation();
        setLoading(true);
        setError(false);
        setImageUrl(`https://services.swpc.noaa.gov/images/aurora-forecast-northern-hemisphere.jpg?t=${Date.now()}`);
    };

    return (
        <div className="w-full h-full bg-[#050B14] rounded-xl overflow-hidden relative flex flex-col items-center justify-center p-4">

            {/* Header / Meta Info */}
            <div className="absolute top-3 left-3 z-20 flex flex-col bg-black/50 backdrop-blur-sm p-2 rounded-lg border border-white/10">
                <span className="text-[10px] text-gray-400 font-bold tracking-wider uppercase">Data Source</span>
                <span className="text-xs text-blue-400 font-mono">NOAA SWPC / OVATION</span>
            </div>

            <div className="absolute top-3 right-12 z-20">
                <button
                    onClick={handleRefresh}
                    className="p-2 bg-white/10 hover:bg-white/20 rounded-full text-white transition-colors"
                    title="Refresh Latest Forecast"
                >
                    <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
                </button>
            </div>

            {/* Main Visual - The Official NOAA Map */}
            <div className="relative w-full h-full flex items-center justify-center">
                {error ? (
                    <div className="text-center text-red-400 text-sm p-4 border border-red-500/30 rounded-xl bg-red-500/10">
                        <p>Unable to load NOAA Forecast Image.</p>
                        <p className="text-xs opacity-70 mt-1">Connecting to backup source...</p>
                    </div>
                ) : (
                    <img
                        src={imageUrl}
                        alt="Official NOAA Aurora Forecast Model"
                        className={`max-w-full max-h-full object-contain rounded-lg shadow-2xl transition-opacity duration-500 ${loading ? 'opacity-50 blur-sm' : 'opacity-100'}`}
                        onLoad={() => setLoading(false)}
                        onError={() => {
                            console.error("NOAA Image Load Error");
                            setError(true);
                            setLoading(false);
                        }}
                    />
                )}

                {/* Overlay Text for "Live Model" Confirmation */}
                {!loading && !error && (
                    <div className="absolute bottom-2 right-2 text-[10px] text-white/30 font-mono">
                        Valid for: +30 to +90 min
                    </div>
                )}
            </div>

            {/* Live Data Overlay - Simplified to fit with the complex map */}
            <div className="absolute bottom-4 left-4 z-20 pointer-events-none">
                <div className="inline-flex flex-col items-start bg-black/80 backdrop-blur-md px-3 py-2 rounded-lg border border-white/10 shadow-lg">
                    <span className="text-[10px] text-gray-400 uppercase tracking-widest mb-1">Max Probability</span>
                    <div className="flex items-center gap-2">
                        <div
                            className="w-2 h-2 rounded-full animate-pulse"
                            style={{ backgroundColor: kpIndex >= 5 ? '#ef4444' : '#22c55e' }}
                        />
                        <span className="text-sm font-bold text-white">
                            {probability || "Calculating..."}
                        </span>
                    </div>
                </div>
            </div>

            {/* Attribution / Link */}
            <a
                href="https://www.swpc.noaa.gov/products/aurora-30-minute-forecast"
                target="_blank"
                rel="noopener noreferrer"
                className="absolute bottom-4 right-4 z-20 flex items-center gap-1 text-[10px] text-gray-500 hover:text-blue-400 transition-colors bg-black/50 px-2 py-1 rounded"
                onClick={(e) => e.stopPropagation()}
            >
                Official Page <ExternalLink size={8} />
            </a>

        </div>
    );
};

export default AuroraGlobe;

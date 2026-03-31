import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import type { Mission } from '../../utils/missionsData';
import { View, Loader2 } from 'lucide-react';

// ─── Custom Elements Type for model-viewer ──────────────────────────────────────
declare global {
    namespace JSX {
        interface IntrinsicElements {
            'model-viewer': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
                src?: string;
                ar?: boolean;
                'ar-modes'?: string;
                'camera-controls'?: boolean;
                'auto-rotate'?: boolean;
                'shadow-intensity'?: string;
                'ios-src'?: string;
                alt?: string;
            };
        }
    }
    namespace React {
        namespace JSX {
            interface IntrinsicElements {
                'model-viewer': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
                    src?: string;
                    ar?: boolean;
                    'ar-modes'?: string;
                    'camera-controls'?: boolean;
                    'auto-rotate'?: boolean;
                    'shadow-intensity'?: string;
                    'ios-src'?: string;
                    alt?: string;
                };
            }
        }
    }
}

// Lazy-load components so they only load when needed
import ARScene, { xrStore } from './ARScene';
import MissionOrbitView from './MissionOrbitView';

// ─── Detect WebXR AR support ────────────────────────────────────────────────────
function useWebXRSupport() {
    const [supported, setSupported] = useState<'loading' | 'supported' | 'unsupported'>('loading');

    useEffect(() => {
        async function check() {
            if (navigator.xr) {
                try {
                    const isSupported = await navigator.xr.isSessionSupported('immersive-ar');
                    setSupported(isSupported ? 'supported' : 'unsupported');
                } catch {
                    setSupported('unsupported');
                }
            } else {
                setSupported('unsupported');
            }
        }
        check();
    }, []);

    return supported;
}



// ─── Model Viewer Fallback for unsupported browsers ─────────────────────────────


// ─── AR Trigger Button ──────────────────────────────────────────────────────────
interface ARViewerProps {
    mission: Mission;
}

export default function ARViewer({ mission }: ARViewerProps) {
    const [isAROpen, setIsAROpen] = useState(false);
    const [showFallback, setShowFallback] = useState(false);
    const xrSupport = useWebXRSupport();

    // In your ARViewer.tsx
    const handleARClick = useCallback(() => {
        if (xrSupport === 'supported') {
            setIsAROpen(true);
            xrStore.enterAR();
        } else {
            // If not compatible, don't even try to open the camera
            // Just show the 3D model in a nice modal
            setShowFallback(true);
        }
    }, [xrSupport]);

    const handleClose = useCallback(() => {
        setIsAROpen(false);
        setShowFallback(false);
        // End the session if active
        try {
            const session = xrStore.getState().session;
            if (session) {
                session.end();
            }
        } catch {
            // Session may already be ended
        }
    }, []);

    return (
        <>
            {/* The AR Button */}
            <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleARClick}
                disabled={xrSupport === 'loading'}
                className={`
                    flex items-center gap-3 px-6 py-3 rounded-2xl
                    font-bold text-sm uppercase tracking-wider
                    transition-all duration-300 border
                    ${xrSupport === 'loading'
                        ? 'bg-white/5 border-white/10 text-white/30 cursor-wait'
                        : xrSupport === 'supported'
                            ? 'bg-gradient-to-r from-blue-600/20 to-purple-600/20 border-blue-500/30 text-blue-300 hover:border-blue-400 hover:shadow-[0_0_30px_rgba(59,130,246,0.2)]'
                            : 'bg-white/5 border-white/10 text-white/50 hover:border-white/20 hover:text-white/70'
                    }
                `}
                title={
                    xrSupport === 'loading' ? 'Checking AR support...' :
                        xrSupport === 'supported' ? 'View this mission in AR' :
                            'AR not supported — tap for more info'
                }
            >
                {xrSupport === 'loading' ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                    <View className="w-5 h-5" />
                )}
                <span>
                    {xrSupport === 'loading' ? 'Checking...' :
                        xrSupport === 'supported' ? 'View in AR' : 'View in AR'}
                </span>
            </motion.button>

            {/* AR Scene (rendered when session is entered) */}
            {isAROpen && (
                <ARScene mission={mission} onClose={handleClose} />
            )}

            {/* Fallback 3D Orbit View for unsupported browsers */}
            <AnimatePresence>
                {showFallback && (
                    <MissionOrbitView
                        mission={mission}
                        onClose={() => setShowFallback(false)}
                    />
                )}
            </AnimatePresence>
        </>
    );
}

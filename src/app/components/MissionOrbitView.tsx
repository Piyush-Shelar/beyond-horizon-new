import { Suspense, useState, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { 
  OrbitControls, 
  Stars, 
  Html, 
  useGLTF, 
  Environment,
  Float
} from '@react-three/drei';
import type { Mission } from '../../utils/missionsData';



// --- Placeholder Model URL ---
const MODEL_URL = 'https://raw.githubusercontent.com/mrdoob/three.js/master/examples/models/gltf/DamagedHelmet/glTF/DamagedHelmet.gltf';

interface MissionOrbitViewProps {
  mission: Mission;
  onClose?: () => void;
}

// ─── Hotspot Component ────────────────────────────────────────────────────────
interface HotspotProps {
  position: [number, number, number];
  title: string;
  description: string;
}

const Hotspot = ({ position, title, description }: HotspotProps) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <group position={position}>
      <Html center>
        <div className="relative group pointer-events-auto">
          {/* Pulsing Dot */}
          <button 
            onClick={() => setIsOpen(!isOpen)}
            onPointerOver={() => setIsOpen(true)}
            onPointerOut={() => setIsOpen(false)}
            className="w-6 h-6 flex items-center justify-center relative cursor-pointer outline-none border-none bg-transparent"
          >
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.8)]"></span>
          </button>

          {/* Info Card - Glassmorphism */}
          {isOpen && (
            <div className="absolute left-8 top-1/2 -translate-y-1/2 w-64 p-4 rounded-2xl bg-black/40 backdrop-blur-xl border border-white/20 shadow-2xl transition-all duration-300 pointer-events-none z-50">
              <h4 className="text-blue-400 font-bold text-xs mb-1 uppercase tracking-widest">{title}</h4>
              <p className="text-white/90 text-[11px] leading-relaxed font-sans">{description}</p>
            </div>
          )}
        </div>
      </Html>
    </group>
  );
};

// ─── 3D Model Component ──────────────────────────────────────────────────────
const Spacecraft = () => {
  const { scene } = useGLTF(MODEL_URL);
  
  return (
    <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.5}>
      <primitive object={scene} scale={2} />
      
      {/* Hotspots pinned to specific parts of the model */}
      <Hotspot position={[0.5, 0.4, 0.2]} title="Navigation Array" description="High-gain antenna for deep space telemetry and scientific data transmission." />
      <Hotspot position={[-0.8, -0.1, 0.5]} title="Engine Core" description="Advanced propulsion system utilizing hypergolic thrusters for orbital maneuvers." />
      <Hotspot position={[0, -0.6, -0.8]} title="Science Bay" description="Suite of spectrometers and imaging sensors for atmospheric analysis." />
    </Float>
  );
};

// ─── Telemetry UI Overlay ─────────────────────────────────────────────────────
const TelemetryOverlay = ({ mission, onClose }: { mission: Mission; onClose?: () => void }) => {
  const [time, setTime] = useState(new Date().toLocaleTimeString());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date().toLocaleTimeString()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="absolute inset-0 pointer-events-none z-10 flex flex-col justify-between p-8 font-mono overflow-hidden">
      {/* Top Section */}
      <div className="flex justify-between items-start">
        {/* Top Left: Mission Identification */}
        <div className="bg-black/40 backdrop-blur-md p-5 rounded-2xl border border-blue-500/20 w-max pointer-events-auto">
          <div className="text-[10px] uppercase tracking-[0.3em] text-blue-500 mb-1">Mission Identity</div>
          <div className="text-2xl font-bold text-white uppercase tracking-tighter mb-1">{mission.name}</div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
            <span className="text-[10px] text-blue-300/70 tracking-widest uppercase">{mission.agency} // {mission.status}</span>
          </div>
        </div>

        {/* Top Right: Real-time Clock & Close Button */}
        <div className="flex flex-col gap-4 items-end pointer-events-auto">
          {onClose && (
            <button
              onClick={onClose}
              className="p-3 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 text-white transition-all duration-300"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            </button>
          )}
          <div className="bg-black/40 backdrop-blur-md p-5 rounded-2xl border border-blue-500/20 text-right">
            <div className="text-[10px] uppercase tracking-[0.3em] text-blue-500 mb-1">T-Plus Station Time</div>
            <div className="text-2xl font-bold text-white tracking-wider font-mono">{time}</div>
            <div className="text-[9px] text-blue-400/50 mt-1 uppercase tracking-widest">Sector 7G-Beta</div>
          </div>
        </div>
      </div>

      {/* Center: HUD Lines (Aesthetic) */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-4xl h-[400px] border-x border-blue-500/10 opacity-30 flex items-center justify-between px-10">
        <div className="h-[1px] w-20 bg-blue-500/20"></div>
        <div className="h-[1px] w-20 bg-blue-500/20"></div>
      </div>

      {/* Bottom Section */}
      <div className="flex justify-between items-end">
        {/* Bottom Left: Navigation Hints */}
        <div className="bg-blue-500/10 backdrop-blur-sm px-6 py-3 rounded-full border border-blue-500/20 pointer-events-auto">
          <div className="text-[10px] text-blue-300 font-bold uppercase tracking-[0.2em] flex items-center gap-3">
            <span className="animate-pulse">●</span>
            DRAG TO ORBIT / PINCH TO ZOOM / TAP HOTSPOTS
          </div>
        </div>

        {/* Bottom Right: Telemetry Data */}
        <div className="bg-black/60 backdrop-blur-xl p-6 rounded-3xl border border-blue-500/20 w-72 pointer-events-auto">
          <div className="text-[10px] uppercase tracking-[0.3em] text-blue-500 mb-5 pb-2 border-b border-blue-500/20 flex justify-between">
            <span>Live Telemetry</span>
            <span className="text-blue-200/30">V1.0.4</span>
          </div>
          <div className="grid grid-cols-2 gap-y-6 gap-x-4">
            <div>
              <div className="text-[9px] uppercase text-blue-400/40 mb-1 tracking-widest">Velocity</div>
              <div className="text-lg font-bold text-white leading-none">28,400 <span className="text-[10px] text-blue-400/60 ml-0.5">KM/H</span></div>
            </div>
            <div>
              <div className="text-[9px] uppercase text-blue-400/40 mb-1 tracking-widest">Altitude</div>
              <div className="text-lg font-bold text-white leading-none">408.2 <span className="text-[10px] text-blue-400/60 ml-0.5">KM</span></div>
            </div>
             <div>
              <div className="text-[9px] uppercase text-blue-400/40 mb-1 tracking-widest">LAT</div>
              <div className="text-lg font-bold text-white leading-none">45.02° <span className="text-[10px] text-blue-400/60 ml-0.5">N</span></div>
            </div>
            <div>
              <div className="text-[9px] uppercase text-blue-400/40 mb-1 tracking-widest">LONG</div>
              <div className="text-lg font-bold text-white leading-none">122.3° <span className="text-[10px] text-blue-400/60 ml-0.5">W</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Main Component ──────────────────────────────────────────────────────────
export default function MissionOrbitView({ mission, onClose }: MissionOrbitViewProps) {
  return (
    <div className="fixed inset-0 bg-[#000814] overflow-hidden" style={{ zIndex: 1000, height: '100vh' }}>
      {/* 3D Scene */}
      <Canvas 
        shadows 
        camera={{ position: [0, 0, 5], fov: 45 }}
        gl={{ antialias: true, alpha: true }}
        style={{ width: '100%', height: '100%' }}
      >
        <color attach="background" args={['#000814']} />
        
        {/* Environment & Stars */}
        <Stars 
          radius={100} 
          depth={50} 
          count={8000} 
          factor={4} 
          saturation={0} 
          fade 
          speed={0.2} 
        />
        <Suspense fallback={
          <Html center>
            <div className="flex flex-col items-center gap-4">
              <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-blue-400 font-mono text-xs tracking-widest animate-pulse">ESTABLISHING TELEMETRY...</p>
            </div>
          </Html>
        }>
            <Environment preset="city" />
            <Spacecraft />
        </Suspense>
        
        {/* Lights */}
        <ambientLight intensity={0.4} />
        <pointLight position={[10, 10, 10]} intensity={1.5} castShadow />
        <spotLight position={[-10, 10, 10]} angle={0.2} penumbra={1} intensity={1} />

        <OrbitControls 
          enableDamping={true} 
          dampingFactor={0.05}
          autoRotate={true} 
          autoRotateSpeed={0.3}
          minDistance={3}
          maxDistance={12}
        />
      </Canvas>

      {/* UI Overlay */}
      <TelemetryOverlay mission={mission} onClose={onClose} />
    </div>
  );
}

useGLTF.preload(MODEL_URL);

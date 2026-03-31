import { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { motion } from 'motion/react';
import { Thermometer, Droplets, Wind, Info } from 'lucide-react';

interface SensorData {
  temperature: number;
  humidity: number;
  co2: number;
  dewPoint: number;
  vpd: number;
  healthIndicator: number;
  suggestion: string;
  timestamp: number;
}

interface GaugeMeterProps {
  value: number;
  min?: number;
  max?: number;
  label?: string;
  unit?: string;
}

const GaugeMeter = ({ value, min = 400, max = 2000, label = "CO2", unit = "ppm" }: GaugeMeterProps) => {
  // Normalize value between 0 and 1
  const normalized = Math.min(Math.max((value - min) / (max - min), 0), 1);
  const angle = normalized * 180 - 90; // -90 to 90 degrees

  // Color mapping based on CO2 levels
  let color = '#4ade80'; // Green
  if (value > 1500) color = '#ef4444'; // Red
  else if (value > 1000) color = '#eab308'; // Yellow
  
  return (
    <div className="flex flex-col items-center justify-center relative w-full h-32">
       <div className="relative w-32 h-16 overflow-hidden">
         <div 
           className="absolute top-0 left-0 w-32 h-32 rounded-full border-[10px] border-white/10"
         ></div>
         <motion.div 
           className="absolute top-0 left-0 w-32 h-32 rounded-full border-[10px] border-b-transparent border-r-transparent transition-all duration-1000 ease-out"
           style={{ 
             borderColor: color + ' transparent transparent ' + color,
             transform: `rotate(${angle + 45}deg)`,
           }}
         ></motion.div>
       </div>
       <div className="absolute top-12 flex flex-col items-center">
         <span className="text-2xl font-bold" style={{ color }}>{value}</span>
         <span className="text-xs text-white/50">{unit}</span>
       </div>
       <div className="mt-2 text-sm font-medium text-white/80">{label}</div>
    </div>
  );
};

export default function LocalSpaceEnvironment() {
  const [data, setData] = useState<SensorData | null>(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    // Connect to the backend
    const socket: Socket = io('http://localhost:3000');

    socket.on('connect', () => {
      setConnected(true);
    });

    socket.on('disconnect', () => {
      setConnected(false);
    });

    socket.on('sensor_data', (payload: SensorData) => {
      setData(payload);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  if (!data) {
    return (
      <div className="max-w-[1400px] mx-auto w-full px-4 md:px-8 py-16">
         <div className="h-64 rounded-2xl bg-white/5 backdrop-blur-md border border-white/10 flex items-center justify-center">
            <div className="flex flex-col items-center gap-4">
              <div className="w-8 h-8 rounded-full border-2 border-white/20 border-t-white/80 animate-spin"></div>
              <p className="text-white/60 font-light tracking-wide">Connecting to local space sensors...</p>
            </div>
         </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1400px] mx-auto w-full px-4 md:px-8 py-16">
      <div className="mb-8 flex items-center gap-4">
        <h2 
          className="text-3xl md:text-5xl text-white"
          style={{ fontFamily: 'Playfair Display, serif', fontWeight: 400 }}
        >
          Local Space Environment
        </h2>
        <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-green-500/10 border border-green-500/20">
          <div className="relative flex h-2 w-2">
            <span className={`animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75 ${connected ? '' : 'hidden'}`}></span>
            <span className={`relative inline-flex rounded-full h-2 w-2 ${connected ? 'bg-green-500' : 'bg-red-500'}`}></span>
          </div>
          <span className={`text-xs tracking-wider uppercase ${connected ? 'text-green-400' : 'text-red-400'}`}>
            {connected ? 'Live' : 'Offline'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Primary Metrics: Temperature */}
        <motion.div 
          className="lg:col-span-1 rounded-3xl bg-[#0a192f]/40 backdrop-blur-xl border border-orange-500/20 p-6 relative overflow-hidden group"
          whileHover={{ y: -5 }}
        >
           <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <Thermometer size={100} color="#f97316" />
           </div>
           <div className="relative z-10 flex flex-col h-full justify-between">
              <div className="flex items-center gap-2 mb-4 text-orange-400">
                <Thermometer size={20} />
                <span className="font-medium tracking-wide uppercase text-sm">Temperature</span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-6xl md:text-7xl font-light text-white tracking-tighter" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                  {data.temperature.toFixed(1)}
                </span>
                <span className="text-2xl text-orange-400 font-light">°C</span>
              </div>
           </div>
        </motion.div>

        {/* Primary Metrics: Humidity */}
        <motion.div 
          className="lg:col-span-1 rounded-3xl bg-[#0a192f]/40 backdrop-blur-xl border border-cyan-500/20 p-6 relative overflow-hidden group"
          whileHover={{ y: -5 }}
        >
           <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <Droplets size={100} color="#06b6d4" />
           </div>
           <div className="relative z-10 flex flex-col h-full justify-between">
              <div className="flex items-center gap-2 mb-4 text-cyan-400">
                <Droplets size={20} />
                <span className="font-medium tracking-wide uppercase text-sm">Humidity</span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-6xl md:text-7xl font-light text-white tracking-tighter" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                  {data.humidity.toFixed(1)}
                </span>
                <span className="text-2xl text-cyan-400 font-light">%</span>
              </div>
           </div>
        </motion.div>

        {/* CO2 Gauge */}
        <motion.div 
          className="col-span-1 lg:col-span-2 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10 p-6 flex flex-col md:flex-row items-center justify-between gap-6"
          whileHover={{ y: -5 }}
        >
           <div className="flex-1 w-full flex flex-col justify-center">
              <div className="flex items-center gap-2 mb-4 text-white/70">
                <Wind size={20} />
                <span className="font-medium tracking-wide uppercase text-sm">Air Quality</span>
              </div>
              <h3 className="text-xl text-white font-medium mb-2">Respiration Level</h3>
              <p className="text-sm text-white/50 leading-relaxed mb-4">
                Monitoring local atmosphere parameters for optimal conditions.
              </p>
           </div>
           <div className="w-full md:w-1/2 flex justify-center">
              <GaugeMeter value={data.co2} />
           </div>
        </motion.div>

        {/* Advanced Analytics: Dew Point */}
        <motion.div 
          className="col-span-1 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10 p-6 flex flex-col justify-between group"
          whileHover={{ y: -5 }}
        >
           <div className="flex justify-between items-start mb-4">
              <div className="text-white/70 font-medium tracking-wide flex items-center gap-2 uppercase text-sm">
                Dew Point
              </div>
              <div className="relative flex items-center justify-center">
                 <Info size={16} className="text-white/40 group-hover:text-white/80 transition-colors peer cursor-help" />
                 <div className="absolute top-6 right-0 w-48 p-3 bg-black/90 border border-white/10 rounded-lg text-xs text-white/80 opacity-0 peer-hover:opacity-100 transition-opacity z-20 pointer-events-none">
                   The temperature at which air becomes saturated with moisture. Critical for predicting condensation on plant leaves.
                 </div>
              </div>
           </div>
           <div className="flex items-baseline gap-2">
              <span className="text-4xl font-light text-white" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                {data.dewPoint}
              </span>
              <span className="text-xl text-white/50">°C</span>
           </div>
        </motion.div>

        {/* Advanced Analytics: VPD */}
        <motion.div 
          className="col-span-1 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10 p-6 flex flex-col justify-between group"
          whileHover={{ y: -5 }}
        >
           <div className="flex justify-between items-start mb-4">
              <div className="text-white/70 font-medium tracking-wide flex items-center gap-2 uppercase text-sm">
                Vapor Pressure Deficit
              </div>
              <div className="relative flex items-center justify-center">
                 <Info size={16} className="text-white/40 group-hover:text-white/80 transition-colors peer cursor-help" />
                 <div className="absolute top-6 right-0 w-48 p-3 bg-black/90 border border-white/10 rounded-lg text-xs text-white/80 opacity-0 peer-hover:opacity-100 transition-opacity z-20 pointer-events-none">
                   VPD measures the drying power of the air. It is a key metric for determining plant transpiration rates and overall health.
                 </div>
              </div>
           </div>
           <div className="flex items-baseline gap-2">
              <span className="text-4xl font-light text-white" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                {data.vpd}
              </span>
              <span className="text-xl text-white/50">kPa</span>
           </div>
        </motion.div>
        
      </div>
    </div>
  );
}

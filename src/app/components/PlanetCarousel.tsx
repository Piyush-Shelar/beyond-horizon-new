import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';

interface Planet {
  name: string;
  image: string;
  description: string;
}

interface PlanetCarouselProps {
  planets: Planet[];
}

export function PlanetCarousel({ planets }: PlanetCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(2); // Start with Earth

  const handlePrevious = () => {
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : planets.length - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev < planets.length - 1 ? prev + 1 : 0));
  };

  const currentPlanet = planets[currentIndex];
  const previousPlanet = planets[currentIndex > 0 ? currentIndex - 1 : planets.length - 1];
  const nextPlanet = planets[currentIndex < planets.length - 1 ? currentIndex + 1 : 0];

  return (
    <div className="relative h-screen flex items-center justify-center overflow-hidden">
      <div className="max-w-[1400px] mx-auto w-full px-8">
        {/* Navigation Labels */}
        <div className="absolute left-20 top-1/2 -translate-y-1/2 flex items-center gap-4 cursor-pointer" onClick={handlePrevious}>
          <ChevronLeft className="text-white/40" size={32} />
          <span className="text-white/40 text-sm uppercase tracking-wider">{previousPlanet.name}</span>
        </div>

        <div className="absolute right-20 top-1/2 -translate-y-1/2 flex items-center gap-4 cursor-pointer" onClick={handleNext}>
          <span className="text-white/40 text-sm uppercase tracking-wider">{nextPlanet.name}</span>
          <ChevronRight className="text-white/40" size={32} />
        </div>

        {/* Central Planet Display */}
        <div className="flex flex-col items-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentIndex}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.5 }}
              className="text-center"
            >
              <h2 className="text-8xl text-white mb-12 tracking-[0.3em]" style={{ fontFamily: 'serif' }}>
                {currentPlanet.name.toUpperCase()}
              </h2>
              
              <motion.div
                className="w-[700px] h-[700px] mx-auto mb-10"
                animate={{ rotate: 360 }}
                transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
              >
                <img 
                  src={currentPlanet.image} 
                  alt={currentPlanet.name}
                  className="w-full h-full object-cover rounded-full shadow-[0_0_120px_rgba(59,130,246,0.5)]"
                />
              </motion.div>

              <p className="text-white/60 max-w-2xl mx-auto text-lg">
                {currentPlanet.description}
              </p>
            </motion.div>
          </AnimatePresence>

          {/* Planet Indicators */}
          <div className="flex gap-3 mt-12">
            {planets.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentIndex(index)}
                className={`w-3 h-3 rounded-full transition-all ${
                  index === currentIndex 
                    ? 'bg-white w-8' 
                    : 'bg-white/30 hover:bg-white/50'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

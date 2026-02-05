import { motion, useScroll, useTransform } from 'motion/react';
import { useRef } from 'react';

interface PlanetZoomProps {
  planetImage: string;
}

export function PlanetZoom({ planetImage }: PlanetZoomProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"]
  });

  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [1, 3, 5]);
  const opacity = useTransform(scrollYProgress, [0, 0.3, 0.7, 1], [0, 1, 1, 0]);

  return (
    <div ref={ref} className="relative h-[150vh] flex items-center justify-center overflow-hidden">
      <motion.div
        className="relative w-full h-screen flex items-center justify-center"
        style={{ opacity }}
      >
        <motion.div
          className="w-[800px] h-[800px] relative"
          style={{ scale }}
        >
          <img 
            src={planetImage} 
            alt="Earth Surface"
            className="w-full h-full object-cover rounded-full shadow-[0_0_150px_rgba(59,130,246,0.6)]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent rounded-full" />
        </motion.div>
      </motion.div>
    </div>
  );
}

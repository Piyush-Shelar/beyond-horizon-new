import { motion, useScroll, useTransform } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import { useRef } from 'react';

interface HeroSectionProps {
  earthImage: string;
  venusImage: string;
  marsImage: string;
}

export function HeroSection({ earthImage, venusImage, marsImage }: HeroSectionProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"]
  });

  const earthScale = useTransform(scrollYProgress, [0, 0.5], [1, 1.5]);
  const earthRotate = useTransform(scrollYProgress, [0, 0.5], [0, 180]);
  const earthY = useTransform(scrollYProgress, [0, 0.5], [0, -200]);
  const opacity = useTransform(scrollYProgress, [0, 0.3], [1, 0]);
  const titleY = useTransform(scrollYProgress, [0, 0.3], [0, -100]);

  return (
    <div ref={ref} className="relative h-[120vh] overflow-hidden">
      {/* Hero Content */}
      <motion.div 
        className="relative h-screen flex flex-col items-center justify-center px-8"
        style={{ opacity }}
      >
        <motion.h1 
          className="text-[8rem] tracking-[0.5em] mb-6 text-white"
          style={{ 
            fontFamily: 'serif',
            y: titleY
          }}
        >
          PLANET
        </motion.h1>
        <motion.h1 
          className="text-[8rem] tracking-[0.5em] mb-8 text-white"
          style={{ 
            fontFamily: 'serif',
            y: titleY
          }}
        >
          EARTH
        </motion.h1>
        
        <motion.p 
          className="text-white/70 text-center max-w-md mb-12 leading-relaxed"
          style={{ y: titleY }}
        >
          Discover the fascinating miracle of our home planet. 
          A journey through the wonders of Earth awaits you.
        </motion.p>

        <motion.button 
          className="border-2 border-white rounded-full px-10 py-3 text-white hover:bg-white hover:text-black transition-all mb-20"
          style={{ y: titleY }}
        >
          GET STARTED
        </motion.button>

        <motion.div 
          className="absolute bottom-10"
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <ChevronDown className="text-white/50" size={32} />
        </motion.div>
      </motion.div>

      {/* Planets */}
      <motion.div
        className="fixed bottom-[-20%] left-1/2 -translate-x-1/2 w-[800px] h-[800px]"
        style={{
          scale: earthScale,
          rotate: earthRotate,
          y: earthY,
        }}
      >
        <img 
          src={earthImage} 
          alt="Earth" 
          className="w-full h-full object-cover rounded-full shadow-[0_0_100px_rgba(59,130,246,0.5)]"
        />
      </motion.div>

      {/* Venus - Left */}
      <motion.div
        className="fixed bottom-[10%] left-[5%] w-[250px] h-[250px]"
        initial={{ opacity: 0, x: -100 }}
        animate={{ opacity: 0.8, x: 0 }}
        transition={{ duration: 1, delay: 0.5 }}
      >
        <img 
          src={venusImage} 
          alt="Venus" 
          className="w-full h-full object-cover rounded-full shadow-[0_0_60px_rgba(251,191,36,0.3)]"
        />
      </motion.div>

      {/* Mars - Right */}
      <motion.div
        className="fixed bottom-[15%] right-[8%] w-[200px] h-[200px]"
        initial={{ opacity: 0, x: 100 }}
        animate={{ opacity: 0.7, x: 0 }}
        transition={{ duration: 1, delay: 0.7 }}
      >
        <img 
          src={marsImage} 
          alt="Mars" 
          className="w-full h-full object-cover rounded-full shadow-[0_0_60px_rgba(239,68,68,0.3)]"
        />
      </motion.div>
    </div>
  );
}

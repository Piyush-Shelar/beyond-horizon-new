import { motion, useScroll, useTransform } from 'motion/react';
import { Play } from 'lucide-react';
import { useRef } from 'react';

interface PlanetDetailProps {
  planetImage: string;
  title: string;
  description: string;
  facts: string[];
}

export function PlanetDetail({ planetImage, title, description, facts }: PlanetDetailProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"]
  });

  const planetX = useTransform(scrollYProgress, [0, 0.5, 1], [100, 0, -100]);
  const planetScale = useTransform(scrollYProgress, [0, 0.5, 1], [0.8, 1, 0.8]);
  const contentX = useTransform(scrollYProgress, [0, 0.5, 1], [-100, 0, 100]);
  const opacity = useTransform(scrollYProgress, [0, 0.2, 0.8, 1], [0, 1, 1, 0]);

  return (
    <motion.div 
      ref={ref}
      className="relative h-screen flex items-center px-8 overflow-hidden"
      style={{ opacity }}
    >
      <div className="max-w-[1400px] mx-auto w-full grid grid-cols-2 gap-20 items-center">
        {/* Left Content */}
        <motion.div 
          className="space-y-6"
          style={{ x: contentX }}
        >
          <h2 className="text-6xl text-white mb-4" style={{ fontFamily: 'serif' }}>
            {title}
          </h2>
          <p className="text-white/70 text-lg leading-relaxed mb-8">
            {description}
          </p>
          
          <div className="space-y-3 mb-10">
            {facts.map((fact, index) => (
              <motion.p 
                key={index}
                className="text-white/60 text-sm"
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                • {fact}
              </motion.p>
            ))}
          </div>

          <div className="flex gap-4">
            <button className="border-2 border-white rounded-full px-8 py-3 text-white hover:bg-white hover:text-black transition-all">
              Learn More
            </button>
            <button className="w-12 h-12 rounded-full border border-white/40 flex items-center justify-center hover:bg-white/10 transition-all">
              <Play size={20} className="text-white fill-white ml-1" />
            </button>
          </div>
        </motion.div>

        {/* Right Planet */}
        <motion.div
          className="relative"
          style={{ x: planetX, scale: planetScale }}
        >
          <img 
            src={planetImage} 
            alt={title}
            className="w-full max-w-[600px] h-[600px] object-cover rounded-full shadow-[0_0_120px_rgba(59,130,246,0.4)] ml-auto"
          />
        </motion.div>
      </div>
    </motion.div>
  );
}

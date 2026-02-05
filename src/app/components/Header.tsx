import { motion } from 'motion/react';

export function Header() {
  return (
    <motion.header 
      className="fixed top-0 left-0 right-0 z-50 px-8 py-6"
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8 }}
    >
      <div className="max-w-[1400px] mx-auto flex items-center justify-between">
        <div className="text-white text-xl tracking-wide">spaceedu</div>
        
        <nav className="flex items-center gap-12">
          <a href="#planets" className="text-white/80 hover:text-white transition-colors text-sm">
            Planets
          </a>
          <a href="#trailer" className="text-white/80 hover:text-white transition-colors text-sm">
            Trailer
          </a>
          <a href="#tickets" className="text-white/80 hover:text-white transition-colors text-sm">
            Tickets
          </a>
          <a href="#blog" className="text-white/80 hover:text-white transition-colors text-sm">
            Blog
          </a>
          <button className="border border-white/40 rounded-full px-6 py-2 text-white text-sm hover:bg-white/10 transition-all">
            Enroll
          </button>
        </nav>
      </div>
    </motion.header>
  );
}

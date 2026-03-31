import { useState, useRef, useEffect, useLayoutEffect } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { LogOut, Menu, X, CreditCard } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import Login from './pages/Login';
import Earth from './components/Earth';
import SkyEvents from './components/SkyEvents';
import LocalSpaceEnvironment from './components/LocalSpaceEnvironment';


import CosmicWeatherPage from './pages/CosmicWeatherPage';
import DiscoverPage from './pages/DiscoverPage';

import EarthSpacePage from './pages/EarthSpacePage';
import EducationHub from './pages/EducationHub';
import MissionsPage from './pages/MissionsPage';
import ProfilePage from './pages/ProfilePage';
import ObservatoryPage from './pages/ObservatoryPage';
import venusTexture from '../assets/venus_texture.jpg';
import marsTexture from '../assets/mars_texture.jpg';
import SplashCursor from '@/components/SplashCursor';
import Starfield from './components/Starfield';
import CosmicChatbot from './components/CosmicChatbot';
import PremiumPage from './pages/PremiumPage';

export default function App() {
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [currentView, setCurrentView] = useState<'dashboard' | 'cosmic' | 'missions' | 'education' | 'earth' | 'profile' | 'discover' | 'observatory' | 'premium'>(
    () => (localStorage.getItem('currentView') as any) || 'dashboard'
  );
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('currentView', currentView);
  }, [currentView]);
  const containerRef = useRef<HTMLDivElement>(null);
  const skyEventsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Reset scroll position
  useLayoutEffect(() => {
    if ('scrollRestoration' in history) {
      history.scrollRestoration = 'manual';
    }
  }, []);

  const handleViewChange = (newView: typeof currentView) => {
    if (currentView === 'dashboard') {
      localStorage.setItem('dashboardScroll', window.scrollY.toString());
    }
    setCurrentView(newView);
  };

  // Restore scroll position
  useLayoutEffect(() => {
    if (currentView === 'dashboard') {
      const savedScroll = localStorage.getItem('dashboardScroll');
      if (savedScroll) {
        window.scrollTo(0, parseInt(savedScroll));
      }
    } else {
      window.scrollTo(0, 0);
    }
  }, [currentView]);

  // Save scroll position for dashboard continuously
  useEffect(() => {
    if (currentView !== 'dashboard') return;

    const handleScroll = () => {
      localStorage.setItem('dashboardScroll', window.scrollY.toString());
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [currentView]);

  const { scrollY } = useScroll();

  const heroOpacity = useTransform(scrollY, [0, 600], [1, 0]);
  const heroY = useTransform(scrollY, [0, 600], [0, -200]);

  const earthY = useTransform(scrollY, [0, 900, 1600], [150, 0, 500]);
  const earthScale = useTransform(scrollY, [0, 900, 1600], [0.4, 0.9, 0.5]);
  const earthX = useTransform(scrollY, [0, 900], [0, -80]);
  const earthOpacity = useTransform(scrollY, [0, 1600, 1800], [1, 1, 0]);

  const detailOpacity = useTransform(scrollY, [500, 900, 1400, 1700], [0, 1, 1, 0]);
  const detailX = useTransform(scrollY, [500, 900], [-100, 0]);

  const venusY = useTransform(scrollY, [0, 900], [-50, 400]);
  const marsY = useTransform(scrollY, [0, 900], [-50, 380]);
  const sideOpacity = useTransform(scrollY, [0, 600], [1, 0]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  if (loading) {
    return <div className="min-h-screen bg-[#000814] flex items-center justify-center text-white">Loading...</div>;
  }

  if (!session) {
    return <Login />;
  }

  // --- ROUTING LOGIC ---
  if (currentView === 'profile') {
    return <ProfilePage onBack={() => handleViewChange('dashboard')} onLogout={handleLogout} session={session} />;
  }

  if (currentView === 'discover') {
    return <DiscoverPage onBack={() => handleViewChange('dashboard')} onNavigate={handleViewChange} />;
  }

  if (currentView === 'cosmic') {
    return <CosmicWeatherPage onBack={() => handleViewChange('dashboard')} />;
  }

  if (currentView === 'missions') {
    return <MissionsPage onBack={() => handleViewChange('dashboard')} />;
  }

  if (currentView === 'education') {
    return <EducationHub onBack={() => handleViewChange('dashboard')} />;
  }

  if (currentView === 'earth') {
    return <EarthSpacePage onBack={() => handleViewChange('dashboard')} />;
  }

  if (currentView === 'observatory') {
    return <ObservatoryPage onBack={() => handleViewChange('dashboard')} />;
  }

  if (currentView === 'premium') {
    return <PremiumPage onBack={() => handleViewChange('dashboard')} />;
  }

  return (
    <div key={session?.user?.id || 'app-root'} ref={containerRef} className="relative bg-[#000814] min-h-screen overflow-x-hidden">
      <SplashCursor SPLAT_FORCE={2500} COLOR_UPDATE_SPEED={5} />
      {/* Starfield Background */}
      <Starfield />

      {/* Header */}
      <motion.header
        className="fixed top-0 left-0 right-0 z-50 px-8 py-6 bg-gradient-to-b from-black/60 to-transparent backdrop-blur-sm"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <div className="max-w-[1400px] mx-auto flex items-center justify-between">
          <div className="text-white text-2xl tracking-wider" style={{ fontFamily: 'Montserrat, sans-serif' }}>
            Beyond Horizon
          </div>

          <nav className="flex items-center gap-4 md:gap-12">
            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-12">
              <button
                onClick={() => handleViewChange('earth')}
                className="text-white/80 hover:text-white transition-colors text-sm bg-transparent border-none cursor-pointer" style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 300 }}
              >
                Earth Space
              </button>
              <button
                onClick={() => handleViewChange('cosmic')}
                className="text-white/80 hover:text-white transition-colors text-sm bg-transparent border-none cursor-pointer"
                style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 300 }}
              >
                Cosmic Weather
              </button>
              <button
                onClick={() => handleViewChange('missions')}
                className="text-white/80 hover:text-white transition-colors text-sm bg-transparent border-none cursor-pointer"
                style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 300 }}
              >
                Missions
              </button>
              <button
                onClick={() => handleViewChange('discover')}
                className="text-white/80 hover:text-white transition-colors text-sm bg-transparent border-none cursor-pointer" style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 300 }}
              >
                Discover
              </button>
              <button
                onClick={() => handleViewChange('education')}
                className="border border-white/50 rounded-full px-8 py-2.5 text-white text-sm hover:bg-white/10 transition-all" style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 300 }}
              >
                Start Learning & Exploring
              </button>
            </div>

            {/* Hamburger Menu */}
            <div className="relative">
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="text-white/80 hover:text-white transition-colors w-[44px] h-[44px] flex items-center justify-center rounded-full hover:bg-white/10"
                style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 300 }}
              >
                {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
              </button>

              {/* Dropdown Menu */}
              {isMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="absolute right-0 mt-2 w-64 bg-[#0b1221] border border-white/20 rounded-lg shadow-lg overflow-hidden z-50 max-h-[80vh] overflow-y-auto"
                >
                  {/* Mobile-Only Main Nav Links */}
                  <div className="md:hidden border-b border-white/10 mb-2 pb-2">
                    <button
                      onClick={() => { handleViewChange('earth'); setIsMenuOpen(false); }}
                      className="w-full text-left px-4 py-3 text-white/80 hover:text-white hover:bg-white/10 transition-colors text-sm"
                      style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 300 }}
                    >
                      Earth Space
                    </button>
                    <button
                      onClick={() => { handleViewChange('cosmic'); setIsMenuOpen(false); }}
                      className="w-full text-left px-4 py-3 text-white/80 hover:text-white hover:bg-white/10 transition-colors text-sm"
                      style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 300 }}
                    >
                      Cosmic Weather
                    </button>
                    <button
                      onClick={() => { handleViewChange('missions'); setIsMenuOpen(false); }}
                      className="w-full text-left px-4 py-3 text-white/80 hover:text-white hover:bg-white/10 transition-colors text-sm"
                      style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 300 }}
                    >
                      Missions
                    </button>
                    <button
                      onClick={() => { handleViewChange('discover'); setIsMenuOpen(false); }}
                      className="w-full text-left px-4 py-3 text-white/80 hover:text-white hover:bg-white/10 transition-colors text-sm"
                      style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 300 }}
                    >
                      Discover
                    </button>
                    <button
                      onClick={() => { handleViewChange('education'); setIsMenuOpen(false); }}
                      className="w-full text-left px-4 py-3 text-blue-400 font-medium hover:bg-white/10 transition-colors text-sm"
                      style={{ fontFamily: 'Montserrat, sans-serif' }}
                    >
                      Start Learning
                    </button>
                  </div>

                  <button
                    onClick={() => {
                      handleViewChange('observatory');
                      setIsMenuOpen(false);
                    }}
                    className="w-full text-left px-4 py-3 text-white/80 hover:text-white hover:bg-white/10 transition-colors text-sm flex items-center gap-3"
                    style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 300 }}
                  >
                    Observatory
                  </button>
                  <button
                    onClick={() => {
                      handleViewChange('profile');
                      setIsMenuOpen(false);
                    }}
                    className="w-full text-left px-4 py-3 text-white/80 hover:text-white hover:bg-white/10 transition-colors text-sm flex items-center gap-3"
                    style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 300 }}
                  >
                    Profile
                  </button>
                  <button
                    onClick={() => {
                      handleViewChange('premium');
                      setIsMenuOpen(false);
                    }}
                    className="w-full text-left px-4 py-3 text-white/80 hover:text-white hover:bg-white/10 transition-colors text-sm flex items-center gap-3"
                    style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 300 }}
                  >
                    <CreditCard size={16} />
                    Plans & Pricing
                  </button>
                  <button
                    onClick={() => {
                      handleLogout();
                      setIsMenuOpen(false);
                    }}
                    className="w-full text-left px-4 py-3 text-white/80 hover:text-red-400 hover:bg-white/10 transition-colors text-sm flex items-center gap-3"
                    style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 300 }}
                  >
                    <LogOut size={16} />
                    Logout
                  </button>
                </motion.div>
              )}
            </div>
          </nav>
        </div>
      </motion.header>

      {/* Content Container */}
      <div className="relative z-10">
        {/* Hero Section */}
        <div className="h-screen flex flex-col items-center justify-center px-4 md:px-8 relative pt-20">
          <motion.div style={{ opacity: heroOpacity, y: heroY }}>
            <motion.h1
              className="text-4xl md:text-[7.5rem] leading-none tracking-[0.2em] mb-4 text-white text-center"
              style={{ fontFamily: 'Playfair Display, serif', fontWeight: 400 }}
            >
              UNIVERSAL
            </motion.h1>
            <motion.h1
              className="text-4xl md:text-[7.5rem] leading-none tracking-[0.2em] mb-12 text-white text-center"
              style={{ fontFamily: 'Playfair Display, serif', fontWeight: 400 }}
            >
              GATEWAY
            </motion.h1>

            <motion.p
              className="text-white/80 text-center max-w-xl mb-16 leading-relaxed text-sm md:text-lg mx-auto"
              style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 300 }}
            >
              Unifying the universe and our world through centralized space intelligence and real-time data
            </motion.p>

            <div className="flex flex-col md:flex-row gap-6 justify-center items-center">
              <motion.button
                onClick={() => skyEventsRef.current?.scrollIntoView({ behavior: 'smooth' })}
                className="bg-white text-black border-2 border-white rounded-full px-6 py-3 text-sm hover:bg-transparent hover:text-white transition-all w-full md:w-auto min-w-[200px]"
                style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 500 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                View Sky Events Near Me
              </motion.button>

              <motion.button
                onClick={() => handleViewChange('cosmic')}
                className="border-2 border-white rounded-full px-6 py-3 text-white text-sm hover:bg-white/10 transition-all min-w-[200px]"
                style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 400 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Check Space Weather Now
              </motion.button>
            </div>


          </motion.div>
        </div>

        {/* 3D Earth - Main Center with Realistic Texture */}
        <motion.div
          className="fixed bottom-0 right-[-5%] w-[85vw] h-[85vw] max-w-[400px] max-h-[400px] md:w-[600px] md:h-[600px] md:max-w-none md:max-h-none pointer-events-none z-20 earth-container flex items-center justify-center"
          style={{
            y: earthY,
            x: earthX,
            scale: earthScale,
            opacity: earthOpacity,
          }}
        >
          <Earth />
        </motion.div>

        {/* Venus - Left (Top on Mobile, Bottom on Desktop) */}
        <motion.div
          className="fixed top-[18%] left-[10%] md:top-auto md:bottom-[20%] md:left-[5%] w-[80px] h-[80px] md:w-[220px] md:h-[220px] pointer-events-none z-20"
          style={{
            y: venusY,
            opacity: sideOpacity,
          }}
          initial={{ opacity: 0, x: -100 }}
          animate={{ opacity: 0.8, x: 0 }}
          transition={{ duration: 1, delay: 0.5 }}
        >
          <motion.div
            className="relative w-full h-full"
          >
            <div className="relative w-full h-full rounded-full overflow-hidden">
              <div
                className="w-full h-full rounded-full"
                style={{
                  backgroundImage: `url(${venusTexture})`,
                  backgroundSize: 'cover',
                  backgroundRepeat: 'repeat-x',
                  boxShadow: 'inset 55px 0 40px 4px rgba(0, 0, 0, 0.9), inset -4px 0 12px 1px rgba(255, 220, 220, 0.5), 0 0 25px 2px rgba(229, 115, 115, 0.5)',
                  animation: 'venusRotate 40s linear infinite',
                }}
              />
              <div
                className="absolute inset-0 rounded-full"
                style={{
                  background: 'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.1) 0%, transparent 60%)',
                }}
              />
            </div>
          </motion.div>
        </motion.div>

        {/* Mars - Right (Top on Mobile, Bottom on Desktop) */}
        <motion.div
          className="fixed top-[22%] right-[5%] md:top-auto md:bottom-[35%] md:right-[0%] w-[60px] h-[60px] md:w-[180px] md:h-[180px] pointer-events-none z-20"
          style={{
            y: marsY,
            opacity: sideOpacity,
          }}
          initial={{ opacity: 0, x: 100 }}
          animate={{ opacity: 0.7, x: 0 }}
          transition={{ duration: 1, delay: 0.7 }}
        >
          <motion.div
            className="relative w-full h-full"
          >
            <div className="relative w-full h-full rounded-full overflow-hidden">
              <div
                className="w-full h-full rounded-full"
                style={{
                  backgroundImage: `url(${marsTexture})`,
                  backgroundSize: 'cover',
                  backgroundRepeat: 'repeat-x',
                  boxShadow: 'inset 45px 0 30px 3px rgba(0, 0, 0, 0.9), inset -4px 0 10px 1px rgba(255, 240, 200, 0.5), 0 0 20px 2px rgba(255, 198, 73, 0.5)',
                  animation: 'marsRotate 35s linear infinite',
                }}
              />
              <div
                className="absolute inset-0 rounded-full"
                style={{
                  background: 'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.05) 0%, transparent 60%)',
                }}
              />
            </div>
          </motion.div>
        </motion.div>

        {/* Spacing */}
        <div className="h-[20vh]" />

        {/* Detail Section */}
        <motion.div
          className="h-screen flex items-center px-8 relative z-30"
          style={{ opacity: detailOpacity }}
        >
          <motion.div
            className="max-w-[1400px] mx-auto w-full"
            style={{ x: detailX }}
          >
            <div className="max-w-2xl">
              <motion.h2
                className="text-4xl md:text-7xl text-white mb-6"
                style={{ fontFamily: 'Playfair Display, serif', fontWeight: 400 }}
              >
                Space for Earth
              </motion.h2>

              <motion.p
                className="text-white text-base md:text-xl leading-relaxed mb-10"
                style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 300 }}
              >
                Translating cosmic data into global solutions.
              </motion.p>

              <div className="space-y-4 mb-12">
                <p className="text-white text-base" style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 300 }}>
                  <strong className="text-white font-medium">Precision Agriculture:</strong> Monitoring soil and crop health to ensure food security.
                </p>
                <p className="text-white text-base" style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 300 }}>
                  <strong className="text-white font-medium">Climate & Pollution:</strong> Tracking shifts in temperature, ice caps, and air quality.
                </p>
                <p className="text-white text-base" style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 300 }}>
                  <strong className="text-white font-medium">Disaster Prediction:</strong> Early warnings for floods, wildfires, and extreme weather.
                </p>
                <p className="text-white text-base" style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 300 }}>
                  <strong className="text-white font-medium">Cosmic Conditions:</strong> Real-time alerts on solar activity affecting Earth's infrastructure.
                </p>
              </div>


            </div>
          </motion.div>
        </motion.div>

        {/* Spacing */}
        <div className="h-[80vh]" />

        {/* Planet Carousel (Placeholder for now) */}

        {/* Sky Events Section */}
        {/* Sky Events Section */}
        <div ref={skyEventsRef}>
          <SkyEvents />
        </div>

        {/* Local Space Environment */}
        <LocalSpaceEnvironment />

        {/* Footer */}
        <div className="h-[40vh] flex items-center justify-center">
          <p className="text-white/50 text-[10px] md:text-sm text-center px-4" style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 300 }}>
            © 2026 Beyond Horizon. Exploring the wonders of our solar system.
          </p>
        </div>
      </div>

      <CosmicChatbot />

      <style>{`
        .earth-planet {
          position: relative;
          width: 100%;
          height: 100%;
          background: linear-gradient(135deg, #1e3a8a 0%, #1e88e5 50%, #0d47a1 100%);
          background-size: cover;
          background-position: left;
          border-radius: 50%;
          animation: earthRotate 30s linear infinite;
          box-shadow: 0px 0 20px RGBA(255, 255, 255, 0.2), 
                      -5px 0px 8px #c3f4ff inset, 
                      15px 2px 25px #000 inset, 
                      -24px -2px 34px #c3f4ff99 inset, 
                      250px 0px 44px #00000066 inset, 
                      150px 0px 38px #000000aa inset;
        }
        
        .star-shape {
          display: flex;
          position: relative;
        }
        
        .star-corner-br, .star-corner-bl, .star-corner-tr, .star-corner-tl {
          width: 4px;
          height: 5px;
          overflow: hidden;
          position: relative;
        }
        
        .star-corner-br:before {
          content: '';
          display: block;
          width: 200%;
          height: 200%;
          position: absolute;
          bottom: 0;
          right: 0;
          border-radius: 50%;
          box-shadow: 5px 5px 0 0 white;
        }
        
        .star-corner-bl:before {
          content: '';
          display: block;
          width: 200%;
          height: 200%;
          position: absolute;
          bottom: 0;
          left: 0;
          border-radius: 50%;
          box-shadow: -5px 5px 0 0 white;
        }
        
        .star-corner-tr:before {
          content: '';
          display: block;
          width: 200%;
          height: 200%;
          position: absolute;
          top: 0;
          right: 0;
          border-radius: 50%;
          box-shadow: 5px -5px 0 0 white;
        }
        
        .star-corner-tl:before {
          content: '';
          display: block;
          width: 200%;
          height: 200%;
          position: absolute;
          top: 0;
          left: 0;
          border-radius: 50%;
          box-shadow: -5px -5px 0 0 white;
        }
        
        .star-1 { position: absolute; left: -20px; animation: twinkling 3s infinite; }
        .star-2 { position: absolute; left: -40px; top: 30px; animation: twinkling 2s infinite; }
        .star-3 { position: absolute; left: 350px; top: 90px; animation: twinkling 4s infinite; }
        .star-4 { position: absolute; left: 200px; top: 290px; animation: twinkling 3s infinite; }
        .star-5 { position: absolute; left: 50px; top: 270px; animation: twinkling 1.5s infinite; }
        .star-6 { position: absolute; left: 250px; top: -50px; animation: twinkling 4s infinite; }
        .star-7 { position: absolute; left: 290px; top: 60px; animation: twinkling 2s infinite; }
        
        @keyframes earthRotate {
          0% { background-position: 0 0; }
          100% { background-position: 400px 0; }
        }
        @keyframes sunRotate {
          0% { background-position: 0 0; }
          100% { background-position: 400px 0; }
        }
        @keyframes shadowPulse {
          0%, 100% {
            box-shadow: 0px 0px 40px 20px RGBA(255, 140, 0, 0.8), -5px 0px 10px 1px #ffb453 inset, 15px 2px 40px 20px #bb6d01c5 inset, -24px -2px 50px 25px #ffa265c2 inset, 150px 0px 80px 35px #c55f00aa inset;
          }
          50% {
            box-shadow: 0px 0px 60px 30px RGBA(255, 140, 0, 0.9), -5px 0px 20px 5px #ffb453 inset, 15px 2px 60px 30px #bb6d01c5 inset, -24px -2px 70px 35px #ffa265c2 inset, 150px 0px 100px 45px #c55f00aa inset;
          }
        }
        @keyframes twinkling {
          0%, 100% { opacity: 0.1; }
          50% { opacity: 1; }
        }
        @keyframes venusRotate {
          0% { background-position: 0 center; }
          100% { background-position: -600px center; }
        }
        @keyframes marsRotate {
          0% { background-position: 0 center; }
          100% { background-position: -480px center; }
        }
      `}</style>
    </div >
  );
}
import { useState } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'motion/react';
import { X, Globe, Thermometer, Wind, Mountain, Clock, Rocket, Search, User, ChevronRight, Info } from 'lucide-react';
import venusImg from '../../assets/venus_texture.jpg';
import marsImg from '../../assets/mars_texture.jpg';
import earthImg from '../../assets/earth_texture.png';
import sunImg from '../../assets/sun_texture.jpg';
import jupiterImg from '../../assets/jupiter_texture.jpg';
import saturnImg from '../../assets/saturn_texture.jpg';
import uranusImg from '../../assets/uranus_texture.jpg';
import neptuneImg from '../../assets/neptune_texture.jpg';
import mercuryImg from '../../assets/mercury_texture.jpg';

interface PlanetData {
  id: string;
  name: string;
  type: string;
  image: string;
  color: string;
  sections: {
    title: string;
    icon: any;
    content: string;
    details?: string[];
  }[];
}

const planetDetails: Record<string, PlanetData> = {
  sun: {
    id: 'sun',
    name: 'The Sun',
    type: 'Yellow Dwarf Star (G2V)',
    image: sunImg,
    color: 'from-orange-400 to-red-600',
    sections: [
      {
        title: 'Birth & Formation',
        icon: Clock,
        content: 'Formed 4.6 billion years ago from the gravitational collapse of a giant molecular cloud. It gathered 99.86% of the Solar System\'s mass, initiating nuclear fusion in its core.',
        details: ['Born from Solar Nebula', '4.6 Billion Years Old', 'Main Sequence Star']
      },
      {
        title: 'Structure & Energy',
        icon: Globe,
        content: 'A perfect sphere of hot plasma. Fusion converts 600 million tons of hydrogen into helium every second, generating the energy that sustains life on Earth.',
        details: ['Core temp: 15M°C', 'Photosphere (Surface)', 'Corona (Atmosphere)']
      },
      {
        title: 'Solar Weather',
        icon: Wind,
        content: 'The Sun emits a continuous stream of charged particles (Solar Wind). Occasional Coronal Mass Ejections (CMEs) can impact Earth\'s magnetosphere, creating auroras.',
        details: ['Solar Wind', 'Sunspots', 'Solar Flares', '11-Year Cycle']
      },
      {
        title: 'Ultimate Fate',
        icon: Rocket,
        content: 'In ~5 billion years, it will exhaust its hydrogen fuel, expand into a Red Giant (likely engulfing Earth), and then collapse into a dense White Dwarf.',
        details: ['Red Giant Phase', 'Planetary Nebula', 'White Dwarf Remnant']
      }
    ]
  },
  mercury: {
    id: 'mercury',
    name: 'Mercury',
    type: 'Terrestrial Planet',
    image: mercuryImg,
    color: 'from-gray-300 to-gray-500',
    sections: [
      {
        title: 'Violent Origins',
        icon: Clock,
        content: 'Formed ~4.5 BYA. Theories suggest it was originally much larger but was struck by a planetesimal, stripping away most of its crust and mantle.',
        details: ['Iron Core is 85% of radius', 'High Density', 'Mantle Stripped']
      },
      {
        title: 'Surface & Geology',
        icon: Mountain,
        content: 'Geologically dead for billions of years. The surface is heavily cratered. As the massive iron core cools and shrinks, the planet contracts, creating massive cliff-like ridges called "rupes".',
        details: ['Caloris Basin', 'Shrinking Planet', 'Ice in Polar Craters']
      },
      {
        title: 'Extreme Environment',
        icon: Thermometer,
        content: 'Lacking a real atmosphere, it cannot retain heat. Days scorch at 430°C, while nights freeze at -180°C. It has a tenuous "exosphere" of atoms blasted off the surface.',
        details: ['Day: 430°C', 'Night: -180°C', 'Exosphere: O, Na, H, He']
      },
      {
        title: 'Robotic Exploration',
        icon: Search,
        content: 'Difficult to reach due to the Sun\'s gravity. Mariner 10 mapped 45%. MESSENGER orbited from 2011-2015. BepiColombo (ESA/JAXA) arrives in 2025 to study its magnetic field.',
        details: ['Mariner 10', 'MESSENGER', 'BepiColombo']
      }
    ]
  },
  venus: {
    id: 'venus',
    name: 'Venus',
    type: 'Terrestrial Planet',
    image: venusImg,
    color: 'from-yellow-200 to-orange-300',
    sections: [
      {
        title: 'Earth\'s Toxic Twin',
        icon: Clock,
        content: 'Formed similarly to Earth in size and composition but evolved very differently. Any early oceans evaporated, leading to a runaway greenhouse effect.',
        details: ['Similar Size/Mass', 'Retrograde Rotation', 'Slowest Rotation (243 days)']
      },
      {
        title: 'Hellish Atmosphere',
        icon: Wind,
        content: 'Thick atmosphere of 96% CO2 traps heat efficiently. Surface pressure is 92x that of Earth. Clouds of sulfuric acid reflect sunlight but trap infrared radiation.',
        details: ['Runaway Greenhouse', 'Surface Temp: 475°C', 'Sulfuric Acid Clouds']
      },
      {
        title: 'Surface Geology',
        icon: Mountain,
        content: 'Surface is young (~500 MYA), implying a catastrophic global resurfacing event where volcanic flows covered existing craters. Maxwell Montes is the highest peak.',
        details: ['Volcanic Plains', 'Coronae structures', 'Pancake Domes']
      },
      {
        title: 'Exploration & Life',
        icon: Search,
        content: 'Soviet Venera landers survived minutes in the crushing heat. Recent detection of phosphine in upper clouds sparked debate about potential microbial life in the temperate zones aloft.',
        details: ['Venera Program', 'Magellan Mapper', 'Phosphine Mystery']
      }
    ]
  },
  earth: {
    id: 'earth',
    name: 'Earth',
    type: 'Terrestrial Planet',
    image: earthImg,
    color: 'from-blue-400 to-green-400',
    sections: [
      {
        title: 'Formation & Moon',
        icon: Clock,
        content: 'Formed 4.54 BYA. A collision with a Mars-sized body (Theia) ejected debris that formed the Moon, stabilizing our axial tilt and climate.',
        details: ['Giant Impact Hypothesis', 'Late Heavy Bombardment']
      },
      {
        title: 'Dynamic Geology',
        icon: Mountain,
        content: 'The only planet with active plate tectonics, recycling the crust and regulating the carbon cycle, which is crucial for long-term climate stability.',
        details: ['Plate Tectonics', 'Magnetic Field', '70% Ocean Cover']
      },
      {
        title: 'Biosphere & Atmosphere',
        icon: Wind,
        content: 'Life appeared ~3.8 BYA. Photosynthetic bacteria oxygenated the atmosphere (Great Oxidation Event), enabling complex life. The N2-O2 atmosphere protects us from meteoroids and UV.',
        details: ['Nitrogen-Oxygen Mix', 'Ozone Layer', 'Habitable Zone']
      },
      {
        title: 'The Anthropocene',
        icon: User,
        content: 'Currently dominated by human activity capable of altering the climate. Future survival depends on sustainable resource management and potential expansion to other worlds.',
        details: ['Climate Change', 'Spacefaring Civilization', '8 Billion Humans']
      }
    ]
  },
  mars: {
    id: 'mars',
    name: 'Mars',
    type: 'Terrestrial Planet',
    image: marsImg,
    color: 'from-red-400 to-orange-600',
    sections: [
      {
        title: 'A Wet Past',
        icon: Clock,
        content: 'Evidence suggests ancient Mars had thick atmosphere, rivers, and oceans. Around 4 BYA, it lost its magnetic field, and solar wind stripped the atmosphere and water.',
        details: ['Ancient Riverbeds', 'No Magnetic Field', 'Atmospheric Loss']
      },
      {
        title: 'Geological Giants',
        icon: Mountain,
        content: 'Home to the solar system\'s extremes: Olympus Mons (volcano 3x Everest) and Valles Marineris (canyon stretching across the continent).',
        details: ['Olympus Mons', 'Valles Marineris', 'Tharsis Region']
      },
      {
        title: 'Search for Life',
        icon: Search,
        content: 'Curiosity and Perseverance rovers search for biosignatures in ancient lakebeds (Gale & Jezero craters). Methane spikes detected remain a geological or biological mystery.',
        details: ['Perseverance Rover', 'Sample Return Mission', 'Subsurface Water']
      },
      {
        title: 'Future Colonization',
        icon: Rocket,
        content: 'The primary target for human expansion. Using in-situ resource utilization (ISRU) to extract oxygen and fuel from CO2 and water ice is key for sustainable habitation.',
        details: ['SpaceX Starship', 'Artemis Base', 'Terraforming Concepts']
      }
    ]
  },
  jupiter: {
    id: 'jupiter',
    name: 'Jupiter',
    type: 'Gas Giant',
    image: jupiterImg,
    color: 'from-orange-300 to-yellow-600',
    sections: [
      { title: 'King of Planets', icon: Clock, content: 'Formed first, consuming most remaining gas from the nebula. Its migration shaped the asteroid belt and Mars\'s size (Grand Tack Hypothesis).', details: ['Oldest Planet', 'Massive Gravity'] },
      { title: 'Interior & Ocean', icon: Globe, content: 'Beneath the clouds lies a massive ocean of liquid metallic hydrogen, conducting electricity and generating the strongest magnetic field in the system.', details: ['Metallic Hydrogen', 'Core Unknown'] },
      { title: 'Storm Systems', icon: Wind, content: 'Cloud bands rotate in opposite directions at high speeds. The Great Red Spot is an anticyclonic storm larger than Earth, raging for 300+ years.', details: ['Great Red Spot', 'Ammonia Clouds'] },
      { title: 'The Galilean Moons', icon: Rocket, content: 'A mini solar system. Io (volcanic), Europa (subsurface ocean), Ganymede (largest moon, magnetic field), and Callisto (ancient cratered surface).', details: ['Io', 'Europa', 'Ganymede', 'Callisto'] }
    ]
  },
  saturn: {
    id: 'saturn',
    name: 'Saturn',
    type: 'Gas Giant',
    image: saturnImg,
    color: 'from-yellow-100 to-yellow-400',
    sections: [
      { title: 'The Ring System', icon: Globe, content: 'Composed of billions of ice and rock particles ranging from dust to house-sized. Kept in place by "shepherd moons" like Prometheus and Pandora.', details: ['7 Main Ring Groups', 'Roche Limit', 'Ice Particles'] },
      { title: 'Atmospheric Phenomena', icon: Wind, content: 'Features a unique hexagonal jet stream at its north pole (The Hexagon). Winds reach 1,800 km/h. Less dense than water.', details: ['North Pole Hexagon', 'Helium Rain'] },
      { title: 'Diverse Moons', icon: Rocket, content: 'Titan has a thick atmosphere and liquid methane lakes. Enceladus has geysers shooting water vapor from a subsurface ocean, a prime candidate for life.', details: ['Titan (Methane)', 'Enceladus (Geysers)', 'Mimas (Death Star)'] },
      { title: 'Cassini Legacy', icon: Search, content: 'The Cassini-Huygens mission (2004-2017) revolutionized our understanding, ending with a deliberate plunge into the atmosphere to protect the moons.', details: ['Cassini Orbiter', 'Huygens Lander'] }
    ]
  },
  uranus: {
    id: 'uranus',
    name: 'Uranus',
    type: 'Ice Giant',
    image: uranusImg,
    color: 'from-cyan-200 to-blue-300',
    sections: [
      { title: 'The Tilted World', icon: Globe, content: 'Rotates on its side (98° axial tilt), likely due to a massive collision. This creates extreme 21-year-long seasons of light and dark.', details: ['Retrograde Rotation', 'Extreme Seasons'] },
      { title: 'Ice Giant Structure', icon: Mountain, content: 'Unlike Gas Giants, it is mostly "ices" (water, methane, ammonia) over a rocky core. Methane absorbs red light, giving it a pale blue-green hue.', details: ['Water-Ammonia Mantle', 'Coldest Planet (-224°C)'] },
      { title: 'Moons & Rings', icon: Rocket, content: 'Has 27 moons named after Shakespearean characters. Miranda features Verona Rupes, the tallest cliff in the solar system (20km drop).', details: ['Miranda', 'Titania', 'Oberon', '13 Faint Rings'] },
      { title: 'Future Exploration', icon: Search, content: 'Visited only once by Voyager 2 (1986). High priority for a future NASA Orbiter/Probe mission to investigate its magnetic field and interior.', details: ['Voyager 2', 'Uranus Orbiter & Probe'] }
    ]
  },
  neptune: {
    id: 'neptune',
    name: 'Neptune',
    type: 'Ice Giant',
    image: neptuneImg,
    color: 'from-blue-600 to-indigo-700',
    sections: [
      { title: 'Mathematical Discovery', icon: Search, content: 'The only planet found by math before observation. Irregularities in Uranus\'s orbit led Le Verrier to predict its position in 1846.', details: ['Urbain Le Verrier', 'Johann Galle'] },
      { title: 'Supersonic Winds', icon: Wind, content: 'Most active atmosphere of the ice giants. Winds reach 2,100 km/h (supersonic). Features dark storms like the Great Dark Spot which appear and vanish.', details: ['Fastest Winds', 'Great Dark Spot', 'Cirrus Clouds'] },
      { title: 'Triton: The Captured King', icon: Globe, content: 'Its largest moon, Triton, orbits backward (retrograde). It is likely a captured Kuiper Belt Object (like Pluto) and has active nitrogen geysers.', details: ['Retrograde Orbit', 'Captured KBO', 'Cryovolcanism'] },
      { title: 'Deep Structure', icon: Mountain, content: 'Similar to Uranus, with a slushy mantle of water, ammonia, and methane ices. Extreme pressure may compress carbon into diamond rain deep inside.', details: ['Diamond Rain', 'Internal Heat Source'] }
    ]
  }
};

const SolarSystemExplorer = () => {
  const [selectedPlanet, setSelectedPlanet] = useState<PlanetData | null>(null);

  // Ordered list of IDs
  const planetOrder = ['sun', 'mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'];

  return (
    <div className="w-full flex flex-col items-center">
      {/* Header Section */}
      <div className="text-center mb-16 relative z-10 bg-[#0B1221]/50 backdrop-blur-md p-8 rounded-3xl border border-white/10 mx-auto max-w-3xl shadow-2xl">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 px-4 py-1 bg-blue-500/20 border border-blue-500/30 rounded-full text-[10px] font-bold uppercase tracking-widest text-blue-300">
          Interactive Module
        </div>
        <h2 className="text-4xl md:text-5xl font-['Playfair_Display'] font-bold text-white mb-4 tracking-tight drop-shadow-lg">
          Explore the Solar System
        </h2>
        <p className="text-blue-100/80 text-lg max-w-2xl mx-auto font-light leading-relaxed">
          <span className="text-sm font-bold text-blue-400 mt-4 block uppercase tracking-widest opacity-90 flex items-center justify-center gap-2">
            <Search className="w-4 h-4 animate-pulse" /> Click on any planet to uncover its story
          </span>
        </p>
      </div>

      {/* Planet Navigation Menu */}
      <div className="w-full max-w-6xl mx-auto mb-12 px-4">
        <div className="flex flex-wrap justify-center gap-3 md:gap-4">
          {planetOrder.map((planetId) => {
            const planet = planetDetails[planetId];
            return (
              <button
                key={planetId}
                onClick={() => setSelectedPlanet(planet)}
                className={`
                                group relative px-6 py-3 rounded-xl border transition-all duration-300 flex items-center gap-3 overflow-hidden
                                ${selectedPlanet?.id === planetId
                    ? `bg-gradient-to-r ${planet.color} border-transparent text-white shadow-[0_0_20px_rgba(255,255,255,0.3)] scale-105`
                    : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20 text-gray-300'}
                            `}
              >
                {/* Hover Glow */}
                <div className={`absolute inset-0 bg-gradient-to-r ${planet.color} opacity-0 group-hover:opacity-10 transition-opacity`} />

                {/* Dot Indicator */}
                <div className={`w-2 h-2 rounded-full bg-gradient-to-r ${planet.color} shadow-sm`} />

                <span className="font-bold text-sm tracking-wide uppercase font-['Montserrat']">{planet.name}</span>

                {selectedPlanet?.id === planetId && (
                  <ChevronRight className="w-4 h-4 ml-1 animate-bounce-x" />
                )}
              </button>
            )
          })}
        </div>
      </div>

      {/* Solar System Viz */}
      <div className="relative mb-12 scale-75 md:scale-100 opacity-80 pointer-events-none md:pointer-events-auto">
        {/* Disable pointer events on visualization on mobile if it interferes, but kept for desktop */}
        <StyledWrapper>
          <div className="solar-system">
            <div className="sun" onClick={() => setSelectedPlanet(planetDetails.sun)}>
              <div className="corona" />
            </div>

            <div className="orbit mercury-orbit">
              <div
                className="planet mercury cursor-pointer hover:scale-150 transition-transform"
                onClick={() => setSelectedPlanet(planetDetails.mercury)}
              />
            </div>

            <div className="orbit venus-orbit">
              <div
                className="planet venus cursor-pointer hover:scale-150 transition-transform"
                onClick={() => setSelectedPlanet(planetDetails.venus)}
              />
            </div>

            <div className="orbit earth-orbit">
              <div
                className="planet earth cursor-pointer hover:scale-150 transition-transform"
                onClick={() => setSelectedPlanet(planetDetails.earth)}
              >
                <div className="moon" />
              </div>
            </div>

            <div className="orbit mars-orbit">
              <div
                className="planet mars cursor-pointer hover:scale-150 transition-transform"
                onClick={() => setSelectedPlanet(planetDetails.mars)}
              />
            </div>

            <div className="stars">
              {[...Array(5)].map((_, i) => <div key={i} className={`star star-${i + 1}`} />)}
            </div>
          </div>
        </StyledWrapper>
      </div>

      {/* Planet Detail Modal */}
      <AnimatePresence>
        {selectedPlanet && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8 bg-black/90 backdrop-blur-md"
            onClick={() => setSelectedPlanet(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-[#0B1221] w-full max-w-6xl max-h-[90vh] rounded-[2rem] border border-white/10 shadow-2xl overflow-hidden flex flex-col md:flex-row relative"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close Button */}
              <button
                onClick={() => setSelectedPlanet(null)}
                className="absolute top-6 right-6 z-30 p-2 bg-black/50 hover:bg-white/20 rounded-full text-white transition-colors backdrop-blur-sm border border-white/10"
              >
                <X className="w-6 h-6" />
              </button>

              {/* Left Column: Visuals */}
              <div className="w-full md:w-5/12 relative flex flex-col bg-black">
                <div className="absolute inset-0">
                  <img
                    src={selectedPlanet.image}
                    alt={selectedPlanet.name}
                    className="w-full h-full object-cover opacity-80"
                  />
                  <div className={`absolute inset-0 bg-gradient-to-t from-[#0B1221] via-transparent to-transparent`} />
                  <div className={`absolute inset-0 bg-gradient-to-r from-transparent to-[#0B1221]/80 md:to-[#0B1221]`} />
                </div>

                <div className="relative z-10 p-8 md:p-12 h-full flex flex-col justify-end">
                  <div className="mb-auto pt-4">
                    <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gradient-to-r ${selectedPlanet.color} bg-opacity-20 border border-white/20 backdrop-blur-md`}>
                      <Globe className="w-3 h-3 text-white" />
                      <span className="text-[10px] font-bold uppercase tracking-widest text-white">{selectedPlanet.type}</span>
                    </div>
                  </div>

                  <h2 className="text-6xl md:text-7xl font-['Playfair_Display'] font-bold text-white mb-2 tracking-tight">
                    {selectedPlanet.name}
                  </h2>
                  <div className={`h-1.5 w-24 bg-gradient-to-r ${selectedPlanet.color} rounded-full mb-6`} />

                  <p className="text-white/60 text-sm md:text-base leading-relaxed max-w-sm">
                    Discover the mysteries of {selectedPlanet.name}, from its chaotic origins to its celestial future.
                  </p>
                </div>
              </div>

              {/* Right Column: Info */}
              <div className="w-full md:w-7/12 p-6 md:p-12 overflow-y-auto custom-scrollbar bg-[#0B1221]">
                <div className="space-y-8">
                  <div className="flex items-center gap-4 mb-2">
                    <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
                      <Info className="w-6 h-6 text-blue-400" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white">Planetary Analysis</h3>
                      <p className="text-xs text-gray-500 uppercase tracking-widest">Classified Data</p>
                    </div>
                  </div>

                  <div className="grid gap-4">
                    {selectedPlanet.sections.map((section, idx) => (
                      <motion.div
                        key={idx}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        className="bg-white/[0.03] border border-white/5 rounded-2xl p-6 hover:bg-white/[0.06] hover:border-white/10 transition-all group"
                      >
                        <div className="flex gap-5">
                          <div className={`flex-shrink-0 w-12 h-12 rounded-2xl flex items-center justify-center bg-gradient-to-br ${selectedPlanet.color} bg-opacity-10 text-white shadow-lg`}>
                            <section.icon className="w-5 h-5 opacity-90" />
                          </div>
                          <div className="flex-1">
                            <h4 className="text-lg font-bold text-white mb-2 font-['Playfair_Display'] group-hover:text-blue-200 transition-colors">{section.title}</h4>
                            <p className="text-gray-400 text-sm leading-relaxed">{section.content}</p>
                            {section.details && (
                              <div className="mt-4 flex flex-wrap gap-2">
                                {section.details.map((detail, di) => (
                                  <span key={di} className="text-[10px] font-bold text-gray-500 bg-black/30 px-2 py-1 rounded border border-white/5">
                                    {detail}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
            .custom-scrollbar::-webkit-scrollbar {
                width: 6px;
            }
            .custom-scrollbar::-webkit-scrollbar-track {
                background: rgba(255, 255, 255, 0.05);
            }
            .custom-scrollbar::-webkit-scrollbar-thumb {
                background: rgba(255, 255, 255, 0.2);
                border-radius: 10px;
            }
            .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                background: rgba(255, 255, 255, 0.3);
            }
            .animate-bounce-x {
                animation: bounce-x 1s infinite;
            }
            @keyframes bounce-x {
                0%, 100% { transform: translateX(0); }
                50% { transform: translateX(25%); }
            }
        `}</style>
    </div>
  );
}

const StyledWrapper = styled.div`
  /* Added hover effects for entire system or specific parts if needed */
  
  .solar-system {
    position: relative;
    width: 20rem;
    height: 20rem;
    display: flex;
    justify-content: center;
    align-items: center;
    margin: 4rem auto;
    transform-style: preserve-3d;
  }

  .sun {
    position: absolute;
    width: 5rem;
    height: 5rem;
    border-radius: 50%;
    background: linear-gradient(to bottom right, #f59e0b, #ea580c, #dc2626);
    animation: pulse 2s ease-in-out infinite;
    box-shadow: 0 0 60px rgba(255, 165, 0, 0.5);
    z-index: 10;
    cursor: pointer;
    transition: all 0.3s ease;
  }
  .sun:hover {
      transform: scale(1.1);
      box-shadow: 0 0 80px rgba(255, 165, 0, 0.8);
  }

  .sun::before {
    content: "";
    position: absolute;
    inset: -2px;
    border-radius: 50%;
    background: linear-gradient(
      to bottom right,
      rgba(255, 236, 153, 0.2),
      rgba(220, 38, 38, 0.2)
    );
    animation: spin 3s linear infinite;
  }

  .corona {
    position: absolute;
    inset: -1rem;
    border-radius: 50%;
    background: linear-gradient(
      to bottom right,
      rgba(245, 158, 11, 0.2),
      rgba(220, 38, 38, 0.2)
    );
    filter: blur(8px);
    animation: pulse 2s ease-in-out infinite;
  }

  /* Orbity */
  .orbit {
    position: absolute;
    border-radius: 50%;
    border: 1px solid rgba(255, 255, 255, 0.1);
    display: flex;
    justify-content: center;
    align-items: center;
    transition: border-color 0.3s;
  }
  .orbit:hover {
      border-color: rgba(255, 255, 255, 0.3);
  }

  .mercury-orbit {
    width: 8rem;
    height: 8rem;
    z-index: 9;
  }

  .venus-orbit {
    width: 11rem;
    height: 11rem;
    z-index: 8;
  }

  .earth-orbit {
    width: 14rem;
    height: 14rem;
    z-index: 7;
  }

  .mars-orbit {
    width: 18rem;
    height: 18rem;
    z-index: 6;
  }

  /* Planety */
  .planet {
    position: absolute;
    border-radius: 50%;
    z-index: 10;
    cursor: pointer;
  }
  
  .mercury {
    width: 0.75rem;
    height: 0.75rem;
    background: linear-gradient(to bottom right, #d1d5db, #9ca3af);
    box-shadow: 0 0 15px rgba(156, 163, 175, 0.5);
    --orbit-width: 8rem;
    animation: orbit 4s linear infinite;
  }
  .mercury:hover { box-shadow: 0 0 25px rgba(156, 163, 175, 0.8); }

  .venus {
    width: 1rem;
    height: 1rem;
    background: linear-gradient(to bottom right, #fef3c7, #fcd34d);
    box-shadow: 0 0 15px rgba(252, 211, 77, 0.5);
    --orbit-width: 11rem;
    animation: orbit 6s linear infinite;
  }
  .venus:hover { box-shadow: 0 0 25px rgba(252, 211, 77, 0.8); }

  .earth {
    width: 1.25rem;
    height: 1.25rem;
    background: linear-gradient(to bottom right, #60a5fa, #34d399);
    box-shadow: 0 0 15px rgba(96, 165, 250, 0.5);
    --orbit-width: 14rem;
    animation: orbit 8s linear infinite;
  }
  .earth:hover { box-shadow: 0 0 25px rgba(96, 165, 250, 0.8); }

  .moon {
    position: absolute;
    left: 50%;
    top: 50%;
    width: 0.5rem;
    height: 0.5rem;
    border-radius: 50%;
    background: #d1d5db;
    box-shadow: inset 0 0 4px rgba(156, 163, 175, 0.5);
    animation: orbit 2s linear infinite;
    pointer-events: none;
  }

  .mars {
    width: 1rem;
    height: 1rem;
    background: linear-gradient(to bottom right, #f87171, #dc2626);
    box-shadow: 0 0 15px rgba(220, 38, 38, 0.5);
    --orbit-width: 18rem;
    animation: orbit 10s linear infinite;
  }
  .mars:hover { box-shadow: 0 0 25px rgba(220, 38, 38, 0.8); }

  /* ISS */
  .iss {
    position: absolute;
    width: 0.6rem;
    height: 0.3rem;
    background: #e5e7eb;
    border-radius: 2px;
    box-shadow: 0 0 10px rgba(255, 255, 255, 0.5);
    z-index: 3;
    --iss-orbit: 7.5rem;
    animation: iss-orbit 5s linear infinite;
    pointer-events: none;
  }

  .iss-panels {
    position: absolute;
    left: 50%;
    top: 50%;
    width: 1.2rem;
    height: 0.15rem;
    background: linear-gradient(to right, #60a5fa, #93c5fd);
    transform: translate(-50%, -50%);
    box-shadow: 0 0 5px rgba(96, 165, 250, 0.5);
  }

  .iss::after {
    content: "";
    position: absolute;
    inset: -1px;
    background: white;
    border-radius: 2px;
    opacity: 0;
    animation: iss-flare 1.5s linear infinite;
  }

  /* Gwiazdy */
  .stars {
    position: absolute;
    inset: -2.5rem;
    z-index: 1;
    pointer-events: none;
  }

  .star {
    position: absolute;
    width: 0.25rem;
    height: 0.25rem;
    background: white;
    border-radius: 50%;
  }

  .star-1 {
    top: 25%;
    left: 25%;
    animation: ping 2s ease-in-out infinite;
  }
  .star-2 {
    top: 75%;
    left: 33%;
    animation: ping 3s ease-in-out infinite 0.5s;
  }
  .star-3 {
    top: 33%;
    right: 25%;
    animation: ping 2.5s ease-in-out infinite 0.7s;
  }
  .star-4 {
    bottom: 25%;
    right: 33%;
    animation: ping 2.7s ease-in-out infinite 0.3s;
  }
  .star-5 {
    top: 50%;
    right: 50%;
    animation: ping 2.3s ease-in-out infinite 0.8s;
  }

  /* Animacje */
  @keyframes orbit {
    from {
      transform: rotate(0deg) translateX(calc(var(--orbit-width) / 2))
        rotate(0deg);
    }
    to {
      transform: rotate(360deg) translateX(calc(var(--orbit-width) / 2))
        rotate(-360deg);
    }
  }

  @keyframes iss-orbit {
    from {
      transform: rotate(0deg) translateX(var(--iss-orbit)) rotate(0deg);
    }
    to {
      transform: rotate(360deg) translateX(var(--iss-orbit)) rotate(-360deg);
    }
  }

  @keyframes iss-tilt {
    0%,
    100% {
      transform: rotate(-15deg);
    }
    50% {
      transform: rotate(15deg);
    }
  }

  @keyframes iss-flare {
    0%,
    100% {
      opacity: 0;
    }
    50% {
      opacity: 0.3;
    }
  }

  @keyframes pulse {
    50% {
      opacity: 0.8;
    }
  }

  @keyframes ping {
    75%,
    100% {
      transform: scale(2);
      opacity: 0;
    }
  }

  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }`;

export default SolarSystemExplorer;

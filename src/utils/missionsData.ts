

// --- Local Asset Imports (Strictly Use These for Best Performance/Offline) ---
import luna2Img from '../assets/luna2.png';
import mariner4Img from '../assets/mariner4.png';
import mars3Img from '../assets/mars3.png';
import pioneer10Img from '../assets/pioneer10.png';
import skylabImg from '../assets/skylab.png';
import viking1Img from '../assets/viking1.png';
import voyager2Img from '../assets/voyager2.png';
import mirImg from '../assets/mir.png';
import galileoImg from '../assets/galileo.png';
import cassiniImg from '../assets/cassini_new.jpg';
import rosettaImg from '../assets/rosetta.png';
import newHorizonsImg from '../assets/new_horizons.png';
import chandrayaan1Img from '../assets/chandrayaan1.png';
import curiosityImg from '../assets/curiosity.png';
import mangalyaanImg from '../assets/mangalyaan.png';
import chandrayaan2Img from '../assets/chandrayaan2.png';
import chandrayaan3Img from '../assets/chandrayaan3.png';
import hubbleImg from '../assets/hubble.png';
import issImg from '../assets/iss_new.jpg';
import perseveranceImg from '../assets/perseverance.png';
import tiangongImg from '../assets/tiangong.png';
import jwstImg from '../assets/jwst_mirror.jpg';
import adityaImg from '../assets/aditya_l1.png';

export interface Mission {
    id: string;
    name: string;
    agency: string;
    date: string;
    status: 'Completed' | 'Active' | 'Upcoming';
    summary: string;
    details: string;
    milestones: { date: string; title: string }[];
    image: string;
    destination: string;
    launchSite: string;
}

export const missions: Mission[] = [
    // --- HISTORICAL (Completed) ---
    {
        id: 'sputnik-1',
        name: 'Sputnik 1',
        agency: 'USSR',
        date: '1957-10-04',
        status: 'Completed',
        summary: 'First artificial satellite.',
        details: 'Sputnik 1 was the first artificial Earth satellite launched into an elliptical low Earth orbit on 4 October 1957. It was a 58 cm diameter polished metal sphere, with four external radio antennas to broadcast radio pulses. It successfully orbited for three weeks before its batteries died.',
        milestones: [
            { date: '1957-10-04', title: 'Historic Launch' },
            { date: '1957-10-26', title: 'Batteries Depleted' },
            { date: '1958-01-04', title: 'Atmo Re-entry' }
        ],
        image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/be/Sputnik_asm.jpg/800px-Sputnik_asm.jpg',
        destination: 'Low Earth Orbit (LEO)',
        launchSite: 'Baikonur Cosmodrome, Site 1/5'
    },
    {
        id: 'luna-2',
        name: 'Luna 2',
        agency: 'USSR',
        date: '1959-09-12',
        status: 'Completed',
        summary: 'First human object on Moon.',
        details: 'The first spacecraft to reach the surface of the Moon, impacting near the Aristillus, Archimedes, and Autolycus craters.',
        milestones: [{ date: '1959-09-14', title: 'Lunar Impact' }],
        image: luna2Img,
        destination: 'Lunar Surface (Impact)',
        launchSite: 'Baikonur Cosmodrome, Site 1/5'
    },
    {
        id: 'vostok-1',
        name: 'Vostok 1',
        agency: 'USSR',
        date: '1961-04-12',
        status: 'Completed',
        summary: 'First human in space.',
        details: 'Yuri Gagarin became the first human to journey into outer space, orbiting the Earth once on April 12, 1961.',
        milestones: [{ date: '1961-04-12', title: 'Historic Flight' }],
        image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/df/Vostok_spacecraft.jpg/800px-Vostok_spacecraft.jpg',
        destination: 'Low Earth Orbit (LEO)',
        launchSite: 'Baikonur Cosmodrome, Site 1/5'
    },
    {
        id: 'mariner-4',
        name: 'Mariner 4',
        agency: 'NASA',
        date: '1964-11-28',
        status: 'Completed',
        summary: 'First successful Mars flyby.',
        details: 'First close-up images of another planet (Mars) returned to Earth.',
        milestones: [{ date: '1965-07-14', title: 'Mars Flyby' }],
        image: mariner4Img,
        destination: 'Mars (Flyby)',
        launchSite: 'Cape Canaveral, LC-12'
    },
    {
        id: 'apollo-11',
        name: 'Apollo 11',
        agency: 'NASA',
        date: '1969-07-16',
        status: 'Completed',
        summary: 'First humans on the Moon.',
        details: 'Neil Armstrong and Buzz Aldrin became the first humans to walk on the lunar surface on July 20, 1969. The mission was a major victory for the US in the Space Race and fulfilled a national goal proposed in 1961 by President John F. Kennedy.',
        milestones: [
            { date: '1969-07-16', title: 'Launch (Saturn V)' },
            { date: '1969-07-20', title: 'Lunar Landing' },
            { date: '1969-07-21', title: 'First Steps' },
            { date: '1969-07-24', title: 'Pacific Splashdown' }
        ],
        image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/dd/Buzz_Aldrin_on_the_Moon.jpg/600px-Buzz_Aldrin_on_the_Moon.jpg', // Specific Buzz Aldrin on Moon
        destination: 'Lunar Surface (Mare Tranquillitatis)',
        launchSite: 'Kennedy Space Center, LC-39A'
    },
    {
        id: 'mars-3',
        name: 'Mars 3',
        agency: 'USSR',
        date: '1971-12-02',
        status: 'Completed',
        summary: 'First soft landing on Mars.',
        details: 'The Mars 3 lander was the first spacecraft to survive a soft landing on the Martian surface.',
        milestones: [{ date: '1971-12-02', title: 'Landing' }],
        image: mars3Img,
        destination: 'Mars Surface',
        launchSite: 'Baikonur Cosmodrome, Site 81/23'
    },
    {
        id: 'pioneer-10',
        name: 'Pioneer 10',
        agency: 'NASA',
        date: '1972-03-03',
        status: 'Completed',
        summary: 'Asteroid Belt Pioneer.',
        details: 'First spacecraft to travel through the asteroid belt and make direct observations of Jupiter.',
        milestones: [{ date: '1973-12-04', title: 'Jupiter Encounter' }],
        image: pioneer10Img,
        destination: 'Deep Space (Solar Escape)',
        launchSite: 'Cape Canaveral, LC-36A'
    },
    {
        id: 'skylab',
        name: 'Skylab',
        agency: 'NASA',
        date: '1973-05-14',
        status: 'Completed',
        summary: 'First US space station.',
        details: 'Skylab was the first United States space station, orbiting Earth from 1973 to 1979.',
        milestones: [{ date: '1973-05-14', title: 'Launch' }],
        image: skylabImg,
        destination: 'Low Earth Orbit (LEO)',
        launchSite: 'Kennedy Space Center, LC-39A'
    },
    {
        id: 'viking-1',
        name: 'Viking 1',
        agency: 'NASA',
        date: '1975-08-20',
        status: 'Completed',
        summary: 'Mars Lander Pioneer.',
        details: 'First spacecraft to successfully land on Mars and complete its mission, providing the first high-res color photos of the surface.',
        milestones: [{ date: '1976-07-20', title: 'Mars Landing' }],
        image: viking1Img,
        destination: 'Mars Surface (Chryse Planitia)',
        launchSite: 'Cape Canaveral, LC-41'
    },
    {
        id: 'voyager-2-hist',
        name: 'Voyager 2',
        agency: 'NASA',
        date: '1977-08-20',
        status: 'Completed',
        summary: 'The Grand Tour.',
        details: 'Only spacecraft to visit Jupiter, Saturn, Uranus, and Neptune.',
        milestones: [{ date: '1989-08-25', title: 'Neptune Flyby' }],
        image: voyager2Img,
        destination: 'Interstellar Space',
        launchSite: 'Cape Canaveral, LC-41'
    },
    {
        id: 'mir',
        name: 'Mir',
        agency: 'USSR/Russia',
        date: '1986-02-19',
        status: 'Completed',
        summary: 'Iconic Russian space station.',
        details: 'The first modular space station, occupied for 10 years by permanent crews.',
        milestones: [{ date: '2001-03-23', title: 'Deorbit' }],
        image: mirImg,
        destination: 'Low Earth Orbit (LEO)',
        launchSite: 'Baikonur Cosmodrome, Site 200/39'
    },
    {
        id: 'galileo-hist',
        name: 'Galileo',
        agency: 'NASA',
        date: '1989-10-18',
        status: 'Completed',
        summary: 'Jupiter Orbiter.',
        details: 'Studied Jupiter and its moons in detail, and carried a probe that directly sampled the Jovian atmosphere.',
        milestones: [{ date: '1995-12-07', title: 'Jupiter Arrival' }],
        image: galileoImg,
        destination: 'Jupiter Orbit',
        launchSite: 'Kennedy Space Center, STS-34 (Atlantis)'
    },
    {
        id: 'cassini',
        name: 'Cassini-Huygens',
        agency: 'NASA/ESA',
        date: '1997-10-15',
        status: 'Completed',
        summary: 'Saturn and Titan explorer.',
        details: 'Cassini orbited Saturn for 13 years, providing incredible data on its rings and moons. It also delivered the Huygens probe to Titan, making the first landing in the outer solar system.',
        milestones: [
            { date: '1997-10-15', title: 'Launch' },
            { date: '2004-07-01', title: 'Saturn Arrival' },
            { date: '2005-01-14', title: 'Titan Landing' },
            { date: '2017-09-15', title: 'Grand Finale' }
        ],
        image: cassiniImg,
        destination: 'Saturn Orbit',
        launchSite: 'Cape Canaveral, LC-40'
    },
    {
        id: 'rosetta-hist',
        name: 'Rosetta',
        agency: 'ESA',
        date: '2004-03-02',
        status: 'Completed',
        summary: 'Comet Chaser.',
        details: 'The first mission to orbit a comet nuclei and land a probe (Philae) on its surface.',
        milestones: [{ date: '2014-11-12', title: 'Philae Landing' }],
        image: rosettaImg,
        destination: 'Comet 67P/Churyumov-Gerasimenko',
        launchSite: 'Guiana Space Centre, ELA-3'
    },
    {
        id: 'new-horizons-hist',
        name: 'New Horizons',
        agency: 'NASA',
        date: '2006-01-19',
        status: 'Completed',
        summary: 'Pluto and Beyond.',
        details: 'Conducted the first flyby of Pluto and its moons, revealing a complex and geologically active world.',
        milestones: [{ date: '2015-07-14', title: 'Pluto Flyby' }],
        image: newHorizonsImg,
        destination: 'Pluto & Kuiper Belt',
        launchSite: 'Cape Canaveral, LC-41'
    },
    {
        id: 'chandrayaan-1',
        name: 'Chandrayaan-1',
        agency: 'ISRO',
        date: '2008-10-22',
        status: 'Completed',
        summary: 'India\'s first Moon mission.',
        details: 'Confirmed the presence of water molecules on the lunar surface.',
        milestones: [{ date: '2008-11-14', title: 'Moon Impact Probe' }],
        image: chandrayaan1Img,
        destination: 'Lunar Orbit',
        launchSite: 'Satish Dhawan Space Centre, Second Launch Pad'
    },
    {
        id: 'curiosity-hist',
        name: 'Curiosity Rover',
        agency: 'NASA',
        date: '2011-11-26',
        status: 'Completed',
        summary: 'Mars Science Lab.',
        details: 'A car-sized rover exploring Gale Crater on Mars to search for signs of past habitability.',
        milestones: [{ date: '2012-08-06', title: 'Mars Landing' }],
        image: curiosityImg,
        destination: 'Mars Surface (Gale Crater)',
        launchSite: 'Cape Canaveral, LC-41'
    },
    {
        id: 'mom-mangalyaan',
        name: 'Mangalyaan (MOM)',
        agency: 'ISRO',
        date: '2013-11-05',
        status: 'Completed',
        summary: 'India\'s first Mars mission.',
        details: 'India became the first nation to reach Mars orbit on its first attempt.',
        milestones: [{ date: '2014-09-24', title: 'Mars Orbit Insertion' }],
        image: mangalyaanImg,
        destination: 'Mars Orbit',
        launchSite: 'Satish Dhawan Space Centre, First Launch Pad'
    },
    {
        id: 'chandrayaan-2',
        name: 'Chandrayaan-2',
        agency: 'ISRO',
        date: '2019-07-22',
        status: 'Completed',
        summary: 'India\'s second Moon mission.',
        details: 'Comprised of an orbiter, lander (Vikram), and rover (Pragyan). The orbiter remains active.',
        milestones: [{ date: '2019-09-06', title: 'Lunar Arrival' }],
        image: chandrayaan2Img,
        destination: 'Lunar Orbit',
        launchSite: 'Satish Dhawan Space Centre, Second Launch Pad'
    },
    {
        id: 'dart-hist',
        name: 'DART',
        agency: 'NASA',
        date: '2021-11-24',
        status: 'Completed',
        summary: 'Planetary Defense Test.',
        details: 'The Double Asteroid Redirection Test (DART) was a NASA mission designed to test a method of planetary defense against near-Earth objects (NEOs). It successfully changed the orbit of the asteroid moonlet Dimorphos through kinetic impact.',
        milestones: [
            { date: '2021-11-24', title: 'Launch' },
            { date: '2022-09-26', title: 'Asteroid Impact' }
        ],
        image: 'https://upload.wikimedia.org/wikipedia/commons/2/25/DART_Spacecraft_Illustration_%28cropped%29.jpg', // DART Illustration
        destination: 'Didymos System (Impact)',
        launchSite: 'Vandenberg Space Force Base, SLC-4E'
    },
    {
        id: 'chandrayaan-3',
        name: 'Chandrayaan-3',
        agency: 'ISRO',
        date: '2023-07-14',
        status: 'Completed',
        summary: 'Lunar South Pole Landing.',
        details: 'India became the first country to land near the lunar south pole.',
        milestones: [{ date: '2023-08-23', title: 'Historic Landing' }],
        image: chandrayaan3Img,
        destination: 'Lunar Surface (South Pole)',
        launchSite: 'Satish Dhawan Space Centre, Second Launch Pad'
    },

    // --- PRESENT (Active) ---
    {
        id: 'voyager-1-act',
        name: 'Voyager 1',
        agency: 'NASA',
        date: '1977-09-05',
        status: 'Active',
        summary: 'Interstellar Messenger.',
        details: 'Launched in 1977, Voyager 1 is our furthest human-made object. In 2012, it became the first spacecraft to enter interstellar space. It continues to send telemetry from 14 billion miles away.',
        milestones: [
            { date: '1979-03-05', title: 'Jupiter Flyby' },
            { date: '1980-11-12', title: 'Saturn Flyby' },
            { date: '2012-08-25', title: 'Interstellar Border' }
        ],
        image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d2/Voyager.jpg/800px-Voyager.jpg',
        destination: 'Interstellar Space',
        launchSite: 'Cape Canaveral, LC-41'
    },
    {
        id: 'hubble',
        name: 'Hubble Telescope',
        agency: 'NASA/ESA',
        date: '1990-04-24',
        status: 'Active',
        summary: 'Observing the deep universe.',
        details: 'Continues to provide stunning images of galaxies, nebulae, and early stars.',
        milestones: [{ date: '1990-04-24', title: 'Deployment' }],
        image: hubbleImg,
        destination: 'Low Earth Orbit (LEO)',
        launchSite: 'Kennedy Space Center, STS-31 (Discovery)'
    },
    {
        id: 'iss',
        name: 'ISS',
        agency: 'International',
        date: '1998-11-20',
        status: 'Active',
        summary: 'Collaborative space lab.',
        details: 'The International Space Station is a modular space station in low Earth orbit. It is a multinational collaborative project involving five participating space agencies: NASA, Roscosmos, JAXA, ESA, and CSA.',
        milestones: [
            { date: '1998-11-20', title: 'Zarya Launch' },
            { date: '2000-11-02', title: 'First Long-Term Crew' },
            { date: '2011-02-24', title: 'Assembly Complete' }
        ],
        image: issImg,
        destination: 'Low Earth Orbit (LEO)',
        launchSite: 'Baikonur & Kennedy (Assembly)'
    },
    {
        id: 'parker-solar-act',
        name: 'Parker Solar Probe',
        agency: 'NASA',
        date: '2018-08-12',
        status: 'Active',
        summary: 'Touching the Sun.',
        details: 'The Parker Solar Probe is a NASA spacecraft launched in 2018 with the mission of repeatedly probing and making observations of the outer corona of the Sun.',
        milestones: [
            { date: '2018-10-29', title: 'Closest Object to Sun' },
            { date: '2021-04-28', title: 'Entered Solar Corona' }
        ],
        image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e8/Parker_Solar_Probe_spacecraft_model.png/800px-Parker_Solar_Probe_spacecraft_model.png', // Parker Model
        destination: 'Solar Orbit (Corona)',
        launchSite: 'Cape Canaveral, SLC-37B'
    },
    {
        id: 'perseverance-act',
        name: 'Perseverance Rover',
        agency: 'NASA',
        date: '2020-07-30',
        status: 'Active',
        summary: 'Seeking Life on Mars.',
        details: 'Searching for signs of ancient life and collecting rock and soil samples for future return to Earth.',
        milestones: [{ date: '2021-02-18', title: 'Jezero Landing' }],
        image: perseveranceImg,
        destination: 'Mars Surface (Jezero Crater)',
        launchSite: 'Cape Canaveral, SLC-41'
    },
    {
        id: 'tiangong',
        name: 'Tiangong Station',
        agency: 'CMSA',
        date: '2021-04-29',
        status: 'Active',
        summary: 'China\'s modular station.',
        details: 'Permanently crewed space station in low Earth orbit.',
        milestones: [{ date: '2022-11-30', title: 'Completion' }],
        image: tiangongImg,
        destination: 'Low Earth Orbit (LEO)',
        launchSite: 'Wenchang Spacecraft Launch Site'
    },
    {
        id: 'jwst',
        name: 'James Webb (JWST)',
        agency: 'NASA/ESA/CSA',
        date: '2021-12-25',
        status: 'Active',
        summary: 'Infrared space observatory.',
        details: 'Peering back to the first galaxies after the Big Bang.',
        milestones: [{ date: '2022-07-12', title: 'First Images' }],
        image: jwstImg,
        destination: 'Sun-Earth L2 Lagrange Point',
        launchSite: 'Guiana Space Centre, ELA-3'
    },
    {
        id: 'lucy-act',
        name: 'Lucy',
        agency: 'NASA',
        date: '2021-10-16',
        status: 'Active',
        summary: 'Trojan Asteroid Scout.',
        details: 'Lucy is a NASA space probe on a twelve-year journey to eight different asteroids, visiting a main belt asteroid and seven Jupiter trojans.',
        milestones: [
            { date: '2023-11-01', title: 'Dinkinesh Flyby' },
            { date: '2025-04-20', title: 'Donaldjohanson Flyby' }
        ],
        image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/ca/Lucy_spacecraft_model_2.png/800px-Lucy_spacecraft_model_2.png', // Lucy Model
        destination: 'Jupiter Trojan Asteroids',
        launchSite: 'Cape Canaveral, SLC-41'
    },
    {
        id: 'aditya-l1',
        name: 'Aditya-L1',
        agency: 'ISRO',
        date: '2023-09-02',
        status: 'Active',
        summary: 'India\'s solar mission.',
        details: 'Observing the Sun\'s corona and heliosphere from the L1 point.',
        milestones: [{ date: '2024-01-06', title: 'Halo Orbit Insertion' }],
        image: adityaImg,
        destination: 'Sun-Earth L1 Lagrange Point',
        launchSite: 'Satish Dhawan Space Centre, Second Launch Pad'
    }
];

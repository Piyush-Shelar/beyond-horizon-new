import { Mission } from './missionsData';

// Using free LL (Launcher Library) 2.2.0 API from The Space Devs
const BASE_URL = import.meta.env.VITE_SPACEDEVS_API_URL || 'https://ll.thespacedevs.com/2.2.0';

interface LaunchResponse {
    results: {
        id: string;
        name: string;
        status: { name: string; abbrev: string };
        net: string;
        launch_service_provider: { name: string; type: string };
        mission: { description: string; type: string } | null;
        image: string | null;
        pad: { location: { name: string } };
    }[];
}

// Fallback API for Development (often has separate rate limits)
const DEV_API_URL = 'https://lldev.thespacedevs.com/2.2.0';
const SPACEX_API_URL = 'https://api.spacexdata.com/v5/launches/upcoming';

// Smart Image Mapper: Ensures accurate visuals even if API lacks a specific photo
const getSmartFallbackImage = (name: string, agency: string): string => {
    const n = name.toLowerCase();
    const a = agency.toLowerCase();

    // 1. Specific Mission Types (Priority)
    if (n.includes('crew') || n.includes('astronaut')) return 'https://images.unsplash.com/photo-1541873676-a18131494184?q=80&w=2000&auto=format&fit=crop'; // Astronaut/Crew
    if (n.includes('starlink')) return 'https://images.unsplash.com/photo-1516849841032-87cbac4d88f7?q=80&w=2000&auto=format&fit=crop'; // Satellite swarm/F9
    if (n.includes('gps') || n.includes('satellite') || n.includes('communications')) return 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?q=80&w=2000&auto=format&fit=crop'; // Space sat
    if (n.includes('progress') || n.includes('cargo') || n.includes('resupply')) return 'https://images.unsplash.com/photo-1454789548928-9efd52dc4031?q=80&w=2000&auto=format&fit=crop'; // Docking/Cargo

    // 2. Heavy Lift / Iconic Rockets
    if (n.includes('falcon heavy')) return 'https://images.unsplash.com/photo-1517976384346-3136801d605d?q=80&w=2000&auto=format&fit=crop';
    if (n.includes('starship')) return 'https://images.unsplash.com/photo-1628126235206-5260b9ea6441?q=80&w=2000&auto=format&fit=crop';
    if (n.includes('sls') || n.includes('artemis')) return 'https://images.unsplash.com/photo-1541873676-a18131494184?q=80&w=2000&auto=format&fit=crop';

    // 3. Provider/Agency Profiles
    if (n.includes('falcon 9') || a.includes('spacex')) return 'https://images.unsplash.com/photo-1517976487492-5750f3195933?q=80&w=2000&auto=format&fit=crop';
    if (n.includes('electron') || a.includes('rocket lab')) return 'https://images.unsplash.com/photo-1516849841032-87cbac4d88f7?q=80&w=2000&auto=format&fit=crop';
    if (a.includes('china') || n.includes('long march') || n.includes('dragon')) return 'https://images.unsplash.com/photo-1518364538800-6bae3c2db0f2?q=80&w=2000&auto=format&fit=crop';
    if (a.includes('russian') || a.includes('roscosmos') || n.includes('soyuz') || n.includes('proton')) return 'https://images.unsplash.com/photo-1457364559154-aa2644600ebb?q=80&w=2000&auto=format&fit=crop';
    if (a.includes('esa') || n.includes('ariane')) return 'https://images.unsplash.com/photo-1541185933-710f50033e42?q=80&w=2000&auto=format&fit=crop';
    if (a.includes('isro') || a.includes('india')) return 'https://images.unsplash.com/photo-1517976487492-5750f3195933?q=80&w=2000&auto=format&fit=crop';
    if (n.includes('vulcan') || a.includes('united launch') || a.includes('ula')) return 'https://images.unsplash.com/photo-1457364559154-aa2644600ebb?q=80&w=2000&auto=format&fit=crop';

    // Default High-Quality Space Background
    return 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?q=80&w=2000&auto=format&fit=crop';
};

const mapLaunchToMission = (launch: any, statusOverride?: 'Completed' | 'Active' | 'Upcoming'): Mission => {
    // Determine status if not overridden
    let status = statusOverride;
    if (!status) {
        if (launch.status.abbrev === 'Success') status = 'Completed';
        else if (launch.status.abbrev === 'Go') status = 'Upcoming';
        else status = 'Upcoming'; // Default fallback
    }

    // Use API image if available and looks valid, otherwise use Smart Fallback
    let image = launch.image;
    // Overriding generic API placeholders or restricted domains (like wikimedia which often blocks hotlinking)
    if (!image || image.includes('placeholder') || image.includes('default') || image.includes('wikimedia') || image.includes('static')) {
        image = getSmartFallbackImage(launch.name, launch.launch_service_provider?.name || '');
    }

    return {
        id: launch.id,
        name: launch.name,
        agency: launch.launch_service_provider?.name || 'Unknown',
        date: launch.net,
        status: status as any,
        summary: launch.mission?.description?.substring(0, 120) + '...' || `Launch from ${launch.pad?.location?.name || 'Unknown Pad'}`,
        details: launch.mission?.description || `A launch vehicle operation by ${launch.launch_service_provider?.name}.`,
        milestones: [
            { date: launch.net, title: 'Launch Time (NET)' }
        ],
        image: image,
        destination: launch.mission?.orbit?.name || 'Low Earth Orbit',
        launchSite: launch.pad?.location?.name || 'Unknown Launch Site'
    };
};

const mapSpaceXToMission = (launch: any): Mission => {
    // Priority: 1. Launch Photo (Flickr), 2. High Quality Smart Fallback
    let img = getSmartFallbackImage(launch.name, 'SpaceX');

    if (launch.links?.flickr?.original && launch.links.flickr.original.length > 0) {
        img = launch.links.flickr.original[0];
    }

    return {
        id: launch.id,
        name: launch.name,
        agency: 'SpaceX',
        date: launch.date_utc,
        status: 'Upcoming',
        summary: launch.details || `Upcoming SpaceX Launch: ${launch.name}`,
        details: launch.details || "Details currently unavailable from SpaceX feed.",
        milestones: [{ date: launch.date_utc, title: 'Target Launch' }],
        image: img,
        destination: 'Low Earth Orbit (LEO)', // SpaceX API simple feed usually implies LEO (Starlink/Crew) unless specified
        launchSite: 'Cape Canaveral / Starbase' // Detailed site info often requires join, keeping general for backup
    };
};

export const fetchUpcomingLaunches = async (): Promise<Mission[]> => {
    // 1. Try Primary Source (The Space Devs - Prod)
    try {
        const response = await fetch(`${BASE_URL}/launch/upcoming/?limit=20&mode=detailed`);
        if (response.ok) {
            const data: LaunchResponse = await response.json();
            return data.results.map(l => mapLaunchToMission(l, 'Upcoming'));
        }
    } catch (e) {
        console.warn("Primary SpaceDevs API failed, trying dev...", e);
    }

    // 2. Try Secondary Source (The Space Devs - Dev)
    try {
        const response = await fetch(`${DEV_API_URL}/launch/upcoming/?limit=20&mode=detailed`);
        if (response.ok) {
            const data: LaunchResponse = await response.json();
            return data.results.map(l => mapLaunchToMission(l, 'Upcoming'));
        }
    } catch (e) {
        console.warn("Dev SpaceDevs API failed, trying SpaceX...", e);
    }

    // 3. Try Backup Source (SpaceX Official API)
    // This ensures we at least show SpaceX missions (Starlink, etc) if the main aggregator is down/rate-limited.
    try {
        const response = await fetch(SPACEX_API_URL);
        if (response.ok) {
            const data = await response.json();
            // SpaceX API returns ALL upcoming, we usually want the next few
            return data
                .slice(0, 15)
                .map((l: any) => mapSpaceXToMission(l));
        }
    } catch (e) {
        console.error("All launch APIs failed", e);
    }

    return [];
};

export const fetchHistoricalLaunches = async (): Promise<Mission[]> => {
    try {
        // Fetch significant past launches
        const response = await fetch(`${BASE_URL}/launch/previous/?limit=20&mode=normal`);
        if (!response.ok) return [];
        const data: LaunchResponse = await response.json();
        return data.results.map(l => mapLaunchToMission(l, 'Completed'));
    } catch (error) {
        console.error("Error fetching historical launches:", error);
        return [];
    }
};

export const fetchActiveMissions = async (): Promise<Mission[]> => {
    try {
        // Fetch Space Stations (ISS, Tiangong)
        const stationRes = await fetch(`${BASE_URL}/spacestation/?status=1&limit=10`);
        if (stationRes.ok) {
            const data = await stationRes.json();
            return data.results.map((station: any) => ({
                id: `station-${station.id}`,
                name: station.name,
                agency: station.owners[0]?.name || 'International',
                date: station.founded,
                status: 'Active',
                summary: `Operational space station in orbit. Occupied by ${station.orbit} crew.`,
                details: station.description,
                milestones: [
                    { date: station.founded, title: 'Launched' }
                ],
                image: station.image_url || 'https://images.unsplash.com/photo-1541185933-710f50033e42?q=80&w=2000&auto=format&fit=crop'
            }));
        }
        return [];
    } catch (error) {
        console.error("Error fetching active missions:", error);
        return [];
    }
};

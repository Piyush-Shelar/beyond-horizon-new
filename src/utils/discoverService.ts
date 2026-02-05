
import { Sun, CloudRain, Zap, Globe, Satellite, Clock, User } from 'lucide-react';

const NASA_API_KEY = import.meta.env.VITE_NASA_API_KEY || 'NNKOjkoul8n1CH18TWA9gwngW1s1SmjESPjNoUFo';

// --- Interfaces ---

export interface DiscoverItem {
    id: string;
    title: string;
    subtitle?: string;
    description: string;
    image?: string;
    date?: string;
    icon?: any;
    color?: string;
    linkTarget?: string;
    url?: string; // External link
    type?: string;
}

export interface DailyInsight extends DiscoverItem {
    copyright?: string;
}

export interface FactItem {
    id: string;
    text: string;
    icon: any;
    color: string;
}

// --- API Service ---

/**
 * Fetches the Astronomy Picture of the Day (APOD)
 * Strategy:
 * 1. Try Official API (With Fresh Key)
 * 2. Try RSS Feed via Proxy (No Key Required) - REAL TIME FALLBACK
 * 3. Try HTML Scrape via Proxy (No Key Required) - REAL TIME FALLBACK
 * 4. Static Backup (Last Resort)
 */
export const fetchDailyInsight = async (): Promise<DailyInsight | null> => {
    // 1. Try Official API
    try {
        const res = await fetch(`https://api.nasa.gov/planetary/apod?api_key=${NASA_API_KEY}`);
        if (res.ok) {
            const data = await res.json();
            return {
                id: 'daily-apod',
                title: data.title,
                subtitle: "Astronomy Picture of the Day",
                description: data.explanation,
                image: data.url,
                date: data.date,
                icon: Sun,
                color: "orange",
                linkTarget: "cosmic",
                copyright: data.copyright
            };
        }
    } catch (e) {
        console.warn("Primary APOD API failed, trying RSS fallback...", e);
    }

    // 2. Try RSS Feed as "Real Data" Fallback (Bypasses API Key limits)
    try {
        // Using rss2json public API to parse NASA's RSS feed
        const rssRes = await fetch('https://api.rss2json.com/v1/api.json?rss_url=https://apod.nasa.gov/apod.rss');
        if (rssRes.ok) {
            const data = await rssRes.json();
            if (data.items && data.items.length > 0) {
                const item = data.items[0]; // Latest item
                // Extract image from description or enclosure
                const imgMatch = item.content.match(/src="([^"]+)"/);
                const imageUrl = imgMatch ? imgMatch[1] : item.enclosure?.link;

                return {
                    id: 'daily-apod-rss',
                    title: item.title,
                    subtitle: "Astronomy Picture of the Day",
                    description: item.description.replace(/<[^>]*>?/gm, '').substring(0, 300) + "...", // Strip HTML
                    image: imageUrl || "https://apod.nasa.gov/apod/image/2401/LagoonCenter_Hubble_960.jpg",
                    date: item.pubDate.split(' ')[0],
                    icon: Sun,
                    color: "orange",
                    linkTarget: "cosmic",
                    copyright: "NASA"
                };
            }
        }
    } catch (e) {
        console.warn("RSS Fallback failed", e);
    }

    // 3. Try HTML Scrape as "Real Data" Fallback (No Key Required)
    try {
        const proxyUrl = 'https://api.allorigins.win/get?url='; // CORS proxy
        const apodUrl = 'https://apod.nasa.gov/apod/astropix.html';
        const res = await fetch(proxyUrl + encodeURIComponent(apodUrl));
        if (res.ok) {
            const data = await res.json();
            const parser = new DOMParser();
            const doc = parser.parseFromString(data.contents, 'text/html');

            const titleElement = doc.querySelector('center:nth-of-type(1) > b:nth-of-type(1)');
            const imageElement = doc.querySelector('img');
            const explanationElement = doc.querySelector('p:not([align])'); // First <p> not aligned

            if (titleElement && imageElement && explanationElement) {
                const title = titleElement.textContent?.trim() || 'Astronomy Picture of the Day';
                const imageUrl = 'https://apod.nasa.gov/apod/' + imageElement.getAttribute('src');
                const description = explanationElement.textContent?.trim().split('\n')[0] || 'No description available.';

                // Extract date from the page (usually in the format "YYYY Month Day")
                const dateMatch = doc.querySelector('p:nth-of-type(2)')?.textContent?.match(/(\w+, \w+ \d+, \d{4})/);
                const date = dateMatch ? new Date(dateMatch[1]).toISOString().split('T')[0] : new Date().toISOString().split('T')[0];

                return {
                    id: 'daily-apod-scrape',
                    title: title,
                    subtitle: "Astronomy Picture of the Day",
                    description: description,
                    image: imageUrl,
                    date: date,
                    icon: Sun,
                    color: "orange",
                    linkTarget: "cosmic",
                    copyright: "NASA"
                };
            }
        }
    } catch (e) {
        console.warn("HTML Scrape Fallback failed", e);
    }

    // 4. Static Backup
    return {
        id: 'daily-apod-backup',
        title: "The Lagoon Nebula in Stars, Gas, and Dust",
        subtitle: "Astronomy Picture of the Day",
        description: "Detailed diagnostics of the Lagoon Nebula reveal a turmoil of star formation. The nebula creates a spectacular display of glowing gas and dark dust clouds.",
        image: "https://apod.nasa.gov/apod/image/2401/LagoonCenter_Hubble_960.jpg",
        date: new Date().toISOString().split('T')[0],
        icon: Sun,
        color: "orange",
        linkTarget: "cosmic",
        copyright: "NASA/Hubble"
    };
};

/**
 * Fetches latest space news for "Updates" section
 * Now includes specific ISRO updates as requested.
 */
export const fetchLatestUpdates = async (): Promise<DiscoverItem[]> => {
    try {
        // Parallel Fetch: General News + ISRO Specific News
        const [generalRes, isroRes] = await Promise.all([
            fetch('https://api.spaceflightnewsapi.net/v4/articles/?limit=2'),
            fetch('https://api.spaceflightnewsapi.net/v4/articles/?search=ISRO&limit=2')
        ]);

        const generalData = generalRes.ok ? await generalRes.json() : { results: [] };
        const isroData = isroRes.ok ? await isroRes.json() : { results: [] };

        // Combine
        const articleMap = new Map();
        isroData.results.forEach((article: any) => articleMap.set(article.id, article));
        generalData.results.forEach((article: any) => articleMap.set(article.id, article));

        const sortedArticles = Array.from(articleMap.values())
            .filter((article: any) => !article.url.includes('nasaspaceflight.com')) // Filter out broken source
            .sort((a: any, b: any) => new Date(b.published_at).getTime() - new Date(a.published_at).getTime());

        return sortedArticles.map((article: any) => ({
            id: `news-${article.id}`,
            type: (article.title.includes('ISRO') || article.summary.includes('ISRO')) ? 'ISRO Update' : 'News',
            title: article.title,
            date: new Date(article.published_at).toLocaleDateString(),
            icon: Satellite,
            color: (article.title.includes('ISRO') || article.summary.includes('ISRO')) ? "orange" : "blue",
            linkTarget: "external",
            url: article.url,
            description: article.summary
        }));
    } catch (e) {
        console.error(e);
        return [];
    }
};

/**
 * Fetches blogs/reports for "Explainers" section (using Blogs as "Deep Dives")
 */
export const fetchExplainers = async (): Promise<DiscoverItem[]> => {
    try {
        const res = await fetch('https://api.spaceflightnewsapi.net/v4/blogs/?limit=3');
        if (!res.ok) throw new Error('Blogs Failed');
        const data = await res.json();

        return data.results.map((blog: any) => ({
            id: `blog-${blog.id}`,
            title: blog.title,
            subtitle: blog.news_site,
            description: blog.summary,
            icon: Zap, // or BookOpen
            linkTarget: "external",
            url: blog.url
        }));
    } catch (e) {
        console.error(e);
        return [];
    }
};

/**
 * Fetches natural events from NASA EONET for "Earth Impact Stories"
 * Filters out "Prescribed Fires" (RX) or simple Tests to show impactful nature.
 */
export const fetchEarthImpacts = async (): Promise<DiscoverItem[]> => {
    try {
        // Fetch MORE events initially (20) so we can filter heavily
        const res = await fetch('https://eonet.gsfc.nasa.gov/api/v3/events?status=open&limit=20');
        if (!res.ok) throw new Error('EONET Failed');
        const data = await res.json();

        return data.events
            .filter((e: any) => {
                const title = e.title.toLowerCase();
                // Exclude minor/controlled events
                return !title.includes('prescribed') && !title.includes('rx') && !title.includes('test');
            })
            .slice(0, 4) // Show top 4
            .map((event: any) => {
                const category = event.categories[0]?.title || "Event";
                // Map category to icon/color
                let icon = Globe;
                let color = "green";
                // Prioritize 'Severe' sounding events visually
                if (category.toLowerCase().includes('storm') || category.toLowerCase().includes('cyclone')) {
                    icon = CloudRain; color = "blue";
                }
                else if (category.toLowerCase().includes('fire')) {
                    icon = Zap; color = "orange";
                }
                else if (category.toLowerCase().includes('ice') || category.toLowerCase().includes('snow')) {
                    icon = CloudRain; color = "cyan";
                }
                else if (category.toLowerCase().includes('volcano')) {
                    icon = Zap; color = "red";
                }

                // Smart Source Selection via NASA Worldview (Guaranteed 100% Live & Open)
                // Default: Construct a view on NASA Worldview centered on the event
                const latestGeo = event.geometry[event.geometry.length - 1]; // Use latest observation
                const date = latestGeo.date.split('T')[0];
                const [lng, lat] = latestGeo.coordinates; // [long, lat]

                // Create a 20-degree bounding box for context
                const bbox = `${(lng - 10).toFixed(1)},${(lat - 10).toFixed(1)},${(lng + 10).toFixed(1)},${(lat + 10).toFixed(1)}`;
                let sourceUrl = `https://worldview.earthdata.nasa.gov/?v=${bbox}&t=${date}T00:00:00Z`;

                if (event.sources && event.sources.length > 0) {
                    // Check for "Perfect" sources only (e.g. InciWeb for fires is unmatched)
                    // STRICT: No .tcw, No .txt, No logins.
                    const perfectSource = event.sources.find((s: any) =>
                        (s.id === "InciWeb" || s.url.includes("inciweb")) ||
                        (s.url.includes("noaa.gov") && !s.url.endsWith(".tcw") && !s.url.endsWith(".txt"))
                    );

                    if (perfectSource) {
                        sourceUrl = perfectSource.url;
                    }
                }

                return {
                    id: event.id,
                    title: event.title,
                    description: `Active ${category} detected. Latest satellite observation: ${new Date(event.geometry[0].date).toLocaleDateString()}`,
                    icon: icon,
                    color: color,
                    linkTarget: "external",
                    url: sourceUrl
                };
            });
    } catch (e) {
        console.error(e);
        return [];
    }
};

/**
 * Generates dynamic "Did You Know" facts from APIs
 */
export const fetchDidYouKnow = async (): Promise<FactItem[]> => {
    const facts: FactItem[] = [];

    // Fact 1: People in Space (Prioritize High Accuracy Source)
    try {
        // Method A: howmanypeopleareinspacerightnow.com (Very reliable, manually updated)
        const proxy = 'https://api.allorigins.win/get?url=';
        const target = 'https://www.howmanypeopleareinspacerightnow.com/peopleinspace.json';
        const res = await fetch(proxy + encodeURIComponent(target));

        if (res.ok) {
            const wrapper = await res.json();
            const data = JSON.parse(wrapper.contents);
            if (data && typeof data.number === 'number') {
                facts.push({
                    id: 'fact-people',
                    text: `There are currently ${data.number} humans in space right now.`,
                    icon: User,
                    color: "cyan"
                });
            }
        }
    } catch (e) {
        // Fallback to Open Notify if available
        try {
            const res = await fetch('http://api.open-notify.org/astros.json');
            if (res.ok) {
                const data = await res.json();
                facts.push({
                    id: 'fact-people',
                    text: `There are currently ${data.number} humans in space right now.`,
                    icon: User,
                    color: "cyan"
                });
            }
        } catch (err) { /* Give up on this fact */ }
    }

    // Fact 2: Random Planet Data (Solar System OpenData)
    try {
        const res = await fetch('https://api.le-system.org/api/v1/bodies?filter[]=isPlanet,eq,true');
        if (res.ok) {
            const data = await res.json();
            if (data.bodies && data.bodies.length > 0) {
                const randomBody = data.bodies[Math.floor(Math.random() * data.bodies.length)];

                // Randomly select between Orbit, Gravity, and Moons
                const topic = Math.floor(Math.random() * 3);
                let factText = "";

                // 1. Gravity Fact
                if (topic === 1 && randomBody.gravity) {
                    const g = randomBody.gravity;
                    const ratio = (g / 9.8).toFixed(1);
                    factText = `Gravity on ${randomBody.englishName} is ${g} m/s² (${ratio}x Earth's).`;
                }
                // 2. Moon Fact
                else if (topic === 2 && randomBody.moons && Array.isArray(randomBody.moons)) {
                    const count = randomBody.moons.length;
                    factText = `${randomBody.englishName} is orbited by ${count} known moon${count === 1 ? '' : 's'}.`;
                }
                // 3. Orbit Fact (Default)
                else {
                    const days = randomBody.sideralOrbit.toFixed(0);
                    factText = `A year on ${randomBody.englishName} lasts ${days} Earth days.`;
                }

                facts.push({
                    id: 'fact-planet',
                    text: factText,
                    icon: Globe,
                    color: "purple"
                });
            }
        }
    } catch (e) {
        // Ignore
    }

    // Fallback Facts if APIs fail
    if (facts.length === 0) {
        facts.push({
            id: 'fact-fallback-1',
            text: "Neutron stars can spin at a rate of 600 rotations per second.",
            icon: Clock,
            color: "blue"
        });
    }

    return facts;
};

# Beyond Horizon - Project Master Documentation

## 1. Project Overview
**Beyond Horizon** is a premium, high-fidelity space exploration platform that combines real-time astronomical data, interactive 3D visualizations, and educational content into a unified dashboard. It is designed to bridge the gap between complex scientific data and public engagement through a sleek, cinematic user interface.

## 2. Technology Stack

### Core Framework
| Tech | Purpose |
|------|---------|
| **React 18** | UI Component Library (Functional components, Hooks). |
| **Vite** | Next-generation frontend build tool for blazing fast HMR. |
| **TypeScript** | Static typing for robust code quality and maintainability. |

### Visuals & 3D Engine
| Tech | Purpose |
|------|---------|
| **Three.js / React-Three-Fiber** | Core 3D rendering engine for planets and space scenes. |
| **Spline** | Integration for high-fidelity 3D assets and interactive scenes. |
| **Framer Motion** | Complex UI animations, page transitions, and micro-interactions. |
| **Tailwind CSS** | Utility-first styling for layout and responsive design. |
| **Styled Components** | Component-level styling for specialized widgets (e.g., Weather Card). |

### State & Utilities
| Tech | Purpose |
|------|---------|
| **Leaflet / React-Leaflet** | Interactive 2D maps for ISS tracking and ground stations. |
| **Astronomy Engine** | High-precision celestial calculations (Moon phase, planet positions). |
| **SunCalc** | Calculation of sun/moon times for observation windows. |
| **Date-fns** | robust date formatting and manipulation. |

---

## 3. Features & Functionalities

### A. Real-Time Sky Clarity & Atmosphere
**File:** `src/app/components/SkyEvents.tsx`, `src/app/components/WeatherCard.tsx`
-   **Atmospheric Dashboard**: Displays critical stargazing metrics (Cloud Cover, Humidity, Seeing Quality, Bortle Scale).
-   **True Dark Window**: Calculates the exact "Astronomical Twilight" window for optimal viewing.
-   **Locations**: Auto-detection or manual search via OpenStreetMap.
-   **Weather Card**: Expanding widget showing Temp, Wind, AQI, Pressure, and "Real Feel".

### B. ISS Tracking Station
**File:** `src/app/components/SkyEvents.tsx`, `src/utils/issService.ts`
-   **Live Tracking**: Real-time latitude/longitude/altitude/velocity of the ISS.
-   **Pass Predictions**: Calculates upcoming overhead passes based on user coordinates.
-   **Visual Map**: Interactive map showing the station's current orbit path over Earth.

### C. Celestial & Space Weather Events
**File:** `src/utils/skyEventsService.ts`, `src/utils/spaceWeatherService.ts`
-   **Aurora Forecast**: Live Kp-index monitoring for geomagnetic storms.
-   **Conjunctions**: Tracking planetary alignments (e.g., Venus-Jupiter).
-   **Meteor Showers**: Annual calendar of major showers (Perseids, Geminids) with peak visibility times.

### D. 3D Solar System Explorer
**File:** `src/app/components/SolarSystemLoader.tsx`, `src/app/components/PlanetCarousel.tsx`
-   **Interactive Orrery**: 3D visualization of the solar system with clickable planets.
-   **Planet Details**: Deep-dive cards for each planet showing mass, gravity, day length, and moons.

### E. AI Cosmic Chatbot
**File:** `src/app/components/CosmicChatbot.tsx`
-   **Context-Aware AI**: An embedded AI assistant trained on astronomical data to answer user queries about space, physics, and observation tips.

### F. Space Missions & Launches
**File:** `src/app/pages/MissionsPage.tsx`
-   **Launch Manifest**: Upcoming rocket launches from SpaceX, NASA, ESA, etc.
-   **Mission Status**: Filtering by Success, Failure, or Upcoming status.

---

## 4. API Integrations & Usage

| API Name | Where Used (File) | Purpose | Pricing / Key Type |
|----------|-------------------|---------|-------------------|
| **Open-Meteo** | `SkyEvents.tsx`, `WeatherCard.tsx` | Fetching Hyper-local Weather, Cloud Cover, Seeing conditions, and Air Quality (AQI). | **Free** (No Key) |
| **Nominatim (OSM)** | `SkyEvents.tsx` | Reverse Geocoding (Coords -> City Name) and Location Search. | **Free** (No Key) |
| **WhereTheISS.at** | `issService.ts` | Real-time TLE (Two-Line Element) data for ISS position and velocity. | **Free** (No Key) |
| **NASA EONET** | `earthObservationService.ts` | Earth Observatory Natural Event Tracker (Wildfires, Icebergs seen from space). | **Free** (Demo/Key) |
| **NASA NEO (Near Earth Object)** | `nasaService.ts` | Tracking asteroids passing close to Earth. | **Free** (Demo/Key) |
| **Space Weather Live (Scraped/API)** | `spaceWeatherService.ts` | Kp-Index and Solar Wind data for Aurora predictions. | **Free/Public** |
| **Grok / OpenAI (Proxy)** | `grokService.ts` | Powering the Cosmic Chatbot logic. | **Paid** (API Key) |

---

## 5. Workflows

### User: "I want to see the ISS."
1.  User enters the dashboard.
2.  Clicks "Auto-detect Location" in the Sky Events section.
3.  System calls `issService.getIssPasses(lat, lon)`.
4.  UI displays a countdown timer: "Next Pass in 04h 23m 12s".
5.  User clicks "Map" to see the live trajectory.

### User: "Can I stargaze tonight?"
1.  User checks the **Atmospheric Sensor** card.
2.  System checks:
    -   Cloud Cover < 20%?
    -   Moon Phase < 50% (or low altitude)?
    -   Astronomical Twilight active?
3.  If all yes, the dashboard shows a "Go" signal with a high "Seeing Score" (e.g., 95/100).

---

## 6. Business Model & Monetization Strategy

### A. Freemium Model
-   **Free Tier**: Basic ISS tracking, current weather, 3D solar system view.
-   **Pro Tier ($4.99/mo)**:
    -   Precise "Bortle Scale" light pollution maps.
    -   Push notifications for ISS passes and Aurora alerts.
    -   Advanced AI Chatbot usage (unlimited queries).
    -   7-day Cloud Cover & Seeing forecasts (vs. current only).

### B. Affiliate & E-Commerce
-   **Telescope Recommendations**: "Best telescope for seeing Jupiter tonight" links to Amazon/High Point Scientific.
-   **Space Tourism**: Affiliate partnerships with dark sky parks or observation tours.

### C. Educational Licensing (B2B)
-   **Schools/Universities**: License the 3D Solar System & Mission Tracker as an interactive whiteboard tool for physics/astronomy classes.

### D. API Aggregation Service
-   Sell a unified "Astro-Data" API that cleans and combines NASA, Weather, and Satellite data into a single endpoint for other developers.

---

## 7. Unique Selling Proposition (USP)

1.  **Unified Ecosystem**: Unlike apps that just show weather OR just show stars, Beyond Horizon correlates them (e.g., "Jupiter is visible, BUT clouds are 80% -> Don't go outside").
2.  **Cinematic UI**: Moves away from the "scientific spreadsheet" look of legacy astronomy tools (like Stellarium/Heavens-Above) to a modern, gamified, "SpaceX-style" interface.
3.  **Real-Time Physics**: We don't just show static images; the 3D solar system is mathematically driven by the `astronomy-engine` library, showing accurate relative positions.
4.  **Hardware-Agnostic**: Works fully in the browser (PWA ready) without needing heavy desktop software downloads.

---

## 8. Development Roadmap (Future Scope)
-   **AR Integration**: Point phone at sky to identify overlaying constellations (using device gyroscope).
-   **Social Stargazing**: "Star Parties" feature where users can pin their location and invite others for group observation.
-   **Astrophotography Tools**: Calculators for exposure times based on lens/sensor combinations.

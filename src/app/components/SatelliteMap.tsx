import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icon in leaflet
const fixLeafletIcons = () => {
    try {
        // @ts-ignore
        delete L.Icon.Default.prototype._getIconUrl;
        L.Icon.Default.mergeOptions({
            iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
            iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
            shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
        });
    } catch (e) {
        console.warn("Leaflet icon fix failed", e);
    }
};

export default function SatelliteMap() {
    const mapContainerRef = useRef<HTMLDivElement>(null);
    const mapInstanceRef = useRef<L.Map | null>(null);

    useEffect(() => {
        fixLeafletIcons();

        if (mapContainerRef.current && !mapInstanceRef.current) {
            // Initialize Map
            const map = L.map(mapContainerRef.current, {
                center: [20, 0],
                zoom: 2,
                minZoom: 2,
                attributionControl: false // clearer view
            });

            // FIXED: Use a specific recent date (August 2024) to ensure data availability.
            // (System time of 2026 would request future data, resulting in blank tiles).
            const dateStr = '2024-08-20';

            // 1. Base Layer (Dark)
            const darkLayer = L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
                attribution: '&copy; CARTO',
                zIndex: 1 // Base layer at bottom
            }).addTo(map);

            // 2. NASA VIIRS True Color
            const viirsLayer = L.tileLayer(`https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/VIIRS_SNPP_CorrectedReflectance_TrueColor/default/${dateStr}/GoogleMapsCompatible_Level9/{z}/{y}/{x}.jpg`, {
                attribution: 'NASA GIBS',
                maxZoom: 9,
                zIndex: 1 // Base layer at bottom
            });

            // 3. Active Fires (High Z-Index to appear on top)
            const firesLayer = L.tileLayer(`https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/VIIRS_SNPP_Thermal_Anomalies_375m_All/default/${dateStr}/GoogleMapsCompatible_Level9/{z}/{y}/{x}.png`, {
                attribution: 'NASA GIBS',
                zIndex: 100 // Overlay on top
            });

            // 4. Night Lights (Static 2012)
            const nightLightsLayer = L.tileLayer(`https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/VIIRS_CityLights_2012/default/2012-01-01/GoogleMapsCompatible_Level8/{z}/{y}/{x}.jpg`, {
                attribution: 'NASA GIBS',
                opacity: 0.8,
                zIndex: 50 // Semi-base layer
            });

            // 5. Surface Temperature (LST)
            const tempLayer = L.tileLayer(`https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/MODIS_Terra_Land_Surface_Temp_Day/default/${dateStr}/GoogleMapsCompatible_Level9/{z}/{y}/{x}.png`, {
                attribution: 'NASA GIBS',
                opacity: 0.6,
                zIndex: 90 // Overlay underneath fires
            });

            // Layer Control
            const baseMaps = {
                "Dark Reference": darkLayer,
                "NASA True Color": viirsLayer
            };

            const overlayMaps = {
                "Active Fires (Thermal)": firesLayer,
                "Night Lights (Static)": nightLightsLayer,
                "Surface Temp (LST)": tempLayer
            };

            L.control.layers(baseMaps, overlayMaps).addTo(map);

            // Add Viirs by default to make it look cool immediately? 
            viirsLayer.addTo(map);

            mapInstanceRef.current = map;
        }

        // Cleanup
        return () => {
            if (mapInstanceRef.current) {
                mapInstanceRef.current.remove();
                mapInstanceRef.current = null;
            }
        };
    }, []);

    return (
        <div
            ref={mapContainerRef}
            style={{ height: '500px', width: '100%', borderRadius: '1.5rem', zIndex: 0 }}
        />
    );
}

import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default marker icon in React Leaflet
// @ts-ignore
delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom Icons
const issIcon = new L.Icon({
    iconUrl: 'https://upload.wikimedia.org/wikipedia/commons/d/d0/International_Space_Station.svg',
    iconSize: [50, 30],
    iconAnchor: [25, 15],
    popupAnchor: [0, -15],
});

const userIcon = new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

interface Props {
    userLat: number;
    userLon: number;
    issPath: { lat: number; lng: number }[];
}

export default function ISSMap({ userLat, userLon, issPath }: Props) {
    if (issPath.length === 0) return null;

    const currentPos = issPath[0]; // First point is "now"

    return (
        <MapContainer center={[userLat, userLon]} zoom={3} style={{ height: '350px', width: '100%', borderRadius: '1rem', zIndex: 0 }}>
            <TileLayer
                attribution='&copy; <a href="https://carto.com/">CARTO</a>'
                url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            />

            <Marker position={[userLat, userLon]} icon={userIcon}>
                <Popup>Your Location</Popup>
            </Marker>

            <Marker position={[currentPos.lat, currentPos.lng]} icon={issIcon}>
                <Popup>International Space Station (Live)</Popup>
            </Marker>

            <Polyline
                positions={issPath.map(p => [p.lat, p.lng])}
                pathOptions={{ color: '#ef4444', weight: 2, dashArray: '5, 10' }}
            />
        </MapContainer>
    )
}

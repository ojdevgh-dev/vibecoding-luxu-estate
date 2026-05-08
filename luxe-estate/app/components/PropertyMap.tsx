"use client";

import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix for default marker icon in Next.js/Leaflet
const icon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

interface PropertyMapProps {
  location: string;
  latitude?: number | null;
  longitude?: number | null;
}

function MapUpdater({ position }: { position: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(position, map.getZoom());
  }, [position, map]);
  return null;
}

export default function PropertyMap({ location, latitude, longitude }: PropertyMapProps) {
  const [isMounted, setIsMounted] = useState(false);
  
  // A simple geocoding fallback or default center. 
  // In a real app we'd have coordinates in the DB.
  // For this demo we'll center on a generic location 
  // or use the text for an API.
  const position: [number, number] = latitude && longitude 
    ? [latitude, longitude] 
    : [37.4419, -122.1430]; // Palo Alto example

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) return <div className="w-full h-full bg-slate-100 animate-pulse"></div>;

  return (
    <MapContainer center={position} zoom={13} scrollWheelZoom={false} className="w-full h-full z-0 relative">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Marker position={position} icon={icon}>
        <Popup>
          {location}
        </Popup>
      </Marker>
      <MapUpdater position={position} />
    </MapContainer>
  );
}

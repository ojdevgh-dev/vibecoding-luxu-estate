"use client";

import dynamic from "next/dynamic";

// Dynamic import for the Map component to avoid SSR issues with Leaflet
// This wrapper is a Client Component, allowing ssr: false
const PropertyMap = dynamic(() => import("./PropertyMap"), {
  ssr: false,
  loading: () => <div className="w-full h-full bg-slate-100 animate-pulse rounded-lg" />,
});

interface MapClientWrapperProps {
  location: string;
  latitude?: number | null;
  longitude?: number | null;
}

export default function MapClientWrapper({ location, latitude, longitude }: MapClientWrapperProps) {
  return <PropertyMap location={location} latitude={latitude} longitude={longitude} />;
}

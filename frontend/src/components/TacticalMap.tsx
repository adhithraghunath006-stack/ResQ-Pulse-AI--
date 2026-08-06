"use client";

import React, { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix for default Leaflet marker icons in Next.js
const customIcon = new L.Icon({
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

// 🎯 COMPONENT TO AUTOMATICALLY FIT ALL MARKERS INSIDE SCREEN WINDOW
function MapBoundsController({ items }: { items: any[] }) {
  const map = useMap();

  useEffect(() => {
    if (items && items.length > 0) {
      // Create a bounding box that includes all coordinates
      const bounds = L.latLngBounds(items.map((item) => [item.latitude, item.longitude]));
      
      // Pad the bounds slightly so markers aren't resting right on the screen edge
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 12 });
    }
  }, [items, map]);

  return null;
}

interface TacticalMapProps {
  items: any[];
}

export default function TacticalMap({ items }: TacticalMapProps) {
  // Baseline initial fallback center (Navi Mumbai region)
  const defaultCenter: [number, number] = [19.0283, 73.0750];

  return (
    <div className="w-full h-full relative rounded-xl overflow-hidden border border-white/10 shadow-inner bg-gray-950">
      <MapContainer
        center={defaultCenter}
        zoom={10}
        className="w-full h-full z-10"
        style={{ height: "100%", width: "100%" }}
      >
        {/* Futuristic Cyberpunk Dark Themed Map Tiles */}
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />
        
        {/* Magic Controller: Dynamic Auto-fitting View Matrix */}
        <MapBoundsController items={items} />

        {/* Loop and Plot all Real-Time Incident Telemetry Markers */}
        {items.map((item) => (
          <Marker 
            key={item.id} 
            position={[item.latitude, item.longitude]} 
            icon={customIcon}
          >
            <Popup>
              <div className="text-gray-900 p-1 min-w-[150px] font-sans">
                <h5 className="font-bold text-xs mb-1 border-b border-gray-200 pb-0.5">{item.title}</h5>
                <p className="text-[10px] text-gray-600 mb-2 leading-tight">{item.description}</p>
                <div className="flex justify-between items-center text-[9px]">
                  <span className={`font-black px-1 rounded uppercase ${
                    item.priority === "CRITICAL" ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-700"
                  }`}>
                    {item.priority}
                  </span>
                  <span className="text-gray-400 font-mono">
                    Lat: {item.latitude.toFixed(2)}
                  </span>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
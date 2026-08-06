"use client";

import React, { useState, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import toast, { Toaster } from "react-hot-toast";
import LiveCounters from "../components/LiveCounters";
import EmergencyList from "../components/EmergencyList";
import IncidentCharts from "../components/IncidentCharts";

const TacticalMap = dynamic(() => import("../components/TacticalMap"), {
  ssr: false,
  loading: () => (
    <div className="m-auto text-xs font-mono text-cyan-500 animate-pulse uppercase">
      [ INITIALIZING GEO-SPATIAL MAP RADAR ARRAYS... ]
    </div>
  ),
});

export default function Dashboard() {
  const [emergencies, setEmergencies] = useState<any[]>([]);
  const previousLength = useRef<number>(0);

  // 🔄 Function to fetch data and trigger notifications dynamically
  const fetchRegistryData = () => {
    fetch("http://127.0.0.1:8000/emergencies/")
      .then((res) => res.json())
      .then((data) => {
        if (data && Array.isArray(data)) {
          // Sorting so new items are always first
          const sortedData = [...data].reverse(); 

          // 🔥 Check if a brand new item has arrived in the database
          if (previousLength.current > 0 && sortedData.length > previousLength.current) {
            const newIncident = sortedData[0]; // The latest pushed event

            if (newIncident.priority?.toUpperCase() === "CRITICAL" || newIncident.priority?.toUpperCase() === "HIGH") {
              // Sound Alert matrix
              const audio = new Audio("https://assets.mixkit.co/active_storage/sfx/2869/2869-500.wav");
              audio.volume = 0.3;
              audio.play().catch(() => {});

              // High Vis Notification Popup
              toast.error(
                `🚨 HAZARD DETECTED: ${newIncident.title || "New Alert"}\n📍 Location: ${newIncident.latitude}, ${newIncident.longitude}`,
                {
                  duration: 6000,
                  style: {
                    background: '#020617',
                    color: '#f87171',
                    border: '1px solid rgba(239, 68, 68, 0.4)',
                    fontFamily: 'monospace',
                    fontSize: '12px',
                  }
                }
              );
            } else {
              toast.success(`ℹ️ System Update: ${newIncident.title || "Log Appended"}`);
            }
          }
          
          // Sync internal state grid
          setEmergencies(sortedData);
          previousLength.current = sortedData.length;
        }
      })
      .catch((err) => console.error("Database sync delay:", err));
  };

  useEffect(() => {
    // 1. Load initial data on startup
    fetchRegistryData();

    // 2. 🛡️ BACKUP AUTO-REFRESHER LAYER: Run polling loop every 2 seconds
    const pollInterval = setInterval(() => {
      fetchRegistryData();
    }, 2000);

    // 3. Keep WebSocket active just in case ports align
    const ws = new WebSocket("ws://127.0.0.1:8000/ws/telemetry");
    ws.onmessage = () => {
      fetchRegistryData(); // Force sync on socket pulse too
    };

    return () => {
      clearInterval(pollInterval);
      ws.close();
    };
  }, []);

  return (
    <main className="p-4 md:p-8 max-w-[1600px] mx-auto min-h-screen flex flex-col justify-start">
      
      <Toaster position="top-right" reverseOrder={false} />

      {/* HEADER MATRIX */}
      <header className="rounded-xl p-4 flex justify-between items-center mb-6" style={{ background: 'rgba(17, 24, 39, 0.65)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
        <div className="flex items-center gap-3">
          <div className="h-3 w-3 rounded-full bg-cyan-400 animate-pulse" />
          <h1 className="text-xl font-black tracking-widest text-cyan-400">
            RESQ-PULSE 
          </h1>
        </div>
        <div className="text-right text-[11px] font-mono text-gray-400 hidden sm:block">
          SECURE SECTOR ACCESS // SYSTEM LATENCY 0.02MS
        </div>
      </header>

      {/* COUNTERS LAYER */}
      <LiveCounters activeCount={emergencies.length} />

      {/* CORE FRAMEWORK: MAP & LIST SPLIT VIEW */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start mb-6">
        <div className="lg:col-span-1">
          <EmergencyList items={emergencies} />
        </div>

        <div className="lg:col-span-2 rounded-xl p-4 h-[550px] flex flex-col justify-between items-center relative overflow-hidden" style={{ background: 'rgba(17, 24, 39, 0.65)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
          <div className="absolute top-2 left-3 text-[10px] font-mono text-cyan-400 tracking-wider z-20 bg-gray-950/80 px-2 py-0.5 rounded border border-white/5">
            TACTICAL MAP DISPLAY VIEW // IN-MEMORY GRAPH
          </div>
          
          <div className="w-full h-[470px] mt-6 rounded-lg overflow-hidden">
            <TacticalMap items={emergencies} />
          </div>

          <div className="w-full border-t border-white/10 pt-3 flex justify-between text-xs font-mono text-gray-400 mt-2 z-20">
            <span>REGION: IN-WEST-CENTRAL</span>
            <span>POLYGON CORRELATION VECTOR: OK</span>
          </div>
        </div>
      </div>

      {/* ANALYTICS LAYER */}
      <div className="w-full rounded-xl p-2" style={{ background: 'rgba(17, 24, 39, 0.2)', border: '1px solid rgba(255, 255, 255, 0.03)' }}>
        <IncidentCharts incidents={emergencies} />
      </div>
    </main>
  );
}
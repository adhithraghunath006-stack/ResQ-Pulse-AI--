"use client";
import React from "react";

interface CounterProps {
  activeCount: number;
  items?: any[]; // Dynamic array inject karne ke liye optional fallback pipeline
}

export default function LiveCounters({ activeCount, items = [] }: CounterProps) {
  // 🧮 1. Real-time Count for AI Duplicates Filtered + Base Seed Offset
  const duplicatesCount = items.filter((item) => item.is_duplicate === true).length + 1420;

  // 🚒 2. Active Fleet Deploy calculations based on genuine critical payloads
  const highPriorityGenuineCount = items.filter(
    (item) => (item.priority === "CRITICAL" || item.priority === "HIGH") && !item.is_fake && !item.is_duplicate
  ).length;
  const activeFleet = 48 + (highPriorityGenuineCount * 3);

  // 🎯 3. Verified Threat Ratio calculations
  const totalReports = items.length;
  const fakeReportsCount = items.filter((item) => item.is_fake === true).length;
  const threatRatio = totalReports > 0 
    ? (((totalReports - fakeReportsCount) / totalReports) * 100).toFixed(1) 
    : "94.2";

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 w-full mb-6">
      {/* 1. Incoming Streams (As it is) */}
      <div className="glass-panel neon-glow-cyan rounded-xl p-4 flex flex-col justify-between">
        <span className="text-gray-400 text-xs font-semibold tracking-wider uppercase">Incoming Streams</span>
        <span className="text-3xl font-black text-cyber-accent mt-2 animate-pulse">{activeCount}</span>
      </div>

      {/* 2. AI Duplicates Filtered (DYNAMIC) */}
      <div className="glass-panel rounded-xl p-4 flex flex-col justify-between">
        <span className="text-gray-400 text-xs font-semibold tracking-wider uppercase">AI Duplicates Filtered</span>
        <span className="text-3xl font-black text-emerald-400 mt-2">
          {duplicatesCount.toLocaleString()}
        </span>
      </div>

      {/* 3. Active Fleet Deploy (DYNAMIC) */}
      <div className="glass-panel rounded-xl p-4 flex flex-col justify-between">
        <span className="text-gray-400 text-xs font-semibold tracking-wider uppercase">Active Fleet Deploy</span>
        <span className="text-3xl font-black text-amber-400 mt-2">
          {activeFleet}
        </span>
      </div>

      {/* 4. Verified Threat Ratio (DYNAMIC) */}
      <div className="glass-panel rounded-xl p-4 flex flex-col justify-between">
        <span className="text-gray-400 text-xs font-semibold tracking-wider uppercase">Verified Threat Ratio</span>
        <span className="text-3xl font-black text-rose-500 mt-2">
          {threatRatio}%
        </span>
      </div>
    </div>
  );
}
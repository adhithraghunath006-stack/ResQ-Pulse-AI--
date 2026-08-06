"use client";

import React from "react";
import { motion } from "framer-motion";

interface EmergencyTelemetryMetrics {
  reportId?: string; // Made optional to prevent initial load crashes
  sourceEngine: "gnani" | "whisper";
  latencySeconds: number;
  aiConfidenceScore: number;
}

interface RescueDashboardBadgeProps {
  metrics: EmergencyTelemetryMetrics;
}

export default function RescueDashboardBadge({ metrics }: RescueDashboardBadgeProps) {
  const isGnaniActive = metrics.sourceEngine === "gnani";
  
  // Safe Fallback for ID Matrix
  const displayId = metrics.reportId ? metrics.reportId.slice(0, 6) : "000000";

  // Dynamic Check: Handle both decimal (0.85) and absolute percentage (85) formats smoothly
  const rawConfidence = metrics.aiConfidenceScore ?? 0;
  const confidencePercent = rawConfidence <= 1 ? rawConfidence * 100 : rawConfidence;

  return (
    <div className="bg-slate-900/80 backdrop-blur-md border border-slate-800 rounded-xl p-4 max-w-sm font-mono text-xs text-slate-200 shadow-[0_4px_20px_rgba(0,0,0,0.4)]">
      {/* Structural Header Grid */}
      <div className="flex items-center justify-between mb-3 border-b border-slate-800 pb-2">
        <span className="text-[10px] text-slate-500 font-bold tracking-widest">ASR TELEMETRY DIAGNOSTICS</span>
        <span className="text-[10px] text-cyan-500/80 font-mono">ID: #{displayId}</span>
      </div>

      <div className="space-y-3">
        {/* 🎤 Source Engine Badge Tier */}
        <div className="flex items-center justify-between">
          <span className="text-slate-400">🎤 Transcription Source:</span>
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
            className={`px-2.5 py-0.5 rounded-full text-[10px] font-black tracking-wider uppercase flex items-center gap-1.5 shadow-sm border ${
              isGnaniActive
                ? "bg-cyan-500/10 border-cyan-400/30 text-cyan-400 shadow-cyan-500/5"
                : "bg-amber-500/10 border-amber-400/30 text-amber-400 shadow-amber-500/5"
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${isGnaniActive ? "bg-cyan-400 animate-pulse" : "bg-amber-400"}`} />
            {isGnaniActive ? "Gnani AI Engine" : "Offline Whisper Fallback"}
          </motion.div>
        </div>

        {/* ⏱️ Latency Operational Widget */}
        <div className="flex items-center justify-between">
          <span className="text-slate-400">⏱️ Processing Latency:</span>
          <div className="font-bold text-slate-100 flex items-center gap-1">
            <span className={(metrics.latencySeconds ?? 0) > 2.0 ? "text-amber-400" : "text-cyan-400"}>
              {(metrics.latencySeconds ?? 0).toFixed(2)}
            </span>
            <span className="text-[10px] text-slate-500 font-normal">seconds</span>
          </div>
        </div>

        {/* 🧠 AI Confidence Grid Metric */}
        <div className="space-y-1.5 pt-1">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-slate-400">🧠 AI Engine Confidence:</span>
            <span className="font-bold text-emerald-400">{confidencePercent.toFixed(0)}%</span>
          </div>
          
          {/* Progress Bar Container Matrix */}
          <div className="w-full bg-slate-950 h-1 rounded-full overflow-hidden border border-slate-900">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${confidencePercent}%` }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="h-full bg-gradient-to-r from-blue-500 via-cyan-400 to-emerald-400 rounded-full"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
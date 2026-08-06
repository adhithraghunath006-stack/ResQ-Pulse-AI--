"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface TranscribeResponse {
  transcript: string;
  engine: "gnani" | "whisper";
  processing_time: number;
}

export default function CitizenReport() {
  // Operational Pipeline States
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [currentStage, setCurrentStage] = useState<"idle" | "recording" | "uploading" | "analyzing" | "success">("idle");
  
  // Transcription States Mapped to Requirements
  const [transcript, setTranscript] = useState("");
  const [engineUsed, setEngineUsed] = useState<"gnani" | "whisper" | null>(null);
  const [latency, setLatency] = useState<number | null>(null);

  // Form Metadata States (Auto-injecting geolocation telemetry fallbacks)
  const [title, setTitle] = useState("");
  const [latitude, setLatitude] = useState("18.9967");
  const [longitude, setLongitude] = useState("73.1162");

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // ⏱️ Recording Timer Engine Loop
  useEffect(() => {
    if (isRecording) {
      timerRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRecording]);

  // 🎤 Audio Stream Ingestion Control
  const startRecording = async () => {
    audioChunksRef.current = [];
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/wav" });
        setAudioBlob(audioBlob);
        setCurrentStage("idle");
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);
      setCurrentStage("recording");
    } catch (err) {
      console.error("Vocal device access restricted:", err);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
    }
  };

  // 📡 Network Stream Trigger Engine (Sends data to direct backend API)
  const executeAudioTranscriptionPipeline = async () => {
    if (!audioBlob) return;

    setCurrentStage("uploading");
    setUploadProgress(10);

    const formData = new FormData();
    formData.append("audio", audioBlob, "emergency_telemetry_input.wav");
    formData.append("language", "en-IN");

    try {
      const progressTimer = setInterval(() => {
        setUploadProgress((prev) => (prev < 90 ? prev + 15 : prev));
      }, 150);

      // 🛑 FIXED: Removed /v1/ from route mapping to mirror actual FastAPI endpoint
      const response = await fetch("http://127.0.0.1:8000/api/speech/transcribe", {
        method: "POST",
        body: formData,
      });

      clearInterval(progressTimer);
      setUploadProgress(100);

      if (!response.ok) throw new Error("Audio analysis matrix failed upstream.");

      setCurrentStage("analyzing");
      const data: TranscribeResponse = await response.json();

      await new Promise((resolve) => setTimeout(resolve, 1200));

      setTranscript(data.transcript);
      setEngineUsed(data.engine);
      setLatency(data.processing_time);
      setCurrentStage("success");
    } catch (error) {
      console.error("Transcription pipeline execution crash:", error);
      alert("Upstream gateway link broke. Check terminal context mapping.");
      setCurrentStage("idle");
    }
  };

  // 📍 Full Ingestion Target Pipeline into DB Records
  const handleFinalReportSubmission = async () => {
    if (!transcript) return;
    
    setCurrentStage("uploading");
    
    const submitForm = new FormData();
    submitForm.append("latitude", latitude);
    submitForm.append("longitude", longitude);
    
    if (audioBlob) {
      submitForm.append("audio_file", audioBlob, "incident_voice.wav");
    }

    try {
      // Hits the core persistent pipeline voice database engine
      const response = await fetch(`http://127.0.0.1:8000/emergencies/submit-voice?latitude=${latitude}&longitude=${longitude}`, {
        method: "POST",
        body: submitForm,
      });

      if (!response.ok) throw new Error("Database record commit failed.");
      
      const resData = await response.json();
      alert(`Report committed cleanly to SQLite Engine! Record ID: ${resData.database_record.id}`);
      
      // Clear operational matrix state
      setCurrentStage("idle");
      setTranscript("");
      setAudioBlob(null);
    } catch (err) {
      console.error("Final submit error:", err);
      alert("Error logging state mapping into database engine.");
      setCurrentStage("success");
    }
  };

  const formatTimerClock = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-8 font-mono flex items-center justify-center selection:bg-cyan-500/30">
      <div className="w-full max-w-2xl bg-slate-900/40 backdrop-blur-xl border border-cyan-500/10 rounded-2xl p-6 relative overflow-hidden shadow-[0_0_50px_rgba(6,182,212,0.05)]">
        
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-gradient-to-br from-blue-600/10 to-cyan-500/0 rounded-full blur-3xl pointer-events-none" />

        <div className="mb-6 border-b border-slate-800 pb-4">
          <h2 className="text-xl font-black bg-gradient-to-r from-blue-400 via-cyan-400 to-teal-400 bg-clip-text text-transparent tracking-wider">
            🚨 RESQ+ EMERGENCY INGESTION PORTAL
          </h2>
          <p className="text-xs text-slate-400 mt-1">SECURE PROTOCOL INTERCEPT // MULTI-MODAL PIPELINE ENGINE</p>
        </div>

        {/* Lat/Lng Control Nodes */}
        <div className="grid grid-cols-2 gap-4 mb-4 text-xs">
          <div>
            <label className="text-slate-400 block mb-1">LATITUDE TELEMETRY</label>
            <input type="text" value={latitude} onChange={(e) => setLatitude(e.target.value)} className="w-full bg-slate-950 border border-slate-800 p-2 rounded text-cyan-400 focus:outline-none focus:border-cyan-500/40"/>
          </div>
          <div>
            <label className="text-slate-400 block mb-1">LONGITUDE TELEMETRY</label>
            <input type="text" value={longitude} onChange={(e) => setLongitude(e.target.value)} className="w-full bg-slate-950 border border-slate-800 p-2 rounded text-cyan-400 focus:outline-none focus:border-cyan-500/40"/>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {currentStage === "idle" && (
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center p-8 border border-dashed border-slate-800 rounded-xl bg-slate-950/40 group hover:border-cyan-500/30 transition-colors duration-300"
            >
              <p className="text-sm text-slate-400 mb-6 tracking-wide text-center">
                COMMENCE DISASTER TELEMETRY DEPLOYMENT VIA LIVE AUDIO RECORDING
              </p>
              <button 
                onClick={startRecording}
                className="w-20 h-20 rounded-full bg-gradient-to-tr from-blue-600 to-cyan-500 flex items-center justify-center shadow-[0_0_30px_rgba(6,182,212,0.3)] hover:scale-105 active:scale-95 transition-all duration-300"
              >
                <span className="text-2xl">🎤</span>
              </button>
            </motion.div>
          )}

          {currentStage === "recording" && (
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center p-8 border border-cyan-500/20 rounded-xl bg-slate-950/60"
            >
              <div className="text-2xl font-black text-cyan-400 tracking-widest mb-4 animate-pulse">
                {formatTimerClock(recordingTime)}
              </div>
              
              <div className="flex items-center gap-1 h-12 mb-6">
                {[...Array(12)].map((_, i) => (
                  <motion.div
                    key={i}
                    className="w-1 bg-gradient-to-t from-blue-500 to-cyan-400 rounded-full"
                    animate={{ height: [12, Math.random() * 44 + 12, 12] }}
                    transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.05 }}
                  />
                ))}
              </div>

              <button 
                onClick={stopRecording}
                className="px-6 py-2 rounded-lg bg-rose-500/20 border border-rose-500/40 text-rose-400 hover:bg-rose-500/30 transition-all text-xs font-bold tracking-wider"
              >
                TERMINATE & BUFFER CAPTURE
              </button>
            </motion.div>
          )}

          {(currentStage === "uploading" || currentStage === "analyzing") && (
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center p-8 border border-slate-800 rounded-xl bg-slate-950/40"
            >
              {currentStage === "uploading" ? (
                <>
                  <p className="text-xs text-cyan-400 mb-2 font-bold tracking-widest animate-pulse">STREAMING BINARY PAYLOAD BUFFERS...</p>
                  <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden border border-slate-800 p-[2px]">
                    <motion.div 
                      className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full"
                      initial={{ width: "0%" }}
                      animate={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </>
              ) : (
                <>
                  <div className="w-10 h-10 border-2 border-t-cyan-400 border-r-cyan-400 border-slate-800 rounded-full animate-spin mb-4" />
                  <p className="text-xs text-slate-400 font-bold tracking-widest uppercase">Dual ASR Core Resolving Matrices Engine Active...</p>
                </>
              )}
            </motion.div>
          )}

          {currentStage === "success" && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }}
              className="space-y-4"
            >
              <div className="flex items-center justify-between bg-slate-950/80 p-3 rounded-lg border border-emerald-500/20 text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  <span className="text-emerald-400 font-bold">TRANSCRIPTION TELEMETRY MAP INGESTED</span>
                </div>
                <div className="text-slate-500">
                  ENGINE: <span className="text-cyan-400 uppercase font-bold">{engineUsed}</span> ({latency}s)
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Operational Transcript Preview (Editable)</label>
                <textarea
                  value={transcript}
                  onChange={(e) => setTranscript(e.target.value)}
                  className="w-full h-32 bg-slate-950 border border-slate-800 focus:border-cyan-500/40 rounded-xl p-4 text-xs font-mono leading-relaxed text-slate-200 focus:outline-none resize-none transition-colors"
                />
              </div>

              <div className="flex gap-4 pt-2">
                <button
                  onClick={() => { setCurrentStage("idle"); setAudioBlob(null); }}
                  className="w-1/3 py-2 text-xs border border-slate-800 hover:border-slate-700 rounded-lg text-slate-400 transition-colors"
                >
                  RE-RECORD FLUID
                </button>
                <button
                  onClick={handleFinalReportSubmission}
                  className="w-2/3 py-2 text-xs bg-gradient-to-r from-blue-600 to-cyan-500 hover:opacity-90 font-bold tracking-widest text-white shadow-[0_0_20px_rgba(6,182,212,0.15)] rounded-lg transition-all"
                >
                  DISPATCH INCIDENT REPORT MATRIX
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {audioBlob && currentStage === "idle" && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-4">
            <button
              onClick={executeAudioTranscriptionPipeline}
              className="w-full py-3 text-xs font-black tracking-widest bg-slate-950 hover:bg-slate-900 border border-cyan-500/20 text-cyan-400 rounded-xl shadow-md transition-all"
            >
              ⚡ INITIATE RECOGNITION PIPELINE ENGINE (GNANI / WHISPER)
            </button>
          </motion.div>
        )}

      </div>
    </div>
  );
}
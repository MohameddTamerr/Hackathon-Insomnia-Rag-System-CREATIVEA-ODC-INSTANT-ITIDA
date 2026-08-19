"use client";

import React, { useState } from "react";
import { X, Settings, Server, Key, Sliders, Globe, Check, Lock, Shield } from "lucide-react";
import { getCurrentUser } from "../lib/supabaseClient";

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: "en" | "ar";
  onToggleLang: () => void;
  userRole?: string;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  lang,
  onToggleLang,
  userRole = "user",
}) => {
  const [apiUrl, setApiUrl] = useState(
    typeof window !== "undefined"
      ? localStorage.getItem("somnus_api_url") || "http://127.0.0.1:8000"
      : "http://127.0.0.1:8000"
  );
  const [geminiKey, setGeminiKey] = useState(
    typeof window !== "undefined"
      ? localStorage.getItem("somnus_gemini_key") || ""
      : ""
  );
  const [topK, setTopK] = useState(3);
  const [saved, setSaved] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<any>(null);

  const isAdmin = userRole === "admin";

  if (!isOpen) return null;

  const handleSave = () => {
    if (typeof window !== "undefined") {
      localStorage.setItem("somnus_api_url", apiUrl);
      localStorage.setItem("somnus_gemini_key", geminiKey);
    }
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      onClose();
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
      <div className="bg-[#181c28] border border-[#2d3447] rounded-2xl w-full max-w-xl overflow-hidden shadow-2xl flex flex-col">
        {/* Header */}
        <div className="bg-[#1f2433] p-5 border-b border-[#2d3447] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
              <Settings className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100">
                System & AI Model Settings
              </h2>
              <p className="text-xs text-slate-400">
                Configure FastAPI backend, Gemini keys, and RAG thresholds
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-[#2a3042] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4 text-xs text-slate-300">
          {/* Backend API URL */}
          <div className="space-y-1.5">
            <label className="text-slate-300 font-semibold flex items-center gap-1.5">
              <Server className="w-4 h-4 text-emerald-400" />
              <span>FastAPI Backend URL</span>
            </label>
            <input
              type="text"
              value={apiUrl}
              onChange={(e) => setApiUrl(e.target.value)}
              placeholder="http://127.0.0.1:8000"
              className="w-full bg-[#1f2433] border border-[#2d3447] rounded-xl p-2.5 text-slate-100 font-mono text-xs focus:outline-none focus:border-emerald-500"
            />
            <span className="text-[11px] text-slate-500">
              Target endpoint for Clinical Hybrid RAG pipeline queries.
            </span>
          </div>

          {/* Gemini API Key */}
          <div className="space-y-1.5">
            <label className="text-slate-300 font-semibold flex items-center gap-1.5">
              <Key className="w-4 h-4 text-emerald-400" />
              <span>Gemini GenAI Key (Optional Client Override)</span>
            </label>
            <input
              type="password"
              value={geminiKey}
              onChange={(e) => setGeminiKey(e.target.value)}
              placeholder="AIzaSy..."
              className="w-full bg-[#1f2433] border border-[#2d3447] rounded-xl p-2.5 text-slate-100 font-mono text-xs focus:outline-none focus:border-emerald-500"
            />
            <span className="text-[11px] text-slate-500">
              For direct Gemini 2.5 Flash agentic verification if backend is offline.
            </span>
          </div>

          {/* Top-K Evidence Chunks Slider (Admin Only vs User Locked View) */}
          <div className="space-y-1.5 p-3 rounded-xl bg-[#1f2433] border border-[#2d3447]">
            <div className="flex justify-between items-center mb-1">
              <label className="text-slate-300 font-semibold flex items-center gap-1.5">
                <Sliders className="w-4 h-4 text-emerald-400" />
                <span>Reranked Evidence Top-K</span>
              </label>
              {isAdmin ? (
                <span className="font-mono text-emerald-400 font-bold px-2 py-0.5 rounded bg-emerald-950 border border-emerald-800">
                  {topK} chunks
                </span>
              ) : (
                <span className="font-mono text-slate-400 text-[11px] flex items-center gap-1 px-2 py-0.5 rounded bg-[#2a3042] border border-[#3d455d]">
                  <Lock className="w-3 h-3 text-amber-400" /> Default: 3 Chunks (Admin Managed)
                </span>
              )}
            </div>

            {isAdmin ? (
              <>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={topK}
                  onChange={(e) => setTopK(Number(e.target.value))}
                  className="w-full accent-emerald-500 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-500">
                  <span>1 (Fastest)</span>
                  <span>3 (Default)</span>
                  <span>10 (Comprehensive)</span>
                </div>
              </>
            ) : (
              <p className="text-[11px] text-slate-500">
                Top-K retrieval parameter is managed centrally by the Chief Administrator.
              </p>
            )}
          </div>

          {/* Live System Diagnostics & Test Connection */}
          <div className="pt-3 border-t border-[#2d3447] space-y-2">
            <span className="font-semibold text-slate-300 flex items-center gap-1.5">
              <Check className="w-4 h-4 text-emerald-400" />
              <span>Live System Diagnostic & Test Connection</span>
            </span>

            <button
              type="button"
              onClick={async () => {
                setTesting(true);
                setTestResult(null);
                const res: any = {};
                
                try {
                  const user = await getCurrentUser();
                  res.supabase = user ? `Connected (User: ${user.email || "Guest"})` : "Connected (Guest Session)";
                } catch (e: any) {
                  res.supabase = `Error: ${e.message}`;
                }

                try {
                  const healthRes = await fetch(`${apiUrl}/api/health`);
                  if (healthRes.ok) {
                    const hData = await healthRes.json();
                    res.backend = `Online (${hData.device.toUpperCase()}, ${hData.indexed_chunks} Chunks Indexed)`;
                  } else {
                    res.backend = `Offline / Fallback mode active (Status: ${healthRes.status})`;
                  }
                } catch (e: any) {
                  res.backend = "Offline (Client-side Grounded RAG Fallback active)";
                }

                setTestResult(res);
                setTesting(false);
              }}
              className="w-full py-2 px-3 rounded-xl bg-[#2a3042] border border-emerald-500/40 text-emerald-300 font-bold hover:bg-[#32394e] transition-all flex items-center justify-center gap-2"
            >
              {testing ? "Testing Connections..." : "Test Backend RAG & Database"}
            </button>

            {testResult && (
              <div className="p-3 rounded-xl bg-[#131722] border border-[#2d3447] space-y-1.5 font-mono text-[11px]">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Database (Supabase):</span>
                  <span className="text-emerald-400 font-bold">{testResult.supabase}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Clinical RAG Backend:</span>
                  <span className="text-teal-400 font-bold">{testResult.backend}</span>
                </div>
              </div>
            )}
          </div>

          {/* Language Toggle */}
          <div className="pt-2 border-t border-[#2d3447] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-emerald-400" />
              <span className="font-semibold text-slate-300">Interface Language</span>
            </div>
            <button
              type="button"
              onClick={onToggleLang}
              className="px-4 py-1.5 rounded-xl bg-[#1f2433] border border-[#2d3447] hover:border-emerald-500 text-slate-200 text-xs font-semibold"
            >
              {lang === "en" ? "English (LTR)" : "العربية (RTL)"}
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-[#1f2433] border-t border-[#2d3447] flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-[#2a3042] hover:bg-[#32394e] text-slate-300 text-xs font-semibold"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="flex items-center gap-2 px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition-all shadow-md"
          >
            {saved ? (
              <>
                <Check className="w-4 h-4" />
                <span>Saved!</span>
              </>
            ) : (
              <span>Save Configuration</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

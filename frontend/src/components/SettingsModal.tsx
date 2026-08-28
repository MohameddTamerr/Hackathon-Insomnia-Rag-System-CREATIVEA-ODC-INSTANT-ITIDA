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

  const isAdmin = userRole === "admin" || userRole === "owner";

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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in select-none">
      <div className="bg-[#161834] border border-[#2c2f5a] rounded-3xl w-full max-w-xl overflow-hidden shadow-2xl flex flex-col">
        {/* Header */}
        <div className="bg-[#1b1e40] p-5 border-b border-[#2c2f5a] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-violet-600/20 border border-violet-500/40 flex items-center justify-center text-violet-400">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100">
                {lang === "en" ? "System & Model Settings" : "إعدادات النظام والنموذج"}
              </h2>
              <p className="text-xs text-slate-400">
                {lang === "en" ? "Configure backend connection and AI parameters" : "تكوين اتصال الواجهة الخلفية ومعلمات الذكاء الاصطناعي"}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-100 hover:bg-[#282c58] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4 text-xs text-slate-300">
          {/* Backend API URL */}
          <div className="space-y-1.5">
            <label className="text-slate-300 font-semibold flex items-center gap-1.5">
              <Server className="w-4 h-4 text-violet-400" />
              <span>{lang === "en" ? "FastAPI Backend URL" : "عنوان خادم FastAPI"}</span>
            </label>
            <input
              type="text"
              value={apiUrl}
              onChange={(e) => setApiUrl(e.target.value)}
              placeholder="http://127.0.0.1:8000"
              className="w-full bg-[#1e2042] border border-[#2e3260] rounded-xl p-2.5 text-slate-100 text-xs focus:outline-none focus:border-violet-500 font-mono"
            />
          </div>

          {/* Gemini API Key */}
          <div className="space-y-1.5">
            <label className="text-slate-300 font-semibold flex items-center gap-1.5">
              <Key className="w-4 h-4 text-violet-400" />
              <span>{lang === "en" ? "Gemini API Key (Optional Override)" : "مفتاح Gemini API (اختياري)"}</span>
            </label>
            <input
              type="password"
              value={geminiKey}
              onChange={(e) => setGeminiKey(e.target.value)}
              placeholder="AIzaSy..."
              className="w-full bg-[#1e2042] border border-[#2e3260] rounded-xl p-2.5 text-slate-100 text-xs focus:outline-none focus:border-violet-500 font-mono"
            />
          </div>

          {/* Top-K Chunks Slider */}
          <div className="space-y-1.5 p-3 rounded-2xl bg-[#1e2042] border border-[#2e3260]">
            <div className="flex justify-between items-center mb-1">
              <label className="text-slate-300 font-semibold flex items-center gap-1.5">
                <Sliders className="w-4 h-4 text-violet-400" />
                <span>{lang === "en" ? "Evidence Top-K" : "أفضل K للأدلة"}</span>
              </label>
              {isAdmin ? (
                <span className="font-mono text-violet-300 font-bold px-2 py-0.5 rounded bg-violet-950 border border-violet-700">
                  {topK} chunks
                </span>
              ) : (
                <span className="text-slate-400 text-[11px] flex items-center gap-1 px-2 py-0.5 rounded bg-[#282c58]">
                  <Lock className="w-3 h-3 text-amber-400" /> Default: 3 Chunks
                </span>
              )}
            </div>

            {isAdmin && (
              <>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={topK}
                  onChange={(e) => setTopK(Number(e.target.value))}
                  className="w-full accent-violet-500 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-500">
                  <span>1 (Fastest)</span>
                  <span>3 (Default)</span>
                  <span>10 (Comprehensive)</span>
                </div>
              </>
            )}
          </div>

          {/* Diagnostics Test */}
          <div className="pt-2 border-t border-[#2c2f5a] space-y-2">
            <button
              type="button"
              onClick={async () => {
                setTesting(true);
                setTestResult(null);
                const res: any = {};
                
                try {
                  const user = await getCurrentUser();
                  res.supabase = user ? `Connected (${user.email || "Active"})` : "Connected (Guest)";
                } catch (e: any) {
                  res.supabase = `Error: ${e.message}`;
                }

                try {
                  const healthRes = await fetch(`${apiUrl}/api/health`);
                  if (healthRes.ok) {
                    const hData = await healthRes.json();
                    res.backend = `Online (${hData.device.toUpperCase()}, ${hData.indexed_chunks} Chunks)`;
                  } else {
                    res.backend = `Offline (Status: ${healthRes.status})`;
                  }
                } catch (e: any) {
                  res.backend = "Offline (Client Fallback Active)";
                }

                setTestResult(res);
                setTesting(false);
              }}
              className="w-full py-2.5 px-3 rounded-xl bg-[#25284e] border border-violet-500/40 text-violet-200 font-bold hover:bg-[#303466] transition-all flex items-center justify-center gap-2"
            >
              {testing ? "Testing..." : "Test Backend & Database Connection"}
            </button>

            {testResult && (
              <div className="p-3 rounded-xl bg-[#111327] border border-[#2c2f5a] space-y-1 font-mono text-[11px]">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Database:</span>
                  <span className="text-violet-300 font-bold">{testResult.supabase}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Backend RAG:</span>
                  <span className="text-cyan-300 font-bold">{testResult.backend}</span>
                </div>
              </div>
            )}
          </div>

          {/* Language Toggle */}
          <div className="pt-2 border-t border-[#2c2f5a] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-violet-400" />
              <span className="font-semibold text-slate-300">
                {lang === "en" ? "Language" : "اللغة"}
              </span>
            </div>
            <button
              type="button"
              onClick={onToggleLang}
              className="px-4 py-1.5 rounded-xl bg-[#1e2042] border border-[#2e3260] hover:border-violet-500 text-slate-200 text-xs font-semibold transition-all"
            >
              {lang === "en" ? "English (LTR)" : "العربية (RTL)"}
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-[#111327] border-t border-[#2c2f5a] flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-[#22264c] hover:bg-[#2c3160] text-slate-300 text-xs font-semibold"
          >
            {lang === "en" ? "Cancel" : "إلغاء"}
          </button>
          <button
            onClick={handleSave}
            className="flex items-center gap-2 px-5 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-bold text-xs transition-all shadow-md shadow-violet-600/30"
          >
            {saved ? (
              <>
                <Check className="w-4 h-4" />
                <span>{lang === "en" ? "Saved!" : "تم الحفظ!"}</span>
              </>
            ) : (
              <span>{lang === "en" ? "Save Settings" : "حفظ الإعدادات"}</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

"use client";

import React, { useState } from "react";
import {
  Moon,
  Clock,
  Star,
  TrendingUp,
  Plus,
  Shield,
  ArrowRight,
  FileText,
  CheckCircle2,
  X
} from "lucide-react";
import { EvidenceItem } from "../lib/types";
import { NeuralBrainSVG } from "./NeuralBrainSVG";

interface SourceInspectorProps {
  lang: "en" | "ar";
  isOpen?: boolean;
  onClose?: () => void;
  evidence: EvidenceItem[];
  highlightedChunkId?: string;
  onOpenSleepModal?: () => void;
  onOpenAboutModal?: () => void;
  theme?: "dark" | "light";
}

export const SourceInspector: React.FC<SourceInspectorProps> = ({
  lang,
  isOpen = true,
  onClose,
  evidence,
  highlightedChunkId,
  onOpenSleepModal,
  onOpenAboutModal,
  theme = "dark",
}) => {
  const isLight = theme === "light";
  const [activeTab, setActiveTab] = useState<"widgets" | "evidence">(
    evidence && evidence.length > 0 ? "evidence" : "widgets"
  );

  const hasEvidence = evidence && evidence.length > 0;
  const primaryEvidence = hasEvidence ? evidence[0] : null;

  return (
    <>
      {/* Mobile/Tablet Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-30 xl:hidden transition-opacity"
        />
      )}

      {/* Main Source Inspector Drawer */}
      <aside
        className={`w-80 sm:w-88 flex flex-col h-full shrink-0 z-40 select-none overflow-y-auto scrollbar-thin p-5 gap-5 border-l transition-all duration-300 ${
          isLight
            ? "bg-white border-[#eef1f6] text-slate-800"
            : "bg-[#111325] border-[#242749] text-slate-100"
        } ${
          isOpen
            ? "fixed xl:relative inset-y-0 right-0 translate-x-0 shadow-2xl xl:shadow-none"
            : "fixed xl:relative inset-y-0 right-0 translate-x-full xl:translate-x-0 hidden xl:flex"
        }`}
      >
        {/* Mobile Header with Close Button */}
        <div className="flex items-center justify-between xl:hidden pb-2 border-b border-white/10">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-violet-600" />
            <h3 className="font-bold text-sm">
              {lang === "en" ? "Clinical Inspector" : "الفاحص السريري"}
            </h3>
          </div>
          {onClose && (
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-[#1a1c3d] text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Evidence Toggle Tab if citations are active */}
        {hasEvidence && (
          <div
            className={`flex p-1 rounded-2xl border text-xs font-semibold ${
              isLight
                ? "bg-slate-100 border-slate-200"
                : "bg-[#181a36] border-[#2a2d54]"
            }`}
          >
            <button
              onClick={() => setActiveTab("widgets")}
              className={`flex-1 py-2 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                activeTab === "widgets"
                  ? isLight
                    ? "bg-white text-violet-700 font-bold shadow-sm"
                    : "bg-violet-600 text-white font-bold shadow-md shadow-violet-600/30"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
              <span>{lang === "en" ? "Overview" : "نظرة عامة"}</span>
            </button>
            <button
              onClick={() => setActiveTab("evidence")}
              className={`flex-1 py-2 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                activeTab === "evidence"
                  ? isLight
                    ? "bg-white text-violet-700 font-bold shadow-sm"
                    : "bg-violet-600 text-white font-bold shadow-md shadow-violet-600/30"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>
                {lang === "en" ? "Evidence" : "الأدلة"} ({evidence.length})
              </span>
            </button>
          </div>
        )}

        {/* 1. EVIDENCE TAB */}
        {activeTab === "evidence" && hasEvidence ? (
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-violet-600" />
                <h3 className={`font-bold text-sm ${isLight ? "text-slate-900" : "text-slate-100"}`}>
                  {lang === "en" ? "Clinical Evidence" : "الأدلة السريرية"}
                </h3>
              </div>
              <button
                onClick={() => setActiveTab("widgets")}
                className="text-xs text-violet-600 hover:text-violet-700 font-semibold"
              >
                {lang === "en" ? "Back" : "رجوع"}
              </button>
            </div>

            {/* Evidence Cards */}
            <div className="flex flex-col gap-3">
              {evidence.map((item, idx) => {
                const isHighlighted = item.chunk_id === highlightedChunkId;
                return (
                  <div
                    key={idx}
                    className={`rounded-2xl p-4 border transition-all ${
                      isHighlighted
                        ? isLight
                          ? "bg-violet-50/70 border-violet-300 shadow-md ring-1 ring-violet-400"
                          : "bg-[#1a1b42] border-violet-500/70 shadow-lg shadow-violet-950/40 ring-1 ring-violet-500"
                        : isLight
                        ? "bg-slate-50 border-slate-200"
                        : "bg-[#14152f] border-[#22244f]"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-violet-600 dark:text-violet-400 leading-tight">
                          {item.source}
                        </span>
                        {item.section && (
                          <span className="text-[10.5px] text-slate-400 font-mono mt-0.5 line-clamp-1">
                            {item.section}
                          </span>
                        )}
                      </div>
                      {item.page && (
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono shrink-0 font-bold ${
                          isLight ? "bg-violet-100 text-violet-700" : "bg-violet-950 text-violet-300"
                        }`}>
                          {lang === "en" ? `Page ${item.page}` : `ص ${item.page}`}
                        </span>
                      )}
                    </div>

                    <p className={`text-xs leading-relaxed italic line-clamp-6 ${
                      isLight ? "text-slate-700" : "text-slate-300"
                    }`}>
                      "{item.text}"
                    </p>

                    <div className="mt-3 pt-2.5 border-t border-slate-200/50 dark:border-white/5 flex items-center justify-between text-[10.5px]">
                      <span className="font-mono text-slate-400">{item.chunk_id || `chunk-${idx + 1}`}</span>
                      <span className="font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        {lang === "en" ? "Grounded" : "موثق سريرياً"}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          /* 2. OVERVIEW / WIDGETS TAB */
          <div className="flex flex-col gap-5">
            {/* Sleep Score Gauge Widget */}
            <div
              className={`rounded-2xl p-5 border transition-all ${
                isLight
                  ? "bg-white border-slate-100 shadow-sm"
                  : "bg-gradient-to-br from-[#181a38] to-[#12142e] border-[#292c57]"
              }`}
            >
              <div className="flex items-center justify-between mb-4">
                <span className={`text-xs font-bold ${isLight ? "text-slate-700" : "text-slate-300"}`}>
                  {lang === "en" ? "Sleep Score" : "مؤشر جودة النوم"}
                </span>
                <span className="text-[11px] font-bold text-violet-600 dark:text-violet-400 bg-violet-100 dark:bg-violet-950/60 px-2 py-0.5 rounded-full border border-violet-300 dark:border-violet-800/40">
                  {lang === "en" ? "Good" : "جيد"}
                </span>
              </div>

              {/* Centered Circular Progress Gauge with 72 */}
              <div className="flex justify-center my-3 relative">
                <div className="relative w-32 h-32 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 120 120">
                    {/* Background Track */}
                    <circle
                      cx="60"
                      cy="60"
                      r="48"
                      stroke={isLight ? "#f1f5f9" : "#1f2247"}
                      strokeWidth="10"
                      fill="transparent"
                    />
                    {/* Purple Value Ring (72%) */}
                    <circle
                      cx="60"
                      cy="60"
                      r="48"
                      stroke="url(#scoreGradient)"
                      strokeWidth="10"
                      strokeDasharray="301.6"
                      strokeDashoffset={301.6 * (1 - 0.72)}
                      strokeLinecap="round"
                      fill="transparent"
                      className="transition-all duration-1000 ease-out"
                    />
                    <defs>
                      <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#8b5cf6" />
                        <stop offset="100%" stopColor="#6366f1" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <div className="absolute flex flex-col items-center justify-center text-center">
                    <span className={`text-3xl font-extrabold tracking-tight ${isLight ? "text-slate-900" : "text-white"}`}>
                      72
                    </span>
                    <span className={`text-[10px] font-bold uppercase tracking-wider ${isLight ? "text-slate-400" : "text-slate-500"}`}>
                      {lang === "en" ? "out of 100" : "من 100"}
                    </span>
                  </div>
                </div>
              </div>

              {/* 3 Metric Rows */}
              <div className="space-y-2 mt-4 pt-4 border-t border-slate-100 dark:border-[#22244f]">
                <div className="flex items-center justify-between text-xs">
                  <span className={`flex items-center gap-1.5 ${isLight ? "text-slate-500" : "text-slate-400"}`}>
                    <Clock className="w-3.5 h-3.5 text-violet-600" />
                    {lang === "en" ? "Avg. Duration" : "متوسط المدة"}
                  </span>
                  <span className={`font-bold ${isLight ? "text-slate-800" : "text-slate-200"}`}>
                    {lang === "en" ? "6h 45m" : "٦ س ٤٥ د"}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className={`flex items-center gap-1.5 ${isLight ? "text-slate-500" : "text-slate-400"}`}>
                    <Star className="w-3.5 h-3.5 text-amber-500" />
                    {lang === "en" ? "Deep Sleep" : "النوم العميق"}
                  </span>
                  <span className={`font-bold ${isLight ? "text-slate-800" : "text-slate-200"}`}>1h 20m</span>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className={`flex items-center gap-1.5 ${isLight ? "text-slate-500" : "text-slate-400"}`}>
                    <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
                    {lang === "en" ? "Sleep Efficiency" : "كفاءة النوم"}
                  </span>
                  <span className={`font-bold ${isLight ? "text-slate-800" : "text-slate-200"}`}>84%</span>
                </div>
              </div>

              {/* Add Log Entry Button */}
              <button
                onClick={onOpenSleepModal}
                className="w-full mt-4 py-2.5 rounded-xl border border-violet-500/30 text-violet-600 dark:text-violet-400 bg-violet-50/60 dark:bg-violet-950/30 hover:bg-violet-100 dark:hover:bg-violet-900/40 text-xs font-bold flex items-center justify-center gap-1.5 transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{lang === "en" ? "Add Log Entry" : "إضافة سجل نوم"}</span>
              </button>
            </div>

            {/* About Somnus Card with Glowing Brain Graphic */}
            <div
              className={`rounded-2xl p-5 border transition-all relative overflow-hidden flex flex-col justify-between ${
                isLight
                  ? "bg-white border-slate-100 shadow-sm"
                  : "bg-gradient-to-br from-[#181a38] to-[#12142e] border-[#292c57]"
              }`}
            >
              <div className="flex items-center gap-2 mb-2">
                <Shield className="w-4 h-4 text-violet-600" />
                <h3 className={`text-xs font-bold ${isLight ? "text-slate-900" : "text-white"}`}>
                  {lang === "en" ? "About Somnus" : "عن سومنوس"}
                </h3>
              </div>

              <p className={`text-xs leading-relaxed mb-3 ${isLight ? "text-slate-600" : "text-slate-300"}`}>
                {lang === "en"
                  ? "Somnus uses advanced AI and trusted clinical guidelines to provide you with accurate, evidence-based information about insomnia."
                  : "يستخدم سومنوس الذكاء الاصطناعي المتقدم والإرشادات السريرية الموثوقة لتزويدك بمعلومات دقيقة ومبنية على الأدلة حول الأرق."}
              </p>

              <button
                onClick={onOpenAboutModal}
                className="flex items-center gap-1 text-xs font-bold text-violet-600 hover:text-violet-700 transition-colors w-fit z-10 mt-1"
              >
                <span>{lang === "en" ? "Learn more" : "اعرف المزيد"}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              {/* Animated Glowing 3D Neural Brain Graphic */}
              <div className="w-full flex justify-end -mt-3 -mb-1 pointer-events-none">
                <div className="relative w-36 h-28 overflow-hidden rounded-2xl animate-brain-pulse">
                  <img
                    src="/brain_illustration.png"
                    alt="Neural brain"
                    className="w-full h-full object-contain filter drop-shadow-[0_0_15px_rgba(124,58,237,0.65)]"
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </aside>
    </>
  );
};

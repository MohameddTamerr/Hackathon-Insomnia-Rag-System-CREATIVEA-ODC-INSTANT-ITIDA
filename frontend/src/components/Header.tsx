"use client";

import React from "react";
import { Search, MoreVertical, Globe, ShieldAlert, Sparkles, BookOpen } from "lucide-react";
import { en } from "../locales/en";
import { ar } from "../locales/ar";

interface HeaderProps {
  title: string;
  lang: "en" | "ar";
  onToggleLang: () => void;
  onOpenEmergencyModal: () => void;
  onOpenSettingsModal: () => void;
  onToggleInspector: () => void;
  isInspectorOpen: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  title,
  lang,
  onToggleLang,
  onOpenEmergencyModal,
  onOpenSettingsModal,
  onToggleInspector,
  isInspectorOpen,
}) => {
  const t = lang === "en" ? en : ar;

  return (
    <header className="h-16 bg-[#161923] border-b border-[#202534] px-6 flex items-center justify-between select-none z-10">
      {/* Active Conversation Title */}
      <div className="flex items-center gap-3">
        <h1 className="text-base font-bold text-slate-100 tracking-tight flex items-center gap-2">
          <span>{title || (lang === "en" ? "Clinical Consultation" : "استشارة سريرية")}</span>
        </h1>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-3">
        {/* Emergency Protocol Badge */}
        <button
          onClick={onOpenEmergencyModal}
          className="flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold tracking-wide uppercase transition-all shadow-md bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/25 hover:border-emerald-400"
        >
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
          <span>{t.emergencyProtocol}</span>
        </button>

        {/* Source Inspector Toggle */}
        <button
          onClick={onToggleInspector}
          title={isInspectorOpen ? "Close Inspector" : "Open Source Inspector"}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
            isInspectorOpen
              ? "bg-[#202534] border-emerald-500/50 text-emerald-400"
              : "bg-[#161923] border-[#2a3042] text-slate-400 hover:text-slate-200 hover:bg-[#202534]"
          }`}
        >
          <BookOpen className="w-3.5 h-3.5 text-emerald-400" />
          <span>{t.sourceInspector}</span>
        </button>

        {/* Language Button */}
        <button
          onClick={onToggleLang}
          title={lang === "en" ? "تبديل إلى العربية (RTL)" : "Switch to English"}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#202534] border border-[#2d3447] text-slate-300 hover:text-emerald-400 hover:border-emerald-500/50 transition-all text-xs font-bold"
        >
          <Globe className="w-3.5 h-3.5 text-emerald-400" />
          <span>{lang === "en" ? "English" : "العربية"}</span>
        </button>

        {/* Search Icon */}
        <button
          onClick={onOpenSettingsModal}
          className="p-2 rounded-lg bg-[#202534] text-slate-400 hover:text-slate-200 hover:bg-[#282e40] transition-colors"
          title="Search & Settings"
        >
          <Search className="w-4 h-4" />
        </button>

        {/* Options */}
        <button
          onClick={onOpenSettingsModal}
          className="p-2 rounded-lg bg-[#202534] text-slate-400 hover:text-slate-200 hover:bg-[#282e40] transition-colors"
          title="Settings"
        >
          <MoreVertical className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};

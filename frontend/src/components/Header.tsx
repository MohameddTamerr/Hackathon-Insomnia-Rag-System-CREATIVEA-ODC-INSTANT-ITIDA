"use client";

import React from "react";
import { Bell, Plus, MessageSquare, LogOut, Radio, Sparkles, Mic, Menu, FileText, PanelRight } from "lucide-react";

interface HeaderProps {
  title: string;
  lang: "en" | "ar";
  onToggleLang: () => void;
  onOpenEmergencyModal: () => void;
  onOpenSettingsModal: () => void;
  onToggleInspector: () => void;
  isInspectorOpen: boolean;
  userEmail?: string | null;
  onNewChat?: () => void;
  onSignOut?: () => void;
  onOpenLiveVoice?: () => void;
  onToggleMobileSidebar?: () => void;
  theme?: "dark" | "light";
}

export const Header: React.FC<HeaderProps> = ({
  title,
  lang,
  onToggleLang,
  onOpenEmergencyModal,
  onOpenSettingsModal,
  onToggleInspector,
  isInspectorOpen,
  userEmail,
  onNewChat,
  onSignOut,
  onOpenLiveVoice,
  onToggleMobileSidebar,
  theme = "dark",
}) => {
  const isLight = theme === "light";

  // Extract display name
  const displayName = userEmail
    ? userEmail.split("@")[0].replace(/[._-]/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())
    : (lang === "en" ? "Patient" : "مريض");

  const initial = displayName[0]?.toUpperCase() || "P";

  return (
    <header
      className={`h-[68px] sm:h-[72px] px-3 sm:px-6 md:px-8 flex items-center justify-between select-none z-10 transition-colors border-b shrink-0 ${
        isLight
          ? "bg-white border-[#eef1f6] text-slate-800"
          : "bg-[#13132a]/90 backdrop-blur-xl border-[#2a2a4a]/50 text-white"
      }`}
    >
      {/* Left: Mobile Hamburger Menu & Greeting */}
      <div className="flex items-center gap-2.5 sm:gap-3 truncate">
        {/* Mobile Hamburger Button */}
        {onToggleMobileSidebar && (
          <button
            onClick={onToggleMobileSidebar}
            className={`p-2 rounded-xl border md:hidden transition-colors ${
              isLight
                ? "bg-slate-100 text-slate-700 hover:bg-slate-200 border-slate-200"
                : "bg-[#1e2042] text-slate-300 hover:bg-[#2a2d59] border-[#2e3366]"
            }`}
            title="Open Menu"
          >
            <Menu className="w-4 h-4" />
          </button>
        )}

        {/* Greeting Text */}
        <div className="flex flex-col truncate">
          <h1
            className={`text-sm sm:text-lg md:text-xl font-bold tracking-tight flex items-center gap-1.5 truncate ${
              isLight ? "text-slate-900" : "text-white"
            }`}
          >
            <span className="truncate">{lang === "en" ? `Hello, ${displayName}` : `مرحباً، ${displayName}`}</span>
            <span className="text-sm sm:text-base shrink-0">👋</span>
          </h1>
          <p className={`text-[10px] sm:text-xs truncate hidden sm:block ${isLight ? "text-slate-500" : "text-slate-400"}`}>
            {lang === "en" ? "How can I help you today?" : "كيف يمكنني مساعدتك اليوم؟"}
          </p>
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-1.5 sm:gap-2.5 md:gap-3 shrink-0">
        {/* Live Voice Chat Mode Button */}
        {onOpenLiveVoice && (
          <button
            onClick={onOpenLiveVoice}
            className="flex items-center gap-1 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl sm:rounded-2xl text-[11px] sm:text-xs font-bold transition-all shadow-md active:scale-95 bg-gradient-to-r from-violet-600 via-indigo-600 to-purple-600 text-white shadow-violet-500/25 hover:shadow-violet-500/40 hover:scale-105"
            title="Start Live Conversational Voice Mode"
          >
            <Radio className="w-3.5 h-3.5 animate-pulse text-emerald-300 shrink-0" />
            <span className="hidden sm:inline">{lang === "en" ? "Live Voice" : "صوتي مباشر"}</span>
          </button>
        )}

        {/* New Chat Button */}
        <button
          onClick={onNewChat}
          className={`flex items-center gap-1.5 px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-xl sm:rounded-2xl text-xs sm:text-sm font-semibold transition-all shadow-sm active:scale-95 ${
            isLight
              ? "bg-white hover:bg-violet-50 text-violet-600 border border-violet-200 shadow-violet-100"
              : "bg-violet-600 hover:bg-violet-500 text-white shadow-violet-500/25"
          }`}
          title="New Chat"
        >
          <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          <span className="hidden md:inline">{lang === "en" ? "New Chat" : "محادثة جديدة"}</span>
        </button>

        {/* Evidence / Inspector Toggle Button (visible on tablet & mobile) */}
        <button
          onClick={onToggleInspector}
          className={`p-2 sm:p-2.5 rounded-xl sm:rounded-2xl border transition-all ${
            isInspectorOpen
              ? "bg-violet-600/20 text-violet-400 border-violet-500/50"
              : isLight
              ? "bg-white border-slate-200 text-slate-600 hover:text-violet-600 hover:border-violet-300"
              : "bg-[#1a1a35] border-[#2a2a4a] text-slate-400 hover:text-violet-400 hover:border-violet-500/40"
          }`}
          title="Toggle Clinical Evidence Inspector"
        >
          <PanelRight className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
        </button>

        {/* Notification Bell */}
        <button
          onClick={onOpenEmergencyModal}
          className={`relative p-2 sm:p-2.5 rounded-xl sm:rounded-2xl border transition-all ${
            isLight
              ? "bg-white border-slate-200 text-slate-600 hover:text-violet-600 hover:border-violet-300"
              : "bg-[#1a1a35] border-[#2a2a4a] text-slate-400 hover:text-violet-400 hover:border-violet-500/40"
          }`}
          title="Notifications & Alerts"
        >
          <Bell className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-violet-500"></span>
        </button>

        {/* User Avatar Circle */}
        <button
          onClick={onOpenSettingsModal}
          className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center font-bold text-xs sm:text-sm transition-all hover:scale-105 shadow-sm shrink-0 ${
            isLight
              ? "bg-[#ede9fe] text-violet-700 border border-violet-200"
              : "bg-gradient-to-br from-violet-600 to-purple-700 text-white shadow-violet-500/20"
          }`}
          title={userEmail ? `Logged in: ${userEmail}` : "Profile"}
        >
          {initial}
        </button>
      </div>
    </header>
  );
};

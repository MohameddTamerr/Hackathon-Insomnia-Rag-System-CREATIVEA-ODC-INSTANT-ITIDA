"use client";

import React from "react";
import {
  MessageSquare,
  Network,
  FlaskConical,
  Database,
  Moon,
  Sun,
  Globe,
  LogOut,
  Shield,
  Crown,
  User,
  UserCheck,
  Watch
} from "lucide-react";
import { signOutUser } from "../lib/supabaseClient";

interface RailSidebarProps {
  activeNav: "chats" | "protocolBuilder" | "clinicalTrials" | "knowledgeBase" | "smartwatch";
  onSelectNav: (nav: "chats" | "protocolBuilder" | "clinicalTrials" | "knowledgeBase" | "smartwatch") => void;
  lang: "en" | "ar";
  onToggleLang: () => void;
  theme: "dark" | "light";
  onToggleTheme: () => void;
  onOpenAuth: () => void;
  userEmail?: string | null;
  userRole?: string;
  onOpenAdminDashboard?: () => void;
}

export const RailSidebar: React.FC<RailSidebarProps> = ({
  activeNav,
  onSelectNav,
  lang,
  onToggleLang,
  theme,
  onToggleTheme,
  onOpenAuth,
  userEmail,
  userRole = "user",
  onOpenAdminDashboard,
}) => {
  const isOwner = userRole === "owner" || userEmail === "easyyapp@gmail.com" || userEmail?.includes("owner");
  const isAdmin = isOwner || userRole === "admin" || userEmail?.includes("admin");

  return (
    <div className="w-16 bg-[#0d0f15] border-r border-[#1e222d] flex flex-col items-center justify-between py-4 shrink-0 select-none z-20 transition-colors">
      {/* Top Logo */}
      <div className="flex flex-col items-center gap-6">
        {/* Brand Somnus Logo (High Visibility) */}
        <div
          onClick={() => onSelectNav("chats")}
          className="w-11 h-11 rounded-2xl overflow-hidden cursor-pointer shadow-lg shadow-emerald-500/30 hover:scale-105 transition-all border-2 border-emerald-500/60 bg-[#0f1118] flex items-center justify-center p-0.5"
          title="Somnus Clinical Decision Support System"
        >
          <img
            src="/somnuslogo_square.jpg"
            alt="Somnus Logo"
            className="w-full h-full object-cover rounded-xl"
            onError={(e) => {
              // fallback if square not loaded
              (e.target as HTMLImageElement).src = "/somnuslogo.jpg";
            }}
          />
        </div>

        {/* Navigation Rail Icons */}
        <div className="flex flex-col items-center gap-3">
          {/* Chats Icon */}
          <button
            onClick={() => onSelectNav("chats")}
            title="Consultation Chats"
            className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
              activeNav === "chats"
                ? "bg-emerald-500 text-slate-950 font-bold shadow-md shadow-emerald-500/30"
                : "text-slate-400 hover:text-slate-200 hover:bg-[#1a1e29]"
            }`}
          >
            <MessageSquare className="w-5 h-5" />
          </button>

          {/* Protocol Network Icon */}
          <button
            onClick={() => onSelectNav("protocolBuilder")}
            title="Protocol Builder"
            className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
              activeNav === "protocolBuilder"
                ? "bg-emerald-500 text-slate-950 font-bold shadow-md shadow-emerald-500/30"
                : "text-slate-400 hover:text-slate-200 hover:bg-[#1a1e29]"
            }`}
          >
            <Network className="w-5 h-5" />
          </button>

          {/* Clinical Trials & Benchmark Icon */}
          <button
            onClick={() => onSelectNav("clinicalTrials")}
            title="Clinical RAG Benchmark"
            className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
              activeNav === "clinicalTrials"
                ? "bg-emerald-500 text-slate-950 font-bold shadow-md shadow-emerald-500/30"
                : "text-slate-400 hover:text-slate-200 hover:bg-[#1a1e29]"
            }`}
          >
            <FlaskConical className="w-5 h-5" />
          </button>

          {/* Smart Watch Wearables Live Sync & Auto-Diagnosis */}
          <button
            onClick={() => onSelectNav("smartwatch")}
            title="Smart Watch Live Sync & Auto-Diagnosis"
            className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
              activeNav === "smartwatch"
                ? "bg-cyan-500 text-slate-950 font-bold shadow-md shadow-cyan-500/30"
                : "text-cyan-400 hover:text-cyan-200 hover:bg-[#1a1e29]"
            }`}
          >
            <Watch className="w-5 h-5" />
          </button>

          {/* Knowledgebase Icon */}
          <button
            onClick={() => onSelectNav("knowledgeBase")}
            title="Guidelines Knowledgebase"
            className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
              activeNav === "knowledgeBase"
                ? "bg-emerald-500 text-slate-950 font-bold shadow-md shadow-emerald-500/30"
                : "text-slate-400 hover:text-slate-200 hover:bg-[#1a1e29]"
            }`}
          >
            <Database className="w-5 h-5" />
          </button>

          {/* Admin & Owner Dashboard Shield Icon */}
          {isAdmin && onOpenAdminDashboard && (
            <button
              onClick={onOpenAdminDashboard}
              title="Admin Analytics & System Control"
              className="w-10 h-10 rounded-xl flex items-center justify-center bg-amber-950/60 border border-amber-500/50 text-amber-400 hover:bg-amber-900/70 hover:scale-105 transition-all shadow-lg shadow-amber-500/20"
            >
              <Shield className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Bottom Controls */}
      <div className="flex flex-col items-center gap-3">
        {/* Language Toggle Button */}
        <button
          onClick={onToggleLang}
          title={lang === "en" ? "تبديل إلى العربية (RTL)" : "Switch to English"}
          className="w-10 h-10 rounded-xl flex flex-col items-center justify-center text-slate-400 hover:text-emerald-400 hover:bg-[#1a1e29] transition-all text-[11px] font-bold"
        >
          <Globe className="w-4 h-4 mb-0.5 text-emerald-400" />
          <span>{lang === "en" ? "EN" : "عربي"}</span>
        </button>

        {/* Day/Night Theme Pill Toggle (Working Live) */}
        <button
          onClick={onToggleTheme}
          title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
          className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-400 hover:text-emerald-400 hover:bg-[#1a1e29] transition-colors"
        >
          {theme === "dark" ? (
            <Sun className="w-5 h-5 text-amber-400 hover:scale-110 transition-transform" />
          ) : (
            <Moon className="w-5 h-5 text-indigo-600 hover:scale-110 transition-transform" />
          )}
        </button>

        {/* User Profile Avatar with OWNER / CLINICIAN Badge */}
        <div className="flex flex-col items-center gap-1.5 mt-1">
          <div
            onClick={onOpenAuth}
            className="relative cursor-pointer group"
            title={userEmail ? `Logged in: ${userEmail} (${isOwner ? 'Owner' : isAdmin ? 'Admin' : 'Clinician'})` : "Sign In / Register"}
          >
            <div className={`w-9 h-9 rounded-xl border flex items-center justify-center font-bold text-xs transition-all ${
              isOwner
                ? "bg-amber-950/60 border-amber-500/80 text-amber-300 shadow-md shadow-amber-500/20"
                : isAdmin
                ? "bg-cyan-950/60 border-cyan-500/80 text-cyan-300"
                : userEmail
                ? "bg-[#182822] border-emerald-500/60 text-emerald-300"
                : "bg-[#202534] border-[#2d3447] text-slate-400 group-hover:border-emerald-400"
            }`}>
              {isOwner ? (
                <Crown className="w-4 h-4 text-amber-400" />
              ) : isAdmin ? (
                <Shield className="w-4 h-4 text-cyan-400" />
              ) : (
                <User className="w-4 h-4 text-emerald-400" />
              )}
            </div>
            <span className={`absolute -bottom-1 -right-1 font-black text-[7px] px-1 rounded-sm shadow ${
              isOwner
                ? "bg-amber-500 text-slate-950"
                : isAdmin
                ? "bg-cyan-500 text-slate-950"
                : userEmail
                ? "bg-emerald-500 text-slate-950"
                : "bg-slate-600 text-slate-100"
            }`}>
              {isOwner ? "OWNER" : isAdmin ? "ADMIN" : userEmail ? "CLINICIAN" : "GUEST"}
            </span>
          </div>

          {userEmail && (
            <button
              onClick={async () => {
                await signOutUser();
                localStorage.removeItem("somnus_user_role");
                localStorage.removeItem("somnus_user_email");
                window.location.reload();
              }}
              title="Sign Out"
              className="p-1 rounded-lg text-slate-500 hover:text-red-400 hover:bg-[#1a1e29] transition-colors text-[10px]"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

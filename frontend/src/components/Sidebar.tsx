"use client";

import React, { useState } from "react";
import {
  MessageSquare,
  Moon,
  Sun,
  Clock,
  Bookmark,
  User,
  Settings,
  Search,
  Plus,
  Trash2,
  Activity,
  Sparkles,
  Shield,
  Crown,
  LogOut,
  ChevronRight,
  MessageCircle,
  X
} from "lucide-react";
import { Conversation } from "../lib/types";
import { SleepIllustrationSVG } from "./SleepIllustrationSVG";
import { en } from "../locales/en";
import { ar } from "../locales/ar";

interface SidebarProps {
  lang: "en" | "ar";
  conversations: Conversation[];
  activeConversationId: string;
  onSelectConversation: (id: string) => void;
  onNewConsultation: () => void;
  onOpenPatientFiles: () => void;
  onOpenExportModal: () => void;
  theme: "dark" | "light";
  onToggleTheme: () => void;
  activeNav: string;
  onSelectNav: (nav: string) => void;
  userEmail?: string | null;
  userRole?: string;
  onOpenAuth: () => void;
  onOpenSettings: () => void;
  onOpenAdminDashboard?: () => void;
  onSignOut?: () => void;
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  lang,
  conversations,
  activeConversationId,
  onSelectConversation,
  onNewConsultation,
  onOpenPatientFiles,
  onOpenExportModal,
  theme,
  onToggleTheme,
  activeNav,
  onSelectNav,
  userEmail,
  userRole = "user",
  onOpenAuth,
  onOpenSettings,
  onOpenAdminDashboard,
  onSignOut,
  isMobileOpen = false,
  onCloseMobile,
}) => {
  const t = lang === "en" ? en : ar;
  const isLight = theme === "light";
  const [searchQuery, setSearchQuery] = useState("");
  const isOwner = userRole === "owner" || userEmail === "easyyapp@gmail.com" || userEmail?.includes("owner");
  const isAdmin = isOwner || userRole === "admin" || userEmail?.includes("admin");

  const filteredConversations = conversations.filter((c) =>
    c.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const navItems = [
    { id: "chats", icon: MessageSquare, label: lang === "en" ? "Chat Assistant" : "المساعد الذكي" },
    { id: "sleepTracker", icon: Activity, label: lang === "en" ? "Sleep Tracker" : "متتبع النوم" },
    { id: "history", icon: Clock, label: lang === "en" ? "History" : "السجل" },
    { id: "saved", icon: Bookmark, label: lang === "en" ? "Saved Answers" : "الإجابات المحفوظة" },
    { id: "profile", icon: User, label: lang === "en" ? "Profile" : "الملف الشخصي" },
    { id: "settings", icon: Settings, label: lang === "en" ? "Settings" : "الإعدادات" },
  ];

  const sleepTips = [
    "Try to keep a consistent sleep schedule — even on weekends.",
    "Avoid screens 30 minutes before bedtime for better sleep quality.",
    "A cool room (65-68°F) promotes deeper sleep stages.",
    "Regular exercise can improve sleep, but not too close to bedtime.",
  ];
  const [tipIndex] = useState(0);

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isMobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden transition-opacity animate-in fade-in"
        />
      )}

      {/* Main Sidebar Container (Responsive drawer on mobile, fixed on desktop) */}
      <aside
        className={`w-72 flex flex-col justify-between shrink-0 h-screen select-none transition-all duration-300 border-r z-40 ${
          isLight
            ? "bg-white border-[#eef1f6] text-slate-800"
            : "bg-[#12122a] border-[#2a2a4a] text-slate-100"
        } ${
          isMobileOpen
            ? "fixed inset-y-0 left-0 translate-x-0 shadow-2xl"
            : "fixed md:relative inset-y-0 left-0 -translate-x-full md:translate-x-0"
        }`}
      >
        {/* Top Header & Navigation */}
        <div className="flex flex-col flex-1 overflow-y-auto scrollbar-thin">
          {/* Brand Header with User Logo */}
          <div className="p-5 pb-3">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl overflow-hidden shadow-lg shadow-violet-500/20 shrink-0 border border-violet-300/60 bg-[#0f1118] p-0.5">
                  <img
                    src="/somnuslogo_square.jpg"
                    alt="Somnus Logo"
                    className="w-full h-full object-cover rounded-xl"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = "/logo.jpg";
                    }}
                  />
                </div>
                <div>
                  <h1 className={`text-base font-extrabold tracking-tight ${isLight ? "text-slate-900" : "text-white"}`}>
                    Somnus
                  </h1>
                  <p className={`text-[11px] font-medium ${isLight ? "text-slate-500" : "text-slate-400"}`}>
                    {lang === "en" ? "Insomnia Assistant" : "مساعد الأرق"}
                  </p>
                </div>
              </div>

              {/* Right Action Icons: New Chat & Mobile Close */}
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => {
                    onNewConsultation();
                    if (onCloseMobile) onCloseMobile();
                  }}
                  title="New Consultation"
                  className={`p-2 rounded-xl transition-all ${
                    isLight
                      ? "bg-violet-50 text-violet-600 hover:bg-violet-100 border border-violet-200"
                      : "bg-[#1a1a35] text-violet-400 hover:bg-[#252548] border border-[#2a2a5a]"
                  }`}
                >
                  <Plus className="w-4 h-4" />
                </button>

                {/* Close Button on Mobile */}
                {onCloseMobile && (
                  <button
                    onClick={onCloseMobile}
                    className="p-2 rounded-xl text-slate-400 hover:text-white md:hidden hover:bg-[#1f2042]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Search Input Bar */}
            <div
              className={`flex items-center px-3.5 py-2.5 rounded-2xl mb-4 border transition-colors ${
                isLight
                  ? "bg-slate-100/80 border-slate-200 focus-within:border-violet-400 focus-within:bg-white text-slate-800"
                  : "bg-[#1a1a35] border-[#2a2a4a] focus-within:border-violet-500/60 text-slate-200"
              }`}
            >
              <Search className="w-4 h-4 text-slate-400 mr-2 shrink-0" />
              <input
                type="text"
                placeholder={lang === "en" ? "Search consultations..." : "بحث في المحادثات..."}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent text-xs placeholder-slate-400 focus:outline-none"
              />
            </div>
          </div>

          {/* Navigation Menu Items */}
          <nav className="flex flex-col gap-1 px-4">
            {navItems.map((item) => {
              const isActive = activeNav === item.id;
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onSelectNav(item.id);
                    if (item.id === "profile") onOpenAuth();
                    if (item.id === "settings") onOpenSettings();
                    if (item.id === "sleepTracker") onOpenPatientFiles();
                    if (item.id === "saved") onOpenExportModal();
                    if (onCloseMobile) onCloseMobile();
                  }}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-medium transition-all ${
                    isActive
                      ? isLight
                        ? "nav-active-light font-bold shadow-sm"
                        : "nav-active-dark font-bold"
                      : isLight
                      ? "text-slate-600 hover:text-slate-900 hover:bg-slate-100/80"
                      : "text-slate-400 hover:text-slate-100 hover:bg-[#1a1a35]"
                  }`}
                >
                  <Icon
                    className={`w-[18px] h-[18px] shrink-0 ${
                      isActive
                        ? isLight
                          ? "text-violet-600"
                          : "text-white"
                        : isLight
                        ? "text-slate-500"
                        : "text-slate-400"
                    }`}
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}

            {/* Admin Dashboard */}
            {isAdmin && onOpenAdminDashboard && (
              <button
                onClick={() => {
                  onOpenAdminDashboard();
                  if (onCloseMobile) onCloseMobile();
                }}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-medium transition-all ${
                  isLight
                    ? "text-amber-700 hover:bg-amber-50"
                    : "text-amber-400 hover:bg-amber-500/10"
                }`}
              >
                <Shield className="w-[18px] h-[18px] shrink-0" />
                <span>{lang === "en" ? "Admin Dashboard" : "لوحة الإدارة"}</span>
              </button>
            )}
          </nav>

          {/* Saved Chats / Consultations List */}
          <div className={`px-4 pt-3 pb-2 mt-2 border-t ${isLight ? "border-slate-200" : "border-[#2a2a4a]"}`}>
            <div className="flex items-center justify-between px-1 mb-2">
              <span className={`text-[11px] font-bold uppercase tracking-wider ${isLight ? "text-slate-500" : "text-slate-400"}`}>
                {lang === "en" ? "Saved Chats" : "المحادثات المحفوظة"}
              </span>
              <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-md ${
                isLight ? "bg-violet-100 text-violet-700" : "bg-violet-950 text-violet-300"
              }`}>
                {conversations.length}
              </span>
            </div>

            {conversations.length === 0 ? (
              <p className={`text-xs px-1 py-2 text-center italic ${isLight ? "text-slate-400" : "text-slate-500"}`}>
                {lang === "en" ? "No chats yet. Start a consultation!" : "لا توجد محادثات سابقة"}
              </p>
            ) : (
              <div className="space-y-1 max-h-36 overflow-y-auto scrollbar-thin">
                {filteredConversations.map((conv) => {
                  const isActive = activeConversationId === conv.id;
                  return (
                    <button
                      key={conv.id}
                      onClick={() => {
                        onSelectConversation(conv.id);
                        onSelectNav("chats");
                        if (onCloseMobile) onCloseMobile();
                      }}
                      className={`w-full text-left px-3 py-2 rounded-xl text-xs transition-all flex items-center justify-between gap-2 truncate group ${
                        isActive
                          ? isLight
                            ? "bg-violet-100 text-violet-800 font-bold border border-violet-300"
                            : "bg-violet-600/20 text-violet-300 font-bold border border-violet-500/40"
                          : isLight
                          ? "text-slate-700 hover:text-slate-950 hover:bg-slate-100"
                          : "text-slate-400 hover:text-slate-200 hover:bg-[#1a1a35]"
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <MessageCircle className={`w-3.5 h-3.5 shrink-0 ${isActive ? "text-violet-600" : "text-slate-400"}`} />
                        <span className="truncate">{conv.title}</span>
                      </div>
                      <ChevronRight className="w-3 h-3 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Bottom Section: Sleep Tip + Dark/Light Mode + Log Out */}
        <div className={`p-4 space-y-3 border-t ${isLight ? "border-slate-200 bg-white" : "border-[#2a2a4a] bg-[#12122a]"}`}>
          {/* Sleep Tip Card */}
          <div
            className={`rounded-2xl p-4 border transition-all ${
              isLight
                ? "bg-gradient-to-br from-[#f8f6ff] to-[#efeaff] border-[#e2d9fc] shadow-sm"
                : "bg-gradient-to-br from-[#1a1a45] to-[#14143a] border-[#2a2a5a]"
            }`}
          >
            <div className="flex items-center gap-2 mb-1.5">
              <Sparkles className={`w-4 h-4 ${isLight ? "text-violet-600" : "text-violet-400"}`} />
              <span className={`text-xs font-bold ${isLight ? "text-slate-900" : "text-slate-100"}`}>
                {lang === "en" ? "Sleep Tip" : "نصيحة للنوم"}
              </span>
            </div>
            <p className={`text-[11.5px] leading-relaxed mb-3 ${isLight ? "text-slate-600" : "text-slate-300"}`}>
              {sleepTips[tipIndex]}
            </p>

            {/* High-res Sleep Tip Illustration with gentle twinkling stars */}
            <div className="relative w-full h-28 mt-1 rounded-xl overflow-hidden shadow-md border border-white/5 group">
              <img
                src="/sleep_illustration.png"
                alt="Sleep hygiene illustration"
                className="w-full h-full object-cover rounded-xl transition-transform duration-700 group-hover:scale-105"
              />
              {/* Ambient twinkling stars */}
              <div className="absolute top-2.5 left-6 w-1.5 h-1.5 rounded-full bg-white animate-ping opacity-75 pointer-events-none" />
              <div className="absolute top-5 right-10 w-1 h-1 rounded-full bg-violet-200 animate-pulse pointer-events-none" />
            </div>
          </div>

          {/* Theme Mode Toggle Row */}
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              {isLight ? (
                <Sun className="w-4 h-4 text-amber-500" />
              ) : (
                <Moon className="w-4 h-4 text-violet-400" />
              )}
              <span className={`text-xs font-semibold ${isLight ? "text-slate-700" : "text-slate-300"}`}>
                {isLight ? (lang === "en" ? "Light Mode" : "الوضع المضيء") : (lang === "en" ? "Dark Mode" : "الوضع الداكن")}
              </span>
            </div>
            <button
              onClick={onToggleTheme}
              className={`w-11 h-6 rounded-full transition-colors relative p-0.5 ${
                isLight ? "bg-violet-600" : "bg-[#2a2a50]"
              }`}
              title="Toggle Dark/Light Theme"
            >
              <div
                className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
                  isLight ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
          </div>

          {/* Sign Out Button */}
          {onSignOut && (
            <button
              onClick={() => {
                onSignOut();
                if (onCloseMobile) onCloseMobile();
              }}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-red-500 hover:text-red-400 hover:bg-red-500/10 transition-colors border border-red-500/20"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{lang === "en" ? "Sign Out" : "تسجيل الخروج"}</span>
            </button>
          )}
        </div>
      </aside>
    </>
  );
};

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
  Activity,
  Shield,
  LogOut,
  X,
} from "lucide-react";
import { Conversation } from "../lib/types";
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
    "Try to keep a consistent sleep schedule, even on weekends.",
    "Avoid screens 30 minutes before bedtime for better sleep quality.",
    "A cool room (65-68F) promotes deeper sleep stages.",
    "Regular exercise can improve sleep, but not too close to bedtime.",
  ];
  const [tipIndex] = useState(0);

  return (
    <>
      {isMobileOpen && <div onClick={onCloseMobile} className="ds-scrim" />}

      <aside className={`ds-side ${isMobileOpen ? "is-open" : ""}`}>
        <div className="ds-side-scroll">
          <div className="ds-brand">
            <img
              src="/somnuslogo_square.jpg"
              alt="Somnus"
              className="ds-brand-mark"
              onError={(e) => {
                (e.target as HTMLImageElement).src = "/logo.jpg";
              }}
            />
            <div>
              <div className="ds-wordmark">Somnus</div>
              <div className="ds-wordmark-sub">
                {lang === "en" ? "Insomnia Assistant" : "مساعد الأرق"}
              </div>
            </div>
            <div className="ds-brand-actions">
              <button
                className="ds-icon-btn"
                title="New consultation"
                onClick={() => {
                  onNewConsultation();
                  if (onCloseMobile) onCloseMobile();
                }}
              >
                <Plus size={14} />
              </button>
              {onCloseMobile && (
                <button className="ds-icon-btn ds-burger" style={{ display: "inline-flex" }} onClick={onCloseMobile}>
                  <X size={14} />
                </button>
              )}
            </div>
          </div>

          <div className="ds-search">
            <Search size={13} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={lang === "en" ? "Search consultations" : "بحث في المحادثات"}
            />
          </div>

          <nav className="ds-nav">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  className={`ds-nav-item ${isActive ? "is-active" : ""}`}
                  onClick={() => {
                    onSelectNav(item.id);
                    if (item.id === "profile") onOpenAuth();
                    if (item.id === "settings") onOpenSettings();
                    if (item.id === "sleepTracker") onOpenPatientFiles();
                    if (item.id === "saved") onOpenExportModal();
                    if (onCloseMobile) onCloseMobile();
                  }}
                >
                  <Icon size={15} className="ds-nav-icon" />
                  <span>{item.label}</span>
                </button>
              );
            })}

            {isAdmin && onOpenAdminDashboard && (
              <button
                className="ds-nav-item"
                onClick={() => {
                  onOpenAdminDashboard();
                  if (onCloseMobile) onCloseMobile();
                }}
              >
                <Shield size={15} className="ds-nav-icon" />
                <span>{lang === "en" ? "Admin Dashboard" : "لوحة الإدارة"}</span>
              </button>
            )}
          </nav>

          <div className="ds-section-label">
            <span>{lang === "en" ? "Saved chats" : "المحادثات المحفوظة"}</span>
            <span className="ds-count">{conversations.length}</span>
          </div>

          {conversations.length === 0 ? (
            <p className="ds-empty">
              {lang === "en" ? "No chats yet. Start a consultation." : "لا توجد محادثات سابقة"}
            </p>
          ) : (
            <div className="ds-chatlist">
              {filteredConversations.map((conv) => (
                <button
                  key={conv.id}
                  className={`ds-chat-item ${activeConversationId === conv.id ? "is-active" : ""}`}
                  onClick={() => {
                    onSelectConversation(conv.id);
                    onSelectNav("chats");
                    if (onCloseMobile) onCloseMobile();
                  }}
                  title={conv.title}
                >
                  <span>{conv.title}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="ds-side-foot">
          <div className="ds-tip">
            <div className="ds-tip-head">
              {isLight ? <Sun size={12} /> : <Moon size={12} />}
              <span>{lang === "en" ? "Sleep tip" : "نصيحة للنوم"}</span>
            </div>
            <p>{sleepTips[tipIndex]}</p>
          </div>

          <div className="ds-toggle-row">
            <span>{isLight ? (lang === "en" ? "Light" : "مضيء") : lang === "en" ? "Dark" : "داكن"}</span>
            <button
              className={`ds-switch ${isLight ? "is-on" : ""}`}
              title="Toggle tone"
              onClick={() => {
                document.documentElement.dataset.tone =
                  document.documentElement.dataset.tone === "flip" ? "" : "flip";
                onToggleTheme();
              }}
            >
              <span className="ds-switch-knob" />
            </button>
          </div>

          {onSignOut && (
            <button
              className="ds-signout"
              onClick={() => {
                onSignOut();
                if (onCloseMobile) onCloseMobile();
              }}
            >
              <LogOut size={12} />
              <span>{lang === "en" ? "Sign out" : "تسجيل الخروج"}</span>
            </button>
          )}
        </div>
      </aside>
    </>
  );
};

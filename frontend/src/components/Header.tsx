"use client";

import React from "react";
import { Plus, Bell, Radio, Menu, PanelRight } from "lucide-react";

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
  onOpenLiveVoice,
  onToggleMobileSidebar,
}) => {
  const displayName = userEmail
    ? userEmail.split("@")[0].replace(/[._-]/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())
    : lang === "en"
    ? "Patient"
    : "مريض";

  const initial = displayName[0]?.toUpperCase() || "P";

  return (
    <header className="ds-header">
      <div className="ds-header-left">
        {onToggleMobileSidebar && (
          <button className="ds-burger" onClick={onToggleMobileSidebar} title="Open menu">
            <Menu size={15} />
          </button>
        )}
        <div style={{ minWidth: 0 }}>
          <h1 className="ds-header-title">{title}</h1>
          <div className="ds-header-sub">
            {lang === "en" ? `Hello, ${displayName}` : `مرحباً، ${displayName}`}
          </div>
        </div>
      </div>

      <div className="ds-header-right">
        {onOpenLiveVoice && (
          <button className="ds-hbtn" onClick={onOpenLiveVoice} title="Live voice conversation">
            <Radio size={13} />
            <span className="ds-hbtn-label">{lang === "en" ? "Live voice" : "صوتي مباشر"}</span>
          </button>
        )}

        <button className="ds-hbtn is-primary" onClick={onNewChat} title="New chat">
          <Plus size={13} />
          <span className="ds-hbtn-label">{lang === "en" ? "New chat" : "محادثة جديدة"}</span>
        </button>

        <button
          className={`ds-hbtn ${isInspectorOpen ? "is-on" : ""}`}
          onClick={onToggleInspector}
          title="Clinical evidence inspector"
        >
          <PanelRight size={13} />
          <span className="ds-hbtn-label">{lang === "en" ? "Evidence" : "الأدلة"}</span>
        </button>

        <button className="ds-hbtn" onClick={onOpenEmergencyModal} title="Alerts">
          <Bell size={13} />
          <span className="ds-dot" />
        </button>

        <button className="ds-avatar" onClick={onOpenSettingsModal} title={userEmail || "Profile"}>
          {initial}
        </button>
      </div>
    </header>
  );
};

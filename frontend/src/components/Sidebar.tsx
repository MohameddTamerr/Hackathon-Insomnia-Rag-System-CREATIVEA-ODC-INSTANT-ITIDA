"use client";

import React, { useState } from "react";
import {
  Plus,
  MoreHorizontal,
  Search,
  SlidersHorizontal,
  MessageSquare,
  Bookmark,
  HeartPulse,
  FileText,
  Activity,
  Sparkles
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
}

export const Sidebar: React.FC<SidebarProps> = ({
  lang,
  conversations,
  activeConversationId,
  onSelectConversation,
  onNewConsultation,
  onOpenPatientFiles,
  onOpenExportModal,
}) => {
  const t = lang === "en" ? en : ar;
  const [activeTab, setActiveTab] = useState<"chats" | "saved">("chats");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredConversations = conversations.filter((c) =>
    c.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <aside className="w-80 bg-[#161923] border-r border-[#202534] flex flex-col justify-between shrink-0 h-screen select-none">
      {/* Top Header & Search */}
      <div className="p-4 flex flex-col gap-3">
        {/* Brand Banner Logo */}
        <div className="flex items-center gap-2.5 px-1 py-1">
          <div className="w-9 h-9 rounded-xl overflow-hidden shadow-md shadow-emerald-500/20 border border-emerald-500/40 bg-[#0f1118] shrink-0">
            <img
              src="/somnuslogo_square.jpg"
              alt="Somnus Logo"
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).src = "/somnuslogo.jpg";
              }}
            />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-black tracking-wider text-slate-100 uppercase">
              SOMNUS <span className="text-emerald-400 font-bold">AI</span>
            </span>
            <span className="text-[10px] text-slate-400 font-mono">
              Clinical Decision Support
            </span>
          </div>
        </div>

        {/* Title Bar with New Chat + Options */}
        <div className="flex items-center justify-between pt-1">
          <h2 className="text-base font-bold text-slate-100 tracking-tight">
            {lang === "en" ? "My Consultations" : "استشاراتي"}
          </h2>
          <div className="flex items-center gap-2">
            <button
              onClick={onNewConsultation}
              className="w-8 h-8 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 flex items-center justify-center font-bold shadow-md shadow-emerald-500/20 transition-all"
              title="New Consultation Query"
            >
              <Plus className="w-5 h-5" />
            </button>
            <button
              onClick={onOpenExportModal}
              className="w-8 h-8 rounded-lg bg-[#202534] hover:bg-[#282e40] text-slate-400 hover:text-slate-200 flex items-center justify-center transition-all"
              title="Export Consultation"
            >
              <MoreHorizontal className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Search Bar with Filter Icon */}
        <div className="relative flex items-center">
          <Search className="w-4 h-4 text-slate-500 absolute left-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={lang === "en" ? "Search consultations..." : "بحث في الاستشارات..."}
            className="w-full bg-[#0f1118] border border-[#202534] rounded-xl py-2 pl-9 pr-9 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
          />
          <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500 absolute right-3 cursor-pointer hover:text-slate-300" />
        </div>
      </div>

      {/* Chat List Items */}
      <div className="flex-1 overflow-y-auto px-3 space-y-1.5 scrollbar-thin">
        {filteredConversations.map((conv, idx) => {
          const isActive = activeConversationId === conv.id;
          const timeLabel = idx === 0 ? "Now" : idx === 1 ? "9:34 PM" : idx === 2 ? "Thu" : idx === 3 ? "Mon" : "17 Oct";

          return (
            <div
              key={conv.id}
              onClick={() => onSelectConversation(conv.id)}
              className={`p-3 rounded-xl cursor-pointer transition-all border ${
                isActive
                  ? "bg-[#202534] border-emerald-500/50 shadow-md shadow-emerald-950/20"
                  : "bg-transparent border-transparent hover:bg-[#1c202d] hover:border-[#282e40]"
              }`}
            >
              <div className="flex items-start gap-2.5">
                <div className="p-1.5 rounded-lg bg-[#11141c] text-emerald-400 mt-0.5 shrink-0 border border-[#232838]">
                  {idx % 3 === 0 ? (
                    <Activity className="w-3.5 h-3.5" />
                  ) : idx % 3 === 1 ? (
                    <FileText className="w-3.5 h-3.5 text-cyan-400" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <h4
                      className={`text-xs font-bold truncate ${
                        isActive ? "text-emerald-300" : "text-slate-200"
                      }`}
                    >
                      {conv.title}
                    </h4>
                    <span className="text-[10px] text-slate-500 font-mono shrink-0">
                      {timeLabel}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">
                    {idx === 0
                      ? "First-line pharmacological treatment for chronic insomnia in older adults according to VA/DoD..."
                      : "AASM Clinical Practice Guidelines recommendation on CBT-I and sleep hygiene..."}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer Patient Files Quick Action */}
      <div className="p-3 border-t border-[#202534] bg-[#12151e]">
        <button
          onClick={onOpenPatientFiles}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#202534] hover:bg-[#282e40] text-emerald-400 text-xs font-bold transition-all border border-[#2d3447]"
        >
          <HeartPulse className="w-4 h-4" />
          <span>{lang === "en" ? "Patient Sleep Files (PT-1042)" : "ملفات نوم المرضى"}</span>
        </button>
      </div>
    </aside>
  );
};

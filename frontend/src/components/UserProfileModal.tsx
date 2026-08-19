"use client";

import React from "react";
import { X, User, Mail, ShieldCheck, LogOut, Database, CheckCircle2, Calendar } from "lucide-react";
import { signOutUser } from "../lib/supabaseClient";

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  userEmail: string;
  onSignOut?: () => void;
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  isOpen,
  onClose,
  userEmail,
  onSignOut,
}) => {
  if (!isOpen) return null;

  const handleSignOut = async () => {
    await signOutUser();
    onClose();
    if (onSignOut) {
      onSignOut();
    } else {
      window.location.reload();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in select-none">
      <div className="bg-[#141926] border border-[#263147] rounded-3xl w-full max-w-md overflow-hidden shadow-2xl flex flex-col">
        {/* Header */}
        <div className="bg-[#192032] p-5 border-b border-[#263147] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center text-emerald-400 font-bold">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100">
                Clinician Profile
              </h2>
              <p className="text-[11px] text-slate-400">
                Active Authenticated Session
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-100 hover:bg-[#252f47] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4 text-xs text-slate-300">
          {/* User Info Card */}
          {(() => {
            const isOwner = userEmail === "easyyapp@gmail.com" || userEmail.includes("owner");
            const isAdmin = isOwner || userEmail.includes("admin") || userEmail === "admin@somnus.health";
            const isDoctor = userEmail.includes("doctor") || userEmail.includes("dr") || userEmail.includes("clinic");
            const roleLabel = isOwner ? "SYSTEM OWNER" : isAdmin ? "CHIEF ADMIN" : isDoctor ? "MD / SPECIALIST" : "PATIENT / CLIENT";
            const roleIcon = isOwner ? "👑" : isAdmin ? "🛡️" : isDoctor ? "🩺" : "👤";

            return (
              <div className="bg-[#0c101c] border border-[#263147] rounded-2xl p-4 flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center text-xl font-bold shadow-lg shadow-emerald-500/20">
                  {roleIcon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-100 text-sm truncate">
                      {userEmail.split("@")[0]}
                    </span>
                    <span className={`font-black text-[9px] px-1.5 py-0.5 rounded-sm ${
                      isOwner ? "bg-amber-500 text-slate-950" : isAdmin ? "bg-cyan-500 text-slate-950" : isDoctor ? "bg-emerald-500 text-slate-950" : "bg-slate-700 text-slate-200"
                    }`}>
                      {roleLabel}
                    </span>
                  </div>
                  <span className="text-slate-400 text-xs truncate block mt-0.5 font-mono">
                    {userEmail}
                  </span>
                </div>
              </div>
            );
          })()}

          {/* Database & Security Status */}
          <div className="space-y-2">
            <div className="bg-[#0c101c] border border-[#263147] rounded-xl p-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Database className="w-4 h-4 text-emerald-400" />
                <span className="text-slate-300 font-semibold">Supabase Data Isolation</span>
              </div>
              <span className="text-emerald-400 flex items-center gap-1 font-mono text-[11px]">
                <CheckCircle2 className="w-3.5 h-3.5" /> Active RLS
              </span>
            </div>

            <div className="bg-[#0c101c] border border-[#263147] rounded-xl p-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-cyan-400" />
                <span className="text-slate-300 font-semibold">Clinical CDS Guardrails</span>
              </div>
              <span className="text-cyan-400 font-mono text-[11px]">
                VA/DoD 2025 & AASM
              </span>
            </div>
          </div>
        </div>

        {/* Footer with Sign Out */}
        <div className="p-4 bg-[#0c101c] border-t border-[#263147] flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl bg-[#1d2436] hover:bg-[#252e44] text-slate-300 text-xs font-semibold"
          >
            Close
          </button>
          <button
            onClick={handleSignOut}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-500/15 hover:bg-red-500/25 border border-red-500/40 text-red-300 font-bold text-xs transition-all shadow-md"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </div>
  );
};

"use client";

import React from "react";
import { X, User, Mail, ShieldCheck, LogOut, Database, CheckCircle2, Calendar, Moon } from "lucide-react";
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

  const isOwner = userEmail === "easyyapp@gmail.com" || userEmail.includes("owner");
  const isAdmin = isOwner || userEmail.includes("admin") || userEmail === "admin@somnus.health";
  const roleLabel = isOwner ? "OWNER" : isAdmin ? "ADMIN" : "MEMBER";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in select-none">
      <div className="bg-[#161834] border border-[#2c2f5a] rounded-3xl w-full max-w-md overflow-hidden shadow-2xl flex flex-col">
        {/* Header */}
        <div className="bg-[#1b1e40] p-5 border-b border-[#2c2f5a] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-violet-600/20 border border-violet-500/40 flex items-center justify-center text-violet-400 font-bold">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100">
                User Profile
              </h2>
              <p className="text-[11px] text-slate-400">
                Active Session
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
          <div className="bg-[#111327] border border-[#2c2f5a] rounded-2xl p-4 flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-600 to-purple-700 flex items-center justify-center text-lg font-bold text-white shadow-lg shadow-violet-500/30">
              <Moon className="w-6 h-6" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-100 text-sm truncate">
                  {userEmail.split("@")[0]}
                </span>
                <span className={`font-black text-[9px] px-1.5 py-0.5 rounded-sm ${
                  isOwner ? "bg-amber-500 text-slate-950" : isAdmin ? "bg-cyan-500 text-slate-950" : "bg-violet-600 text-white"
                }`}>
                  {roleLabel}
                </span>
              </div>
              <span className="text-slate-400 text-xs truncate block mt-0.5 font-sans">
                {userEmail}
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="bg-[#111327] border border-[#2c2f5a] rounded-xl p-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Database className="w-4 h-4 text-violet-400" />
                <span className="text-slate-300 font-semibold">Data Isolation</span>
              </div>
              <span className="text-violet-400 flex items-center gap-1 font-sans text-[11px]">
                <CheckCircle2 className="w-3.5 h-3.5" /> Secure RLS
              </span>
            </div>

            <div className="bg-[#111327] border border-[#2c2f5a] rounded-xl p-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-cyan-400" />
                <span className="text-slate-300 font-semibold">Clinical Guidelines</span>
              </div>
              <span className="text-cyan-400 font-sans text-[11px]">
                AASM & VA/DoD 2025
              </span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-[#111327] border-t border-[#2c2f5a] flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl bg-[#22264c] hover:bg-[#2c3160] text-slate-300 text-xs font-semibold transition-colors"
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

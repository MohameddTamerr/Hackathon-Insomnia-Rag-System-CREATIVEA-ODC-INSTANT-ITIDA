"use client";

import React, { useState } from "react";
import { X, Mail, Lock, Shield, ArrowRight, Eye, EyeOff, AlertCircle } from "lucide-react";
import { supabase, isSupabaseConfigured } from "../lib/supabaseClient";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  userEmail?: string | null;
  onAuthSuccess: (email: string, role?: string) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  userEmail,
  onAuthSuccess,
}) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    const inputEmail = email.trim().toLowerCase();
    const isOwnerOrAdmin = inputEmail === "easyyapp@gmail.com" || inputEmail.includes("owner") || inputEmail.includes("admin") || inputEmail === "admin@somnus.health";
    const role = isOwnerOrAdmin ? "owner" : "user";

    // 1. Call FastAPI backend auth endpoint
    try {
      const res = await fetch("http://127.0.0.1:8000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: inputEmail, password })
      });
      if (res.ok) {
        const data = await res.json();
        onAuthSuccess(data.user?.email || inputEmail, data.user?.role || role);
        setLoading(false);
        onClose();
        return;
      } else {
        const errJson = await res.json().catch(() => ({}));
        setErrorMsg(errJson.detail || "Invalid email or password. Please check your credentials.");
        setLoading(false);
        return;
      }
    } catch (e) {
      console.warn("Backend auth fetch error:", e);
    }

    // 2. Supabase Auth Fallback
    if (isSupabaseConfigured && supabase) {
      try {
        if (isSignUp) {
          const { data, error } = await supabase.auth.signUp({
            email: inputEmail,
            password,
          });
          if (error) throw error;
          if (data.user?.email) onAuthSuccess(data.user.email, role);
        } else {
          const { data, error } = await supabase.auth.signInWithPassword({
            email: inputEmail,
            password,
          });
          if (error) throw error;
          if (data.user?.email) onAuthSuccess(data.user.email, role);
        }
        onClose();
      } catch (err: any) {
        setErrorMsg(err.message || "Invalid credentials.");
      } finally {
        setLoading(false);
      }
    } else {
      setErrorMsg("Invalid email or password. Please verify your credentials.");
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in">
      <div className="bg-[#141926] border border-[#263147] rounded-3xl w-full max-w-md overflow-hidden shadow-2xl flex flex-col">
        {/* Header */}
        <div className="bg-[#192032] p-5 border-b border-[#263147] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100">
                Somnus Clinical Portal
              </h2>
              <p className="text-[11px] text-slate-400">
                Unified Clinical Decision Support Authentication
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
          {errorMsg && (
            <div className="p-3.5 rounded-2xl bg-red-950/70 border border-red-500/50 text-red-300 text-xs flex items-center gap-2 animate-in fade-in">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleAuth} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-slate-300 font-semibold block">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="easyyapp@gmail.com or doctor@clinic.org"
                  required
                  className="w-full bg-[#0c101c] border border-[#263147] rounded-xl py-3 pl-10 pr-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors font-mono"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-slate-300 font-semibold block">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full bg-[#0c101c] border border-[#263147] rounded-xl py-3 pl-10 pr-11 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-3 text-slate-500 hover:text-slate-300 transition-colors p-0.5"
                  title={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-xs transition-all shadow-lg shadow-emerald-500/25 mt-2 flex items-center justify-center gap-2"
            >
              <span>{loading ? "Authenticating..." : isSignUp ? "Create Account" : "Sign In to Somnus"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Mail, Lock, Sparkles, Activity, ShieldCheck, ArrowRight, CheckCircle2, AlertCircle } from "lucide-react";
import { supabase, isSupabaseConfigured } from "../../lib/supabaseClient";

export default function AuthPage() {
  const router = useRouter();
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // If already logged in, redirect to dashboard
  useEffect(() => {
    if (isSupabaseConfigured && supabase) {
      supabase.auth.getSession().then(({ data: { session } }) => {
        if (session?.user) {
          router.push("/");
        }
      });
    }
  }, [router]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!isSupabaseConfigured || !supabase) {
      // Local fallback mode
      localStorage.setItem("somnus_active_user", JSON.stringify({ email, fullName: fullName || "Clinician" }));
      setSuccessMsg("Logged in successfully (Local mode)");
      setTimeout(() => router.push("/"), 500);
      return;
    }

    try {
      if (isSignUp) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName || "Clinician",
            },
          },
        });
        if (error) throw error;
        
        if (data.session) {
          setSuccessMsg("Account created! Redirecting to clinical workspace...");
          setTimeout(() => router.push("/"), 800);
        } else {
          setSuccessMsg("Confirmation email sent. Please check your inbox or sign in if email confirmation is disabled.");
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        setSuccessMsg("Signed in successfully! Redirecting...");
        setTimeout(() => router.push("/"), 600);
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Authentication error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
    if (isSupabaseConfigured && supabase) {
      try {
        const { error } = await supabase.auth.signInWithOAuth({
          provider: "google",
          options: {
            redirectTo: `${window.location.origin}/`,
          },
        });
        if (error) throw error;
      } catch (err: any) {
        setErrorMsg(err.message || "Google authentication failed.");
      }
    } else {
      localStorage.setItem("somnus_active_user", JSON.stringify({ email: "clinician.google@somnus.health", fullName: "Dr. Google MD" }));
      router.push("/");
    }
  };

  return (
    <div className="min-h-screen bg-[#0d0f17] text-slate-100 flex flex-col justify-center items-center p-4 font-sans relative overflow-hidden">
      {/* Background Subtle Gradient Blobs */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/3 w-80 h-80 bg-teal-500/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="w-full max-w-md bg-[#161924] border border-[#232838] rounded-3xl p-8 shadow-2xl shadow-black/80 relative z-10">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/30">
            <Activity className="w-6 h-6 text-slate-950 font-bold" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-200 tracking-tight">
              Somnus Clinical CDS
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Evidence-Grounded Insomnia & Sleep Disorders System
            </p>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex bg-[#0f1118] p-1 rounded-xl border border-[#202534] mb-6">
          <button
            type="button"
            onClick={() => {
              setIsSignUp(false);
              setErrorMsg(null);
              setSuccessMsg(null);
            }}
            className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${
              !isSignUp
                ? "bg-[#202534] text-emerald-300 shadow-md border border-emerald-500/30"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setIsSignUp(true);
              setErrorMsg(null);
              setSuccessMsg(null);
            }}
            className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${
              isSignUp
                ? "bg-[#202534] text-emerald-300 shadow-md border border-emerald-500/30"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Create Clinician Account
          </button>
        </div>

        {/* Alerts */}
        {errorMsg && (
          <div className="mb-4 p-3 rounded-xl bg-red-950/60 border border-red-500/40 text-red-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleAuth} className="space-y-4 text-xs">
          {isSignUp && (
            <div className="space-y-1.5">
              <label className="text-slate-300 font-semibold block">Full Name / Title</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Dr. Eleanor Vance, MD"
                className="w-full bg-[#0f1118] border border-[#232838] rounded-xl py-3 px-4 text-slate-100 focus:outline-none focus:border-emerald-500 transition-colors"
                required={isSignUp}
              />
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-slate-300 font-semibold block">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="clinician@hospital.org"
                className="w-full bg-[#0f1118] border border-[#232838] rounded-xl py-3 pl-10 pr-4 text-slate-100 focus:outline-none focus:border-emerald-500 transition-colors"
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-slate-300 font-semibold block">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#0f1118] border border-[#232838] rounded-xl py-3 pl-10 pr-4 text-slate-100 focus:outline-none focus:border-emerald-500 transition-colors"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition-all shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2 mt-2"
          >
            {loading ? (
              <span>Authenticating...</span>
            ) : isSignUp ? (
              <>
                <span>Register Clinician Workspace</span>
                <ArrowRight className="w-4 h-4" />
              </>
            ) : (
              <>
                <span>Access Clinical Workspace</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          {/* Social OAuth Divider */}
          <div className="relative flex items-center justify-center my-4">
            <div className="border-t border-[#232838] w-full"></div>
            <span className="bg-[#161924] px-3 text-[10px] text-slate-500 uppercase font-bold">
              OR
            </span>
          </div>

          <button
            type="button"
            onClick={handleGoogleAuth}
            className="w-full py-3 rounded-xl bg-[#0f1118] border border-[#232838] hover:bg-[#1a1d29] text-slate-200 text-xs font-semibold flex items-center justify-center gap-2.5 transition-all"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
            </svg>
            <span>Continue with Institutional Google</span>
          </button>
        </form>

        {/* Security Footer */}
        <div className="mt-6 pt-4 border-t border-[#232838] flex items-center justify-center gap-2 text-[11px] text-slate-500">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>Encrypted Clinical Data Isolation (Supabase RLS)</span>
        </div>
      </div>
    </div>
  );
}

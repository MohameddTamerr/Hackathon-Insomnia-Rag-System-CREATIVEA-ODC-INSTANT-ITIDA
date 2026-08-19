"use client";

import React, { useState } from "react";
import {
  Shield,
  Lock,
  Mail,
  ArrowRight,
  Activity,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  UserPlus,
  LogIn,
  KeyRound,
  ArrowLeft,
  Send
} from "lucide-react";
import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";

interface LoginPageProps {
  onLoginSuccess: (email: string, role: string) => void;
  lang: "en" | "ar";
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess, lang }) => {
  const [mode, setMode] = useState<"login" | "register" | "forgot">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Forgot Password OTP State
  const [otpStep, setOtpStep] = useState<"request" | "verify">("request");
  const [otpCode, setOtpCode] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    const inputEmail = email.trim().toLowerCase();
    const isOwner = inputEmail === "easyyapp@gmail.com" || inputEmail.includes("owner");
    const isAdmin = isOwner || inputEmail === "admin@somnus.health" || inputEmail.includes("admin");
    const role = isOwner ? "owner" : isAdmin ? "admin" : "user";

    // 1. FORGOT PASSWORD FLOW
    if (mode === "forgot") {
      if (otpStep === "request") {
        try {
          // Trigger Supabase native reset email if active
          if (isSupabaseConfigured && supabase) {
            supabase.auth.resetPasswordForEmail(inputEmail).catch(() => {});
          }

          // Trigger FastAPI OTP dispatch
          const res = await fetch("http://127.0.0.1:8000/api/auth/forgot-password", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: inputEmail }),
          });
          const data = await res.json();
          if (res.ok) {
            setSuccessMsg(data.message || "A 6-digit OTP code has been sent to your Gmail.");
            if (data.dev_otp_preview) {
              setOtpCode(data.dev_otp_preview);
            }
            setOtpStep("verify");
          } else {
            setErrorMsg(data.detail || "Failed to send reset code. Please check your email.");
          }
        } catch (err: any) {
          setErrorMsg("Could not connect to auth service.");
        } finally {
          setLoading(false);
        }
        return;
      }

      // Verify OTP & Update Password
      if (otpStep === "verify") {
        try {
          const res = await fetch("http://127.0.0.1:8000/api/auth/reset-password", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              email: inputEmail,
              otp: otpCode.trim(),
              new_password: newPassword.trim(),
            }),
          });
          const data = await res.json();
          if (res.ok) {
            setSuccessMsg("Password updated successfully! Logging you in with your new credentials...");
            setTimeout(() => {
              onLoginSuccess(inputEmail, role);
              setLoading(false);
            }, 900);
          } else {
            setErrorMsg(data.detail || "Invalid verification code.");
            setLoading(false);
          }
        } catch (err) {
          setErrorMsg("Failed to reset password. Please try again.");
          setLoading(false);
        }
        return;
      }
    }

    // 2. SIGN IN / CREATE ACCOUNT FLOW
    const endpoint = mode === "register" ? "http://127.0.0.1:8000/api/auth/register" : "http://127.0.0.1:8000/api/auth/login";

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: inputEmail, password, name }),
      });
      
      const data = await res.json().catch(() => ({}));
      
      if (res.ok) {
        const finalRole = data.user?.role || role;
        if (mode === "register") {
          setSuccessMsg("Account registered successfully! Redirecting to clinical workspace...");
          setTimeout(() => {
            onLoginSuccess(data.user?.email || inputEmail, finalRole);
            setLoading(false);
          }, 800);
        } else {
          onLoginSuccess(data.user?.email || inputEmail, finalRole);
          setLoading(false);
        }
        return;
      } else {
        setErrorMsg(data.detail || "Authentication error. Please verify your credentials.");
        setLoading(false);
        return;
      }
    } catch (e) {
      console.warn("Backend auth fetch error:", e);
    }

    // 3. Supabase Auth Fallback
    if (isSupabaseConfigured && supabase) {
      try {
        if (mode === "register") {
          const { data, error } = await supabase.auth.signUp({
            email: inputEmail,
            password,
          });
          if (!error && data.user?.email) {
            onLoginSuccess(data.user.email, role);
            setLoading(false);
            return;
          } else if (error) {
            setErrorMsg(error.message);
            setLoading(false);
            return;
          }
        } else {
          const { data, error } = await supabase.auth.signInWithPassword({
            email: inputEmail,
            password,
          });
          if (!error && data.user?.email) {
            onLoginSuccess(data.user.email, role);
            setLoading(false);
            return;
          } else if (error) {
            setErrorMsg(error.message);
            setLoading(false);
            return;
          }
        }
      } catch (err: any) {
        setErrorMsg(err.message || "Authentication failed.");
        setLoading(false);
        return;
      }
    }

    setErrorMsg("Invalid email or password. Please verify your credentials.");
    setLoading(false);
  };

  return (
    <div className="min-h-screen text-slate-100 flex flex-col justify-between font-sans relative overflow-hidden select-none bg-[#070a12]">
      {/* High-Resolution Medical Sleep Wave Ambient Background */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat pointer-events-none opacity-45 mix-blend-screen scale-105"
        style={{ backgroundImage: "url('/medical_sleep_mesh.jpg')" }}
      />
      {/* Gentle Radial & Linear Gradient Vignette for Optimal Eye Comfort */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#090d16]/85 via-[#070a12]/75 to-[#070a12]/95 pointer-events-none" />
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-cyan-500/15 rounded-full blur-3xl pointer-events-none" />

      {/* Top Navbar */}
      <header className="px-8 py-5 border-b border-[#1e2434]/80 bg-[#0c101c]/80 backdrop-blur-xl flex items-center justify-between z-10 shadow-lg">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl overflow-hidden shadow-lg shadow-emerald-500/20 border border-emerald-500/40 bg-[#161923] flex items-center justify-center p-0.5">
            <img
              src="/somnuslogo_square.jpg"
              alt="Somnus Logo"
              className="w-full h-full object-cover rounded-lg"
              onError={(e) => {
                (e.target as HTMLImageElement).src = "/somnuslogo.jpg";
              }}
            />
          </div>
          <div>
            <h1 className="text-base font-black tracking-wider text-slate-100 uppercase flex items-center gap-1.5">
              SOMNUS <span className="text-emerald-400 font-bold">AI</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-800 font-mono lowercase">
                v2.2 CDS
              </span>
            </h1>
            <p className="text-[11px] text-slate-400">
              Enterprise Insomnia & Sleep Disorders Clinical Decision System
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs font-semibold text-slate-400">
          <span className="flex items-center gap-1.5 text-emerald-400 bg-emerald-950/60 px-3 py-1 rounded-full border border-emerald-800/60">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            AASM & VA/DoD 2025 Certified
          </span>
        </div>
      </header>

      {/* Main Login Hero Section */}
      <main className="flex-1 flex items-center justify-center px-4 py-10 z-10">
        <div className="w-full max-w-md bg-[#111726]/90 border border-[#253046] backdrop-blur-2xl rounded-3xl p-8 shadow-2xl shadow-black/90 flex flex-col gap-5">
          
          {/* Logo & Portal Heading */}
          <div className="text-center space-y-1.5">
            <div className="w-14 h-14 rounded-2xl overflow-hidden mx-auto shadow-xl shadow-emerald-500/20 border border-emerald-500/40 bg-[#0f1118] p-1 mb-1">
              <img
                src="/somnuslogo_square.jpg"
                alt="Somnus AI"
                className="w-full h-full object-cover rounded-xl"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = "/somnuslogo.jpg";
                }}
              />
            </div>
            <h2 className="text-xl font-extrabold text-slate-100 tracking-tight">
              {mode === "login"
                ? "Clinical & Business Portal"
                : mode === "register"
                ? "Create Clinical Account"
                : "Reset Password via Gmail OTP"}
            </h2>
            <p className="text-xs text-slate-400 leading-relaxed max-w-xs mx-auto">
              {mode === "login"
                ? "Sign in to access your isolated clinical workspace or executive dashboard."
                : mode === "register"
                ? "Register your professional account to start managing evidence-grounded consultations."
                : "Enter your registered Gmail to receive a 6-digit OTP verification code."}
            </p>
          </div>

          {/* Mode Switcher Tabs (Hidden during Forgot Password) */}
          {mode !== "forgot" ? (
            <div className="flex bg-[#0c101c] p-1 rounded-xl border border-[#1e2536] text-xs font-semibold">
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setErrorMsg(null);
                  setSuccessMsg(null);
                }}
                className={`flex-1 py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                  mode === "login"
                    ? "bg-emerald-500 text-slate-950 font-bold shadow-md"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("register");
                  setErrorMsg(null);
                  setSuccessMsg(null);
                }}
                className={`flex-1 py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                  mode === "register"
                    ? "bg-emerald-500 text-slate-950 font-bold shadow-md"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Create Account</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setOtpStep("request");
                setErrorMsg(null);
                setSuccessMsg(null);
              }}
              className="text-xs text-slate-400 hover:text-emerald-400 flex items-center gap-1 w-fit transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Sign In</span>
            </button>
          )}

          {/* Error Banner */}
          {errorMsg && (
            <div className="p-3.5 rounded-2xl bg-red-950/70 border border-red-500/50 text-red-300 text-xs flex items-center gap-2 animate-in fade-in">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Success Banner */}
          {successMsg && (
            <div className="p-3.5 rounded-2xl bg-emerald-950/80 border border-emerald-500/50 text-emerald-300 text-xs flex items-center gap-2 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === "register" && (
              <div className="space-y-1.5 animate-in fade-in">
                <label className="text-xs font-semibold text-slate-300 block">
                  Full Name / Doctor Title
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Dr. Mohamed Tamer"
                  className="w-full bg-[#1b2234] border border-[#2d374e] rounded-xl py-2.5 px-3.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/40 transition-all font-sans"
                />
              </div>
            )}

            {/* Email Field */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 block">
                Professional Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="mohamedtamerrr01@gmail.com or doctor@clinic.org"
                  required
                  disabled={mode === "forgot" && otpStep === "verify"}
                  className="w-full bg-[#1b2234] border border-[#2d374e] rounded-xl py-2.5 pl-10 pr-4 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/40 transition-all font-mono"
                />
              </div>
            </div>

            {/* Password Field (Sign In / Register) */}
            {mode !== "forgot" && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-300 block">
                    Password
                  </label>
                  {mode === "login" && (
                    <button
                      type="button"
                      onClick={() => {
                        setMode("forgot");
                        setOtpStep("request");
                        setErrorMsg(null);
                        setSuccessMsg(null);
                      }}
                      className="text-[11px] text-emerald-400 hover:text-emerald-300 hover:underline transition-colors"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    className="w-full bg-[#1b2234] border border-[#2d374e] rounded-xl py-2.5 pl-10 pr-11 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/40 transition-all font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-2.5 text-slate-500 hover:text-slate-300 transition-colors p-0.5"
                    title={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}

            {/* Forgot Password OTP Verification Fields */}
            {mode === "forgot" && otpStep === "verify" && (
              <div className="space-y-3 animate-in fade-in">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300 block">
                    6-Digit Gmail OTP Verification Code
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-emerald-400 absolute left-3.5 top-3.5" />
                    <input
                      type="text"
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                      placeholder="e.g. 482910"
                      maxLength={6}
                      required
                      className="w-full bg-[#1b2234] border border-emerald-500/50 rounded-xl py-2.5 pl-10 pr-4 text-xs font-mono font-bold text-emerald-300 placeholder-slate-500 focus:outline-none focus:border-emerald-400 tracking-widest text-center"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300 block">
                    Set New Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                    <input
                      type={showPassword ? "text" : "password"}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="••••••••"
                      required
                      className="w-full bg-[#1b2234] border border-[#2d374e] rounded-xl py-2.5 pl-10 pr-11 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500 font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-2.5 text-slate-500 hover:text-slate-300 transition-colors p-0.5"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/25 transition-all flex items-center justify-center gap-2 mt-2"
            >
              <span>
                {loading
                  ? "Processing..."
                  : mode === "login"
                  ? "Sign In to Portal"
                  : mode === "register"
                  ? "Create My Account"
                  : otpStep === "request"
                  ? "Send 6-Digit OTP to Gmail"
                  : "Verify OTP & Update Password"}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick Access Credentials Banner */}
          <div className="p-3.5 rounded-2xl bg-[#0c101c] border border-[#1e2536] text-[11px] text-slate-400 space-y-1.5">
            <div className="flex items-center justify-between text-slate-300 font-semibold pb-1 border-b border-[#1e2536]">
              <span>Verified System Accounts:</span>
              <span className="text-[10px] text-emerald-400 font-mono">Isolated Data</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-300">👑 System Owner:</span>
              <span className="font-mono text-amber-300 font-bold">easyyapp@gmail.com / easy2026</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-300">🛡️ Chief Admin:</span>
              <span className="font-mono text-cyan-300 font-bold">admin@somnus.health / Admin@123</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-300">🩺 Specialist Doctor:</span>
              <span className="font-mono text-emerald-300 font-bold">doctor@clinic.org / Doctor@123</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-300">👤 Patient / Client:</span>
              <span className="font-mono text-slate-300 font-bold">patient@care.com / Patient@123</span>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="px-8 py-4 border-t border-[#1e2434] bg-[#0c101c] text-center text-xs text-slate-500 flex items-center justify-between flex-wrap gap-2 z-10">
        <span>© 2026 Somnus Health Intelligence Inc. All rights reserved.</span>
        <div className="flex items-center gap-4 text-[11px]">
          <span>FAISS Dense Vector Indexing</span>
          <span>•</span>
          <span>Per-User Multi-Tenant Isolation</span>
          <span>•</span>
          <span>Supabase Cloud Integration</span>
        </div>
      </footer>
    </div>
  );
};

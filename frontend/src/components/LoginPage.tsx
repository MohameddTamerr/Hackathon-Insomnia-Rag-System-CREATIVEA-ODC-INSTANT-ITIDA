"use client";

import React, { useState } from "react";
import {
  Shield,
  Lock,
  Mail,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  UserPlus,
  LogIn,
  KeyRound,
  ArrowLeft,
  Moon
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
          if (isSupabaseConfigured && supabase) {
            supabase.auth.resetPasswordForEmail(inputEmail).catch(() => {});
          }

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
          setSuccessMsg("Account registered successfully! Redirecting to Somnus workspace...");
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
    <div className="min-h-screen text-slate-100 flex flex-col justify-between font-sans relative overflow-hidden select-none bg-[#0d0f21]">
      {/* Ambient background glows */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-violet-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-600/15 rounded-full blur-3xl pointer-events-none" />

      {/* Top Navbar */}
      <header className="px-8 py-5 border-b border-[#242749]/60 bg-[#111327]/80 backdrop-blur-xl flex items-center justify-between z-10 shadow-lg">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl overflow-hidden shadow-lg shadow-violet-500/25 border border-violet-500/30 bg-[#0f1118] p-0.5">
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
            <h1 className="text-base font-black tracking-wider text-white uppercase flex items-center gap-1.5">
              SOMNUS <span className="text-violet-400 font-bold">AI</span>
            </h1>
            <p className="text-[11px] text-slate-400">
              {lang === "en" ? "Insomnia Assistant & Decision Support" : "مساعد الأرق ودعم القرار السريري"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs font-semibold text-slate-400">
          <span className="flex items-center gap-1.5 text-violet-300 bg-violet-950/60 px-3.5 py-1.5 rounded-full border border-violet-700/50 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-violet-400 animate-pulse"></span>
            AASM & VA/DoD Guidelines Grounded
          </span>
        </div>
      </header>

      {/* Main Login Card */}
      <main className="flex-1 flex items-center justify-center px-4 py-10 z-10">
        <div className="w-full max-w-md bg-[#161834]/90 border border-[#2c2f5a] backdrop-blur-2xl rounded-3xl p-8 shadow-2xl shadow-black/80 flex flex-col gap-5">
          
          {/* Header */}
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-2xl overflow-hidden mx-auto shadow-xl shadow-violet-500/30 border border-violet-500/40 bg-[#0f1118] p-0.5">
              <img
                src="/somnuslogo_square.jpg"
                alt="Somnus Logo"
                className="w-full h-full object-cover rounded-xl"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = "/logo.jpg";
                }}
              />
            </div>
            <h2 className="text-2xl font-extrabold text-white tracking-tight">
              {mode === "login"
                ? (lang === "en" ? "Welcome to Somnus" : "مرحباً بك في سومنوس")
                : mode === "register"
                ? (lang === "en" ? "Create Account" : "إنشاء حساب جديد")
                : (lang === "en" ? "Reset Password" : "إعادة تعيين كلمة المرور")}
            </h2>
            <p className="text-xs text-slate-400 leading-relaxed max-w-xs mx-auto">
              {mode === "login"
                ? (lang === "en" ? "Sign in to access your sleep logs and evidence-based consultations." : "سجل الدخول للوصول إلى سجلات النوم والاستشارات.")
                : mode === "register"
                ? (lang === "en" ? "Register your account to start tracking your sleep health." : "أنشئ حسابك لبدء تتبع صحة نومك.")
                : (lang === "en" ? "Enter your email to receive a verification OTP code." : "أدخل بريدك الإلكتروني لاستلام رمز التحقق.")}
            </p>
          </div>

          {/* Mode Switcher */}
          {mode !== "forgot" ? (
            <div className="flex bg-[#111327] p-1 rounded-2xl border border-[#23264c] text-xs font-semibold">
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setErrorMsg(null);
                  setSuccessMsg(null);
                }}
                className={`flex-1 py-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                  mode === "login"
                    ? "bg-violet-600 text-white font-bold shadow-md shadow-violet-600/30"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>{lang === "en" ? "Sign In" : "تسجيل الدخول"}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("register");
                  setErrorMsg(null);
                  setSuccessMsg(null);
                }}
                className={`flex-1 py-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                  mode === "register"
                    ? "bg-violet-600 text-white font-bold shadow-md shadow-violet-600/30"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>{lang === "en" ? "Create Account" : "إنشاء حساب"}</span>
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
              className="text-xs text-slate-400 hover:text-violet-400 flex items-center gap-1 w-fit transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{lang === "en" ? "Back to Sign In" : "العودة لتسجيل الدخول"}</span>
            </button>
          )}

          {/* Error Banner */}
          {errorMsg && (
            <div className="p-3.5 rounded-2xl bg-red-950/70 border border-red-500/50 text-red-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Success Banner */}
          {successMsg && (
            <div className="p-3.5 rounded-2xl bg-violet-950/80 border border-violet-500/50 text-violet-300 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-violet-400" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === "register" && (
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300 block">
                  {lang === "en" ? "Full Name" : "الاسم الكامل"}
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Malak Tamer"
                  className="w-full bg-[#1e2042] border border-[#2e3260] rounded-xl py-2.5 px-3.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500/40 transition-all font-sans"
                />
              </div>
            )}

            {/* Email */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 block">
                {lang === "en" ? "Email Address" : "البريد الإلكتروني"}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  required
                  disabled={mode === "forgot" && otpStep === "verify"}
                  className="w-full bg-[#1e2042] border border-[#2e3260] rounded-xl py-2.5 pl-10 pr-4 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500/40 transition-all font-sans"
                />
              </div>
            </div>

            {/* Password */}
            {mode !== "forgot" && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-300 block">
                    {lang === "en" ? "Password" : "كلمة المرور"}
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
                      className="text-[11px] text-violet-400 hover:text-violet-300 hover:underline transition-colors"
                    >
                      {lang === "en" ? "Forgot password?" : "نسيت كلمة المرور؟"}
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
                    className="w-full bg-[#1e2042] border border-[#2e3260] rounded-xl py-2.5 pl-10 pr-11 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500/40 transition-all font-sans"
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
            )}

            {/* OTP Fields */}
            {mode === "forgot" && otpStep === "verify" && (
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300 block">
                    {lang === "en" ? "6-Digit OTP Code" : "رمز التحقق المكون من 6 أرقام"}
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-violet-400 absolute left-3.5 top-3.5" />
                    <input
                      type="text"
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                      placeholder="482910"
                      maxLength={6}
                      required
                      className="w-full bg-[#1e2042] border border-violet-500/50 rounded-xl py-2.5 pl-10 pr-4 text-xs font-mono font-bold text-violet-300 placeholder-slate-500 focus:outline-none focus:border-violet-400 tracking-widest text-center"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300 block">
                    {lang === "en" ? "New Password" : "كلمة المرور الجديدة"}
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                    <input
                      type={showPassword ? "text" : "password"}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="••••••••"
                      required
                      className="w-full bg-[#1e2042] border border-[#2e3260] rounded-xl py-2.5 pl-10 pr-11 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-violet-500 font-sans"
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
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white font-bold text-sm shadow-xl shadow-violet-600/30 transition-all flex items-center justify-center gap-2 mt-2"
            >
              <span>
                {loading
                  ? (lang === "en" ? "Processing..." : "جاري التحميل...")
                  : mode === "login"
                  ? (lang === "en" ? "Sign In" : "دخول")
                  : mode === "register"
                  ? (lang === "en" ? "Create Account" : "تسجيل حساب")
                  : otpStep === "request"
                  ? (lang === "en" ? "Send OTP Code" : "إرسال رمز التحقق")
                  : (lang === "en" ? "Verify & Reset" : "تحقق وتعيين")}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick Demo Credentials */}
          <div className="p-3.5 rounded-2xl bg-[#111327] border border-[#23264c] text-[11px] text-slate-400 space-y-1">
            <div className="flex items-center justify-between text-slate-300 font-semibold pb-1 border-b border-[#23264c]">
              <span>{lang === "en" ? "Demo Accounts:" : "الحسابات التجريبية:"}</span>
              <span className="text-[10px] text-violet-400 font-mono">Isolated</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-300">👑 Admin / Owner:</span>
              <span className="font-mono text-amber-300 font-bold">easyyapp@gmail.com / easy2026</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-300">👤 User / Client:</span>
              <span className="font-mono text-violet-300 font-bold">patient@care.com / Patient@123</span>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="px-8 py-4 border-t border-[#242749]/60 bg-[#111327] text-center text-xs text-slate-500 flex items-center justify-between flex-wrap gap-2 z-10">
        <span>© 2026 Somnus Insomnia Assistant. All rights reserved.</span>
        <div className="flex items-center gap-4 text-[11px]">
          <span>Evidence-Based Guidelines</span>
          <span>•</span>
          <span>Private & Secure</span>
        </div>
      </footer>
    </div>
  );
};

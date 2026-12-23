"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Mail, Lock, Activity, ShieldCheck, ArrowRight, CheckCircle2, AlertCircle } from "lucide-react";
import { supabase, isSupabaseConfigured } from "../../lib/supabaseClient";
import { SomnusMark } from "../../components/SomnusMark";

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
          setSuccessMsg("Account created. Redirecting to the clinical workspace.");
          setTimeout(() => router.push("/"), 800);
        } else {
          setSuccessMsg("Confirmation email sent. Check your inbox, or sign in if email confirmation is disabled.");
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        setSuccessMsg("Signed in. Redirecting.");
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
    <div className="lg-page">
      <div className="lg-card">
        <div className="lg-brand">
          <SomnusMark size={34} className="lg-mark" decorative />
          <div>
            <h1 className="lg-wordmark">Somnus</h1>
            <p className="lg-sub">Clinical decision support</p>
          </div>
        </div>

        <div className="lg-tabs">
          <button
            type="button"
            onClick={() => {
              setIsSignUp(false);
              setErrorMsg(null);
              setSuccessMsg(null);
            }}
            className={`lg-tab ${!isSignUp ? "is-active" : ""}`}
          >
            Sign in
          </button>
          <button
            type="button"
            onClick={() => {
              setIsSignUp(true);
              setErrorMsg(null);
              setSuccessMsg(null);
            }}
            className={`lg-tab ${isSignUp ? "is-active" : ""}`}
          >
            Create account
          </button>
        </div>

        {errorMsg && (
          <div className="lg-alert is-error">
            <AlertCircle size={14} />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="lg-alert">
            <CheckCircle2 size={14} style={{ color: "var(--accent)" }} />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleAuth} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {isSignUp && (
            <div className="lg-field">
              <label className="lg-label">Full name and title</label>
              <div className="lg-input-wrap">
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Dr. Eleanor Vance, MD"
                  className="lg-input"
                  required={isSignUp}
                />
              </div>
            </div>
          )}

          <div className="lg-field">
            <label className="lg-label">Email address</label>
            <div className="lg-input-wrap">
              <Mail size={14} />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="clinician@hospital.org"
                className="lg-input"
                required
              />
            </div>
          </div>

          <div className="lg-field">
            <label className="lg-label">Password</label>
            <div className="lg-input-wrap">
              <Lock size={14} />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="lg-input"
                required
              />
            </div>
          </div>

          <button type="submit" disabled={loading} className="lg-btn" style={{ marginTop: 4 }}>
            {loading ? (
              <span>Authenticating</span>
            ) : (
              <>
                <span>{isSignUp ? "Register workspace" : "Access clinical workspace"}</span>
                <ArrowRight size={14} />
              </>
            )}
          </button>

          <div className="lg-divider">or</div>

          <button type="button" onClick={handleGoogleAuth} className="lg-btn lg-btn-ghost">
            <svg className="w-4 h-4" viewBox="0 0 24 24" width="15" height="15">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
            </svg>
            <span>Continue with institutional Google</span>
          </button>
        </form>

        <div className="lg-foot">
          <ShieldCheck size={12} style={{ color: "var(--accent)" }} />
          <span>Encrypted clinical data isolation, Supabase RLS</span>
        </div>
      </div>
    </div>
  );
}

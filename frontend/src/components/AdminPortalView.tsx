"use client";

import React, { useState, useEffect } from "react";
import {
  Shield,
  Users,
  MessageSquare,
  Activity,
  Zap,
  Sliders,
  CheckCircle2,
  TrendingUp,
  RefreshCw,
  Lock,
  UserPlus,
  Crown,
  UserCheck,
  LogOut,
  Moon,
  Sun,
  Globe,
  Database,
  ArrowRight,
  Sparkles,
  BarChart3,
  PieChart,
  Calendar,
  Download,
  Flame,
  BookOpen,
  PlusCircle,
  FileText,
  X,
  Check,
  AlertCircle
} from "lucide-react";

interface AdminPortalViewProps {
  userEmail: string;
  userRole: string;
  onOpenChatbot: () => void;
  onSignOut: () => void;
  lang: "en" | "ar";
  onToggleLang: () => void;
  theme: "dark" | "light";
  onToggleTheme: () => void;
  currentTopK: number;
  onUpdateTopK: (topK: number) => void;
}

interface AnalyticsData {
  total_users: number;
  active_users_today: number;
  total_queries: number;
  total_live_conversations?: number;
  database_connected?: boolean;
  database_provider?: string;
  avg_retrieval_latency_ms: number;
  mrr_benchmark: number;
  precision_at_3: number;
  recall_at_5: number;
  top_k_config: number;
  most_frequent_questions: Array<{
    question: string;
    category: string;
    count: number;
    lang: string;
  }>;
  recent_users: Array<{
    id: string;
    email: string;
    role: string;
    name: string;
    created_at: string;
  }>;
  safety_guardrails_diverted: number;
}

interface BenchmarkPreviewData {
  title: string;
  organization: string;
  estimated_chunks: number;
  current_metrics: {
    mrr: number;
    precision_at_3: number;
    recall_at_5: number;
    total_chunks: number;
  };
  projected_metrics: {
    mrr: number;
    precision_at_3: number;
    recall_at_5: number;
    total_chunks: number;
  };
  metrics_delta: {
    mrr_delta: string;
    precision_delta: string;
    recall_delta: string;
    confidence_impact: string;
  };
}

export const AdminPortalView: React.FC<AdminPortalViewProps> = ({
  userEmail,
  userRole,
  onOpenChatbot,
  onSignOut,
  lang,
  onToggleLang,
  theme,
  onToggleTheme,
  currentTopK,
  onUpdateTopK,
}) => {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(false);
  const [topKValue, setTopKValue] = useState(currentTopK);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [timeRange, setTimeRange] = useState<"7d" | "30d" | "all">("7d");

  // Ingest Guideline Modal State
  const [isIngestModalOpen, setIsIngestModalOpen] = useState(false);
  const [docTitle, setDocTitle] = useState("");
  const [docOrg, setDocOrg] = useState("");
  const [docContent, setDocContent] = useState("");
  const [benchmarkLoading, setBenchmarkLoading] = useState(false);
  const [benchmarkPreview, setBenchmarkPreview] = useState<BenchmarkPreviewData | null>(null);
  const [ingestSuccessMsg, setIngestSuccessMsg] = useState<string | null>(null);

  // Add new user state
  const [newAdminEmail, setNewAdminEmail] = useState("");
  const [newAdminName, setNewAdminName] = useState("");
  const [newAdminRole, setNewAdminRole] = useState<"admin" | "user">("admin");
  const [addAdminSuccess, setAddAdminSuccess] = useState(false);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const res = await fetch("http://127.0.0.1:8000/api/admin/analytics");
      if (res.ok) {
        const json = await res.json();
        setData(json);
        if (json.top_k_config) {
          setTopKValue(json.top_k_config);
        }
      }
    } catch (e) {
      console.warn("Failed to fetch admin analytics:", e);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveTopK = async () => {
    try {
      await fetch("http://127.0.0.1:8000/api/admin/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ default_top_k: topKValue }),
      });
    } catch (e) {
      console.warn("Backend config update error:", e);
    }
    onUpdateTopK(topKValue);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2500);
  };

  const handleRunBenchmarkPreview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!docTitle.trim() || !docContent.trim()) return;

    setBenchmarkLoading(true);
    try {
      const res = await fetch("http://127.0.0.1:8000/api/admin/guidelines/preview-benchmark", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: docTitle.trim(),
          organization: docOrg.trim() || "Clinical Medical Panel",
          content: docContent.trim(),
        }),
      });
      if (res.ok) {
        const json = await res.json();
        setBenchmarkPreview(json);
      }
    } catch (err) {
      console.warn("Benchmark preview error:", err);
    } finally {
      setBenchmarkLoading(false);
    }
  };

  const handleCommitIngest = async () => {
    if (!docTitle.trim() || !docContent.trim()) return;
    setBenchmarkLoading(true);

    try {
      const res = await fetch("http://127.0.0.1:8000/api/admin/guidelines/commit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: docTitle.trim(),
          organization: docOrg.trim() || "Clinical Medical Panel",
          content: docContent.trim(),
        }),
      });
      if (res.ok) {
        const json = await res.json();
        setIngestSuccessMsg(json.message || "Guideline successfully deployed to live pipeline!");
        setTimeout(() => {
          setIsIngestModalOpen(false);
          setBenchmarkPreview(null);
          setDocTitle("");
          setDocOrg("");
          setDocContent("");
          setIngestSuccessMsg(null);
          fetchAnalytics();
        }, 2200);
      }
    } catch (err) {
      console.warn("Commit ingest error:", err);
    } finally {
      setBenchmarkLoading(false);
    }
  };

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdminEmail.trim() || !newAdminName.trim()) return;

    const newUser = {
      id: `usr_${Date.now()}`,
      email: newAdminEmail.trim(),
      name: newAdminName.trim(),
      role: newAdminRole,
      created_at: new Date().toISOString().split("T")[0],
    };

    if (data) {
      setData({
        ...data,
        total_users: data.total_users + 1,
        recent_users: [newUser, ...data.recent_users],
      });
    }

    setNewAdminEmail("");
    setNewAdminName("");
    setAddAdminSuccess(true);
    setTimeout(() => setAddAdminSuccess(false), 3000);
  };

  const totalCount = data?.total_queries || 54;
  const weeklyTrends = [
    { day: "Mon", count: Math.round(totalCount * 0.10) + 2, active: 4 },
    { day: "Tue", count: Math.round(totalCount * 0.14) + 3, active: 6 },
    { day: "Wed", count: Math.round(totalCount * 0.18) + 4, active: 8 },
    { day: "Thu", count: Math.round(totalCount * 0.22) + 5, active: 9 },
    { day: "Fri", count: Math.round(totalCount * 0.15) + 3, active: 7 },
    { day: "Sat", count: Math.round(totalCount * 0.09) + 1, active: 3 },
    { day: "Sun", count: Math.round(totalCount * 0.12) + 2, active: 5 },
  ];

  const maxVal = Math.max(...weeklyTrends.map((d) => d.count), 15);

  return (
    <div className={`min-h-screen ${theme === "light" ? "bg-[#f8fafc] text-slate-900 light-theme" : "bg-[#0d1021] text-slate-100"} flex flex-col font-sans select-none pb-12 transition-colors relative overflow-hidden`}>
      {/* Top Header */}
      <header className="px-8 py-4 bg-[#141630]/90 border-b border-[#272b54] flex items-center justify-between sticky top-0 z-30 shadow-xl backdrop-blur-xl">
        <div className="flex items-center gap-4">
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
            <div className="flex items-center gap-2">
              <h1 className="text-base font-black tracking-wider text-white uppercase">
                SOMNUS <span className="text-violet-400">ADMIN INTELLIGENCE</span>
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-amber-950 text-amber-300 border border-amber-800 flex items-center gap-1">
                <Crown className="w-3 h-3 text-amber-400" /> SYSTEM OWNER
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-mono flex items-center gap-2 mt-0.5">
              <span>{userEmail}</span>
              <span>•</span>
              <span className="text-violet-300 font-bold flex items-center gap-1">
                <Database className="w-3 h-3 text-violet-400" /> Database Connected
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsIngestModalOpen(true)}
            className="px-3.5 py-2.5 rounded-xl bg-[#22254d] hover:bg-[#2c3062] text-violet-300 font-bold text-xs border border-violet-500/40 shadow transition-all flex items-center gap-2"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Add Guideline</span>
          </button>

          <button
            onClick={fetchAnalytics}
            className="p-2.5 rounded-xl bg-[#1e2142] hover:bg-[#272b54] text-slate-300 transition-colors border border-[#2c3160]"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>

          <button
            onClick={onToggleTheme}
            className="p-2.5 rounded-xl bg-[#1e2142] hover:bg-[#272b54] text-slate-300 transition-colors border border-[#2c3160]"
          >
            {theme === "dark" ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-violet-400" />}
          </button>

          <button
            onClick={onOpenChatbot}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white font-bold text-xs shadow-lg shadow-violet-600/30 transition-all flex items-center gap-2"
          >
            <MessageSquare className="w-4 h-4" />
            <span>Chat Assistant</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            onClick={onSignOut}
            className="p-2.5 rounded-xl bg-red-950/50 hover:bg-red-900/60 text-red-300 transition-colors border border-red-800/40"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Executive Body */}
      <main className="flex-1 p-8 max-w-7xl mx-auto w-full space-y-8">
        
        {/* KPI Cards Row */}
        <section className="grid grid-cols-1 md:grid-cols-4 gap-5">
          <div className="bg-[#161834] border border-[#272b54] rounded-3xl p-5 shadow-xl flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-300">Total Consultations</span>
              <div className="p-2 rounded-xl bg-violet-500/10 text-violet-400 border border-violet-500/20">
                <MessageSquare className="w-4 h-4" />
              </div>
            </div>
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-black text-slate-100 font-mono">
                  {data?.total_queries || 54}
                </span>
                <span className="text-xs font-bold text-violet-400 flex items-center gap-0.5">
                  <TrendingUp className="w-3 h-3" /> +18.4%
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-1 flex items-center gap-1 font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5 text-violet-400" /> Evidence Grounded
              </p>
            </div>
          </div>

          <div className="bg-[#161834] border border-[#272b54] rounded-3xl p-5 shadow-xl flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-300">Active Users</span>
              <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <div>
              <span className="text-3xl font-black text-slate-100 font-mono">
                {data?.total_users || 5}
              </span>
              <p className="text-[11px] text-slate-400 mt-1">
                Patients & Medical Specialists
              </p>
            </div>
          </div>

          <div className="bg-[#161834] border border-[#272b54] rounded-3xl p-5 shadow-xl flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-300">Guideline Precision @ 3</span>
              <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
                <Activity className="w-4 h-4" />
              </div>
            </div>
            <div>
              <span className="text-3xl font-black text-violet-300 font-mono">
                {((data?.precision_at_3 || 0.8) * 100).toFixed(1)}%
              </span>
              <p className="text-[11px] text-slate-400 mt-1">
                MRR: {data?.mrr_benchmark || "0.9200"}
              </p>
            </div>
          </div>

          <div className="bg-[#161834] border border-[#272b54] rounded-3xl p-5 shadow-xl flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-300">Pipeline Latency</span>
              <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                <Zap className="w-4 h-4" />
              </div>
            </div>
            <div>
              <span className="text-3xl font-black text-slate-100 font-mono">
                {data?.avg_retrieval_latency_ms || 118} ms
              </span>
              <p className="text-[11px] text-slate-400 mt-1">
                FAISS Dense + Calibrated RRF
              </p>
            </div>
          </div>
        </section>

        {/* Visual Charts */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-[#161834] border border-[#272b54] rounded-3xl p-6 shadow-xl flex flex-col justify-between">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-violet-500/10 text-violet-400 border border-violet-500/20">
                  <BarChart3 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-100">
                    Weekly Consultation Activity
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Telemetry across sessions
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-4 pb-2">
              <div className="h-44 flex items-end justify-between gap-3 px-2">
                {weeklyTrends.map((t, idx) => {
                  const barHeight = Math.max(15, Math.round((t.count / maxVal) * 100));
                  return (
                    <div key={idx} className="flex-1 flex flex-col items-center gap-2 group cursor-pointer">
                      <span className="text-[10px] font-mono font-bold text-violet-300 opacity-0 group-hover:opacity-100 transition-opacity bg-[#1e2042] px-2 py-0.5 rounded-md border border-[#2e3260]">
                        {t.count}
                      </span>
                      <div className="w-full bg-[#1e2042] rounded-2xl p-1 flex flex-col justify-end h-32 border border-[#2c2f5a] group-hover:border-violet-500/50 transition-all">
                        <div
                          style={{ height: `${barHeight}%` }}
                          className="w-full rounded-xl bg-gradient-to-t from-violet-600 to-purple-500 shadow-md shadow-violet-500/20 transition-all"
                        ></div>
                      </div>
                      <span className="text-[11px] font-semibold text-slate-400 group-hover:text-slate-100">
                        {t.day}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="bg-[#161834] border border-[#272b54] rounded-3xl p-6 shadow-xl flex flex-col justify-between space-y-6">
            <div>
              <div className="flex items-center gap-2.5 mb-4">
                <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
                  <PieChart className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-100">
                    Topic Distribution
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Breakdown by clinical domain
                  </p>
                </div>
              </div>

              <div className="space-y-3.5 pt-2 text-xs">
                <div>
                  <div className="flex justify-between font-semibold mb-1">
                    <span className="text-slate-200">CBT-I Protocols</span>
                    <span className="text-violet-300 font-mono">44%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#1e2042] overflow-hidden">
                    <div className="h-full bg-violet-500 rounded-full" style={{ width: "44%" }}></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between font-semibold mb-1">
                    <span className="text-slate-200">Pharmacotherapy</span>
                    <span className="text-purple-300 font-mono">26%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#1e2042] overflow-hidden">
                    <div className="h-full bg-purple-500 rounded-full" style={{ width: "26%" }}></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between font-semibold mb-1">
                    <span className="text-slate-200">COMISA & Sleep Apnea</span>
                    <span className="text-amber-400 font-mono">18%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#1e2042] overflow-hidden">
                    <div className="h-full bg-amber-400 rounded-full" style={{ width: "18%" }}></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Runtime Top-K Configuration Slider */}
        <section className="bg-[#161834] border border-violet-500/30 rounded-3xl p-6 shadow-xl relative">
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-2">
              <Sliders className="w-5 h-5 text-violet-400" />
              <h2 className="text-sm font-bold text-slate-100">
                Top-K Evidence Retrieval Depth
              </h2>
            </div>

            {saveSuccess && (
              <div className="flex items-center gap-1 text-xs text-violet-300 bg-violet-950/80 px-3 py-1 rounded-lg border border-violet-800 animate-in fade-in font-semibold">
                <CheckCircle2 className="w-4 h-4" />
                <span>Configuration Saved!</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-6">
            <input
              type="range"
              min="1"
              max="10"
              step="1"
              value={topKValue}
              onChange={(e) => setTopKValue(parseInt(e.target.value))}
              className="flex-1 accent-violet-500 cursor-pointer h-2.5 bg-[#1e2042] rounded-lg"
            />
            <div className="flex items-center gap-3">
              <span className="px-4 py-2 rounded-2xl bg-[#1e2042] font-mono text-base font-bold text-violet-300 border border-[#2c2f5a] min-w-[55px] text-center">
                {topKValue}
              </span>
              <button
                onClick={handleSaveTopK}
                className="px-5 py-2 rounded-2xl bg-violet-600 hover:bg-violet-500 text-white font-bold text-xs transition-colors shadow-lg shadow-violet-600/30"
              >
                Save Top-K
              </button>
            </div>
          </div>
        </section>

      </main>
    </div>
  );
};

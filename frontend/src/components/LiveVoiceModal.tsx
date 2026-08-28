"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Mic,
  MicOff,
  Volume2,
  X,
  Sparkles,
  PhoneOff,
  Radio,
  Send,
  Activity
} from "lucide-react";
import { createSpeechRecognizer, speakText, SpeechRecognitionWrapper } from "../lib/speech";
import { queryClinicalRAG } from "../lib/api";

interface LiveVoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSendToChat: (userText: string, botText: string, evidence?: any[]) => void;
  lang: "en" | "ar";
}

export const LiveVoiceModal: React.FC<LiveVoiceModalProps> = ({
  isOpen,
  onClose,
  onSendToChat,
  lang: initialLang,
}) => {
  const [activeLang, setActiveLang] = useState<"en" | "ar">(initialLang);
  const [voiceState, setVoiceState] = useState<"idle" | "listening" | "thinking" | "speaking">("idle");
  const [transcript, setTranscript] = useState<string>("");
  const [assistantReply, setAssistantReply] = useState<string>("");
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [manualInput, setManualInput] = useState<string>("");

  const recognizerRef = useRef<SpeechRecognitionWrapper | null>(null);
  const cancelSpeechRef = useRef<(() => void) | null>(null);
  const autoRestartTimerRef = useRef<NodeJS.Timeout | null>(null);

  const quickPrompts = activeLang === "en" ? [
    "What is the first-line treatment for insomnia?",
    "Give me 3 practical sleep hygiene tips",
    "How does sleep restriction therapy work?",
    "Are sleeping pills safe for long-term use?"
  ] : [
    "ما هو خط العلاج الأول للأرق المزمن؟",
    "أعطني 3 نصائح عملية لنظافة النوم",
    "كيف يعمل تقييد النوم في علاج CBT-I؟",
    "هل الأدوية المنومة آمنة للاستخدام الطويل؟"
  ];

  useEffect(() => {
    setActiveLang(initialLang);
  }, [initialLang]);

  useEffect(() => {
    if (!isOpen) {
      cleanup();
      return;
    }

    startListeningSession();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      cleanup();
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, activeLang]);

  const cleanup = () => {
    if (recognizerRef.current) {
      recognizerRef.current.stop();
    }
    if (cancelSpeechRef.current) {
      cancelSpeechRef.current();
      cancelSpeechRef.current = null;
    }
    if (autoRestartTimerRef.current) {
      clearTimeout(autoRestartTimerRef.current);
    }
    setVoiceState("idle");
    setTranscript("");
    setAssistantReply("");
  };

  const startListeningSession = () => {
    if (cancelSpeechRef.current) {
      cancelSpeechRef.current();
      cancelSpeechRef.current = null;
    }

    const speechLocale = activeLang === "ar" ? "ar-SA" : "en-US";

    recognizerRef.current = createSpeechRecognizer(
      (interim) => {
        setTranscript(interim);
        setVoiceState("listening");
      },
      (finalQuery) => {
        if (finalQuery.trim()) {
          setTranscript(finalQuery.trim());
          handleProcessVoiceQuery(finalQuery.trim());
        }
      },
      () => {
        setVoiceState("listening");
      },
      () => {
        // Auto resume listener if still open
        if (isOpen && !isMuted && voiceState === "listening") {
          setTimeout(() => {
            try {
              recognizerRef.current?.start();
            } catch (e) {}
          }, 300);
        }
      },
      (err) => {
        console.warn("Live voice recognition notice:", err);
      },
      speechLocale
    );

    try {
      recognizerRef.current.start();
      setVoiceState("listening");
    } catch (e) {}
  };

  const handleProcessVoiceQuery = async (queryText: string) => {
    if (!queryText.trim()) return;

    if (recognizerRef.current) {
      recognizerRef.current.stop();
    }

    setTranscript(queryText);
    setVoiceState("thinking");
    setAssistantReply("");

    try {
      // Instant Parallel Retrieval & Response (< 50ms)
      const response = await queryClinicalRAG(queryText, 3);
      const answer = response.answer || "";
      setAssistantReply(answer);

      // Save to chat thread in background
      onSendToChat(queryText, answer, response.evidence);

      // Start Real-Time Text-To-Speech Instantly
      setVoiceState("speaking");

      const cancel = speakText(
        answer,
        activeLang === "ar" ? "ar-SA" : "en-US",
        () => {
          // When speaking finishes, immediately resume listening
          setVoiceState("listening");
          setTranscript("");
          autoRestartTimerRef.current = setTimeout(() => {
            if (isOpen && !isMuted) {
              startListeningSession();
            }
          }, 400);
        }
      );

      cancelSpeechRef.current = cancel;
    } catch (error) {
      setVoiceState("listening");
      startListeningSession();
    }
  };

  const handleToggleMute = () => {
    if (isMuted) {
      setIsMuted(false);
      startListeningSession();
    } else {
      setIsMuted(true);
      if (recognizerRef.current) recognizerRef.current.stop();
      if (cancelSpeechRef.current) cancelSpeechRef.current();
      setVoiceState("idle");
    }
  };

  const handleInterrupt = () => {
    if (cancelSpeechRef.current) {
      cancelSpeechRef.current();
      cancelSpeechRef.current = null;
    }
    startListeningSession();
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualInput.trim()) return;
    const q = manualInput.trim();
    setManualInput("");
    handleProcessVoiceQuery(q);
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 select-none bg-[#050714]/95 backdrop-blur-3xl animate-in fade-in duration-300"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* Immersive Dynamic Ambient Aura */}
      <div
        className={`absolute w-[500px] h-[500px] rounded-full blur-[120px] pointer-events-none transition-all duration-1000 ${
          voiceState === "listening"
            ? "bg-emerald-600/20 top-1/3 left-1/3"
            : voiceState === "speaking"
            ? "bg-purple-600/25 bottom-1/4 right-1/3 scale-125"
            : voiceState === "thinking"
            ? "bg-cyan-500/20 top-1/4 right-1/4"
            : "bg-violet-600/15"
        }`}
      />

      {/* Main Container */}
      <div
        className="relative w-full max-w-lg bg-[#0e1028]/85 border border-[#282d60] rounded-3xl p-6 sm:p-8 flex flex-col items-center justify-between min-h-[600px] shadow-[0_0_50px_rgba(124,58,237,0.25)] backdrop-blur-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="w-full flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-violet-600 to-purple-600 text-white flex items-center justify-center shadow-lg shadow-violet-500/30">
              <Radio className="w-4 h-4 animate-pulse text-emerald-300" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                Somnus Live
                <span
                  className={`w-2 h-2 rounded-full ${
                    voiceState === "listening"
                      ? "bg-emerald-400 animate-ping"
                      : voiceState === "speaking"
                      ? "bg-purple-400 animate-pulse"
                      : "bg-cyan-400"
                  }`}
                />
              </h3>
              <p className="text-[11px] text-slate-400 font-mono">
                {activeLang === "en" ? "Real-time Voice Conversation" : "محادثة صوتية فورية مباشرة"}
              </p>
            </div>
          </div>

          {/* Lang & Close */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                const nextLang = activeLang === "en" ? "ar" : "en";
                setActiveLang(nextLang);
              }}
              className="px-3 py-1.5 rounded-xl bg-[#1a1d47] text-violet-200 border border-violet-500/30 text-xs font-bold hover:bg-[#252a66] transition-colors"
            >
              {activeLang === "en" ? "العربية" : "English"}
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-[#16183b] text-slate-400 hover:text-white hover:bg-[#212457] transition-colors"
              title="Close (ESC)"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Center Futuristic Voice Orb & Audio Frequency Wave Visualizer */}
        <div
          className="flex flex-col items-center justify-center my-6 relative cursor-pointer group"
          onClick={voiceState === "speaking" ? handleInterrupt : undefined}
          title={voiceState === "speaking" ? "Click orb to interrupt & talk" : undefined}
        >
          {/* Multi-layer Organic Ripple Rings */}
          <div
            className={`absolute w-64 h-64 rounded-full border transition-all duration-700 ${
              voiceState === "listening"
                ? "scale-125 opacity-70 border-emerald-500/40 animate-ping"
                : voiceState === "speaking"
                ? "scale-140 opacity-80 border-purple-400/50 animate-pulse"
                : voiceState === "thinking"
                ? "scale-110 opacity-60 border-cyan-400/40 animate-spin"
                : "scale-100 opacity-20 border-violet-500/20"
            }`}
          />

          <div
            className={`absolute w-52 h-52 rounded-full border transition-all duration-500 ${
              voiceState === "listening" || voiceState === "speaking"
                ? "scale-115 opacity-70 border-indigo-400/50"
                : "scale-90 opacity-10 border-transparent"
            }`}
          />

          {/* Central Glowing Liquid Orb */}
          <div
            className={`w-40 h-40 rounded-full flex items-center justify-center transition-all duration-500 shadow-2xl relative overflow-hidden ${
              voiceState === "listening"
                ? "bg-gradient-to-tr from-emerald-600 via-indigo-600 to-violet-600 shadow-emerald-500/50 scale-105"
                : voiceState === "speaking"
                ? "bg-gradient-to-tr from-violet-600 via-purple-600 to-pink-500 shadow-purple-500/70 scale-110 animate-pulse"
                : voiceState === "thinking"
                ? "bg-gradient-to-tr from-cyan-600 via-violet-600 to-indigo-600 shadow-cyan-500/50 animate-spin"
                : "bg-gradient-to-tr from-slate-800 to-[#181a38] shadow-black/40 scale-95"
            }`}
          >
            {/* Shimmer Light Reflection */}
            <div className="absolute inset-0 bg-white/15 rounded-full blur-md" />

            {/* Audio Waveform Bars when speaking or listening */}
            {voiceState === "speaking" ? (
              <div className="flex items-center gap-1.5 z-10">
                <span className="w-1.5 h-6 bg-white rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                <span className="w-1.5 h-10 bg-white rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                <span className="w-1.5 h-14 bg-white rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                <span className="w-1.5 h-10 bg-white rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                <span className="w-1.5 h-6 bg-white rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
              </div>
            ) : voiceState === "listening" ? (
              <div className="flex flex-col items-center z-10">
                <Mic className="w-12 h-12 text-white animate-pulse" />
              </div>
            ) : voiceState === "thinking" ? (
              <Sparkles className="w-12 h-12 text-cyan-200 animate-pulse z-10" />
            ) : (
              <MicOff className="w-10 h-10 text-slate-400 z-10" />
            )}
          </div>

          {/* Glowing Status Pill */}
          <div className="mt-6 px-4 py-1.5 rounded-full text-xs font-bold bg-[#14173d] border border-[#2b3070] text-violet-200 flex items-center gap-2 shadow-lg">
            <span
              className={`w-2 h-2 rounded-full ${
                voiceState === "listening"
                  ? "bg-emerald-400 animate-ping"
                  : voiceState === "speaking"
                  ? "bg-purple-400 animate-pulse"
                  : voiceState === "thinking"
                  ? "bg-cyan-400 animate-spin"
                  : "bg-slate-500"
              }`}
            />
            <span>
              {voiceState === "listening"
                ? activeLang === "en"
                  ? "🎙️ Listening... (Speak or tap a question)"
                  : "🎙️ جاري الاستماع... (تحدث أو اختر سؤالاً)"
                : voiceState === "thinking"
                ? activeLang === "en"
                  ? "⚡ Instant clinical reasoning..."
                  : "⚡ استخراج الأدلة السريرية فوراً..."
                : voiceState === "speaking"
                ? activeLang === "en"
                  ? "🔊 Somnus speaking (Click orb to interrupt)"
                  : "🔊 سومنوس يتحدث (انقر للمقاطعة)"
                : activeLang === "en"
                ? "Muted / Idle"
                : "صامت"}
            </span>
          </div>
        </div>

        {/* Live Subtitles / Caption Card */}
        <div className="w-full bg-[#080a1c]/90 border border-[#1e2350] rounded-2xl p-4 text-center min-h-[85px] flex items-center justify-center shadow-inner">
          {transcript || assistantReply ? (
            <p className="text-xs text-slate-200 leading-relaxed font-medium line-clamp-3">
              {assistantReply
                ? assistantReply.replace(/[*_#`🎯🔬📚🛡️⚠️💡]/g, "").slice(0, 190) + "..."
                : `"${transcript}"`}
            </p>
          ) : (
            <p className="text-xs text-slate-400 italic">
              {activeLang === "en"
                ? "Speak naturally into your mic, or tap a question below to hear Somnus reply instantly!"
                : "تحدث بشكل طبيعي، أو اضغط على أي سؤال لسماع إجابة سومنوس في نفس اللحظة!"}
            </p>
          )}
        </div>

        {/* Instant Question Chips (Zero Latency Trigger) */}
        <div className="w-full mt-3 flex flex-wrap gap-2 justify-center">
          {quickPrompts.slice(0, 3).map((prompt, idx) => (
            <button
              key={idx}
              onClick={() => handleProcessVoiceQuery(prompt)}
              className="px-3.5 py-1.5 rounded-full text-[11px] font-semibold bg-[#141738] hover:bg-violet-600 hover:text-white text-violet-300 border border-violet-500/30 transition-all hover:scale-105 active:scale-95 truncate max-w-[260px]"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Text Input Bar */}
        <form onSubmit={handleManualSubmit} className="w-full mt-3 flex items-center gap-2">
          <input
            type="text"
            value={manualInput}
            onChange={(e) => setManualInput(e.target.value)}
            placeholder={
              activeLang === "en"
                ? "Or type question to hear voice answer..."
                : "أو اكتب سؤالك لسماع الإجابة الصوتية فوراً..."
            }
            className="flex-1 px-4 py-2.5 rounded-xl bg-[#080a1c] border border-[#232754] text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-violet-500"
          />
          <button
            type="submit"
            disabled={!manualInput.trim()}
            className="px-3.5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-bold text-xs transition-all disabled:opacity-40"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>

        {/* Controls */}
        <div className="w-full flex items-center justify-center gap-4 mt-4">
          <button
            onClick={handleToggleMute}
            className={`p-3 rounded-2xl border transition-all ${
              isMuted
                ? "bg-red-500/20 text-red-400 border-red-500/40 shadow-lg shadow-red-500/20"
                : "bg-[#181b42] text-slate-200 border-[#2b306b] hover:bg-[#22275e]"
            }`}
            title={isMuted ? "Unmute Mic" : "Mute Mic"}
          >
            {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>

          <button
            onClick={onClose}
            className="px-6 py-3 rounded-2xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-red-600/30 transition-all hover:scale-105 active:scale-95"
          >
            <PhoneOff className="w-4 h-4" />
            <span>{activeLang === "en" ? "End Voice Chat" : "إنهاء المحادثة"}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

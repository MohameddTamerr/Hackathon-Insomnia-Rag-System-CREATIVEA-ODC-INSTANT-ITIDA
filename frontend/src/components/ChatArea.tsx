"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Sparkles,
  Volume2,
  VolumeX,
  Copy,
  Check,
  RotateCcw,
  ThumbsUp,
  ThumbsDown,
  ChevronUp,
  ChevronDown,
  User,
  Shield,
  FileText,
  AlertTriangle,
  BookOpen,
  Moon,
  Sparkle
} from "lucide-react";
import { Message, EvidenceItem } from "@/lib/types";
import { speakText } from "@/lib/speech";

interface ChatAreaProps {
  messages: Message[];
  isLoading: boolean;
  onOpenSourceInspector: (evidence: EvidenceItem[], activeChunkId?: string) => void;
  onRegenerate: () => void;
  onSendMessage?: (query: string) => void;
  lang: "en" | "ar";
  theme?: "dark" | "light";
}

function isArabicText(text: string): boolean {
  return /[\u0600-\u06FF]/.test(text || "");
}

// Clean and parse inline text (bold, italic, citations)
function renderInlineText(
  text: string,
  evidence?: EvidenceItem[],
  onOpenSourceInspector?: (evidence: EvidenceItem[], activeChunkId?: string) => void,
  isLight?: boolean
) {
  const parts = text.split(/(\[[^\]]+·[^\]]+\]|\[\+\]|\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);

  return parts.map((part, index) => {
    if (!part) return null;

    if (part.startsWith("[") && part.endsWith("]") && (part.includes("·") || part.includes("p.") || part.includes("Page") || part.includes("الصفحة"))) {
      const citationLabel = part.slice(1, -1).trim();
      const matchedItem = evidence?.find((e) =>
        citationLabel.toLowerCase().includes(String(e.page)) ||
        e.source.toLowerCase().includes(citationLabel.split("·")[0].toLowerCase().trim())
      );

      return (
        <span
          key={index}
          onClick={() => {
            if (evidence && evidence.length > 0 && onOpenSourceInspector) {
              onOpenSourceInspector(evidence, matchedItem?.chunk_id);
            }
          }}
          className="citation-pill inline-flex flex-wrap items-center max-w-full break-words mx-1"
          title="View clinical source"
        >
          <BookOpen className="w-3 h-3 text-violet-600 mr-0.5 inline" />
          {citationLabel}
        </span>
      );
    }

    if (part === "[+]") return null;

    if (part.startsWith("**") && part.endsWith("**") && part.length >= 4) {
      return (
        <strong key={index} className={`font-bold ${isLight ? "text-slate-900" : "text-white"}`}>
          {part.slice(2, -2)}
        </strong>
      );
    }

    if (part.startsWith("*") && part.endsWith("*") && part.length >= 2 && !part.startsWith("**")) {
      return (
        <em key={index} className={`italic ${isLight ? "text-slate-700" : "text-slate-300"}`}>
          {part.slice(1, -1)}
        </em>
      );
    }

    if (part.startsWith("`") && part.endsWith("`") && part.length >= 2) {
      return (
        <code key={index} className={`px-1.5 py-0.5 rounded font-mono text-[11px] border ${
          isLight ? "bg-violet-50 text-violet-700 border-violet-200" : "bg-[#1a1a35] text-violet-300 border-[#2a2a4a]"
        }`}>
          {part.slice(1, -1)}
        </code>
      );
    }

    const cleanText = part
      .replace(/^#{1,6}\s*/g, "")
      .replace(/\*\*/g, "")
      .replace(/__/g, "");

    return <span key={index}>{cleanText}</span>;
  });
}

function renderStructuredResponse(
  rawText: string,
  evidence?: EvidenceItem[],
  onOpenSourceInspector?: (evidence: EvidenceItem[], activeChunkId?: string) => void,
  isLight?: boolean
) {
  const lines = rawText.split("\n");
  const renderedElements: React.ReactNode[] = [];

  lines.forEach((line, idx) => {
    const trimmed = line.trim();
    if (!trimmed) {
      renderedElements.push(<div key={`spacer-${idx}`} className="h-1.5" />);
      return;
    }

    // Numbered List
    const numMatch = trimmed.match(/^(\d+)\.\s+(.*)/);
    if (numMatch) {
      const num = numMatch[1];
      const rest = numMatch[2];
      renderedElements.push(
        <div key={idx} className="flex items-start gap-2.5 my-1.5 pl-1">
          <span className="w-5 h-5 rounded-full bg-violet-100 text-violet-700 font-mono text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
            {num}
          </span>
          <div className={`flex-1 leading-relaxed ${isLight ? "text-slate-800" : "text-slate-200"}`}>
            {renderInlineText(rest, evidence, onOpenSourceInspector, isLight)}
          </div>
        </div>
      );
      return;
    }

    // Bullet Points
    if (trimmed.startsWith("•") || trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
      const bulletContent = trimmed.replace(/^[•\-*]\s*/, "");
      return renderedElements.push(
        <div key={idx} className="flex items-start gap-2.5 my-1 pl-2">
          <span className="w-1.5 h-1.5 rounded-full bg-violet-600 shrink-0 mt-2"></span>
          <div className={`flex-1 leading-relaxed ${isLight ? "text-slate-800" : "text-slate-200"}`}>
            {renderInlineText(bulletContent, evidence, onOpenSourceInspector, isLight)}
          </div>
        </div>
      );
    }

    // Regular Paragraph
    renderedElements.push(
      <p key={idx} className={`leading-relaxed my-1 ${isLight ? "text-slate-800" : "text-slate-200"}`}>
        {renderInlineText(trimmed, evidence, onOpenSourceInspector, isLight)}
      </p>
    );
  });

  return renderedElements;
}

export const ChatArea: React.FC<ChatAreaProps> = ({
  messages,
  isLoading,
  onOpenSourceInspector,
  onRegenerate,
  onSendMessage,
  lang,
  theme = "dark",
}) => {
  const isLight = theme === "light";
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [stopSpeechFn, setStopSpeechFn] = useState<(() => void) | null>(null);
  const [likedMap, setLikedMap] = useState<Record<string, "up" | "down">>({});
  const [expandedSources, setExpandedSources] = useState<Record<string, boolean>>({});
  const [thinkingStep, setThinkingStep] = useState<number>(0);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  // Cycling thinking status messages
  useEffect(() => {
    if (!isLoading) {
      setThinkingStep(0);
      return;
    }
    const interval = setInterval(() => {
      setThinkingStep((prev) => (prev + 1) % 4);
    }, 750);
    return () => clearInterval(interval);
  }, [isLoading]);

  const thinkingStepsEn = [
    "Thinking & analyzing question...",
    "Retrieving AASM & VA/DoD clinical guidelines...",
    "Evaluating evidence strength & GRADE consensus...",
    "Synthesizing clinical decision recommendation..."
  ];

  const thinkingStepsAr = [
    "جاري التفكير وتحليل السؤال السريري...",
    "استرجاع الدلائل الإرشادية لـ AASM و VA/DoD 2025...",
    "تقييم قوة الأدلة السريرية وتوافق GRADE...",
    "صياغة التوصية الطبية المعتمدة بدقة..."
  ];

  const t = {
    copy: lang === "en" ? "Copy" : "نسخ",
    copied: lang === "en" ? "Copied!" : "تم النسخ!",
    listen: lang === "en" ? "Listen" : "استماع",
    stop: lang === "en" ? "Stop" : "إيقاف",
  };

  const suggestedQuestions = [
    lang === "en" ? "How does insomnia affect the body?" : "كيف يؤثر الأرق على الجسم؟",
    lang === "en" ? "Sleep hygiene tips" : "نصائح النظافة النومية",
    lang === "en" ? "Medications for insomnia" : "أدوية الأرق",
  ];

  const handleCopy = (id: string, text: string) => {
    const plainText = text
      .replace(/[*_#`]/g, "")
      .replace(/\[\+\]/g, "")
      .trim();
    navigator.clipboard.writeText(plainText);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleListen = (id: string, text: string) => {
    if (speakingId === id && stopSpeechFn) {
      stopSpeechFn();
      setSpeakingId(null);
      setStopSpeechFn(null);
      return;
    }

    if (stopSpeechFn) {
      stopSpeechFn();
    }

    setSpeakingId(id);
    const speechLang = isArabicText(text) ? "ar-SA" : "en-US";
    const cancel = speakText(text, speechLang, () => {
      setSpeakingId(null);
      setStopSpeechFn(null);
    });
    setStopSpeechFn(() => cancel);
  };

  const toggleSources = (msgId: string) => {
    setExpandedSources((prev) => ({ ...prev, [msgId]: !prev[msgId] }));
  };

  return (
    <div className="flex-1 flex flex-col overflow-y-auto px-3 sm:px-6 py-4 sm:py-6 gap-4 sm:gap-6 max-w-3xl mx-auto w-full scrollbar-thin">
      {/* Hero Welcome Header */}
      <div className="text-center my-2 sm:my-3 space-y-1.5 sm:space-y-2 select-none">
        <h2 className={`text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight ${isLight ? "text-slate-900" : "text-white"}`}>
          {lang === "en" ? (
            <>
              Ask me anything about <span className="text-violet-600">insomnia</span>
            </>
          ) : (
            <>
              اسألني أي شيء عن <span className="text-violet-600">الأرق</span>
            </>
          )}
        </h2>
        <div className={`flex items-center justify-center gap-2 text-sm ${isLight ? "text-slate-500" : "text-slate-400"}`}>
          <Shield className="w-4 h-4 text-violet-600" />
          <span>
            {lang === "en"
              ? "Get evidence-based answers from trusted clinical guidelines"
              : "احصل على إجابات مبنية على الأدلة من المبادئ التوجيهية السريرية"}
          </span>
        </div>
      </div>

      {/* Messages Stream */}
      {messages.map((msg) => {
        const textContent = msg.text || msg.content || "";
        const isAr = isArabicText(textContent);
        const showSources = expandedSources[msg.id] !== false;

        // User Message Bubble (Matches Image 1)
        if (msg.sender === "user") {
          return (
            <div key={msg.id} className="flex justify-end">
              <div className="flex items-start gap-3 max-w-[80%] min-w-0">
                <div
                  dir={isAr ? "rtl" : "ltr"}
                  className={`bg-violet-600 text-white rounded-2xl rounded-tr-sm px-5 py-3 text-sm leading-relaxed shadow-md min-w-0 break-words ${
                    isAr ? "text-right" : "text-left"
                  }`}
                >
                  {textContent}
                </div>
                <div className="w-8 h-8 rounded-full bg-violet-100 text-violet-700 flex items-center justify-center shrink-0 mt-0.5 shadow-sm text-xs font-bold border border-violet-200">
                  <User className="w-4 h-4" />
                </div>
              </div>
            </div>
          );
        }

        // Assistant Message Card (Matches Image 1)
        return (
          <div key={msg.id} className="flex items-start gap-3 w-full min-w-0">
            {/* Assistant Moon Icon Avatar */}
            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5 shadow-sm border ${
              isLight ? "bg-violet-50 text-violet-600 border-violet-200" : "bg-[#2a2a55] text-violet-400 border-violet-500/30"
            }`}>
              <Sparkles className="w-4 h-4" />
            </div>

            {/* Assistant Response Card */}
            <div
              className={`flex-1 min-w-0 rounded-2xl rounded-tl-sm p-4 sm:p-6 shadow-sm border flex flex-col gap-4 transition-colors ${
                isLight
                  ? "bg-white border-[#eef1f6] text-slate-800"
                  : "bg-[#1a1a35] border-[#2a2a4a] text-slate-200"
              }`}
            >
              {/* Response Text */}
              <div
                dir={isAr ? "rtl" : "ltr"}
                className={`text-sm space-y-2 min-w-0 break-words ${
                  isAr ? "text-right font-sans text-[14.5px] leading-7" : "text-left leading-relaxed"
                }`}
              >
                {renderStructuredResponse(textContent, msg.evidence, onOpenSourceInspector, isLight)}
              </div>

              {/* Sources Section (Matches Image 1) */}
              {msg.evidence && msg.evidence.length > 0 && (
                <div className={`border-t pt-3 mt-1 min-w-0 ${isLight ? "border-slate-100" : "border-[#2a2a4a]"}`}>
                  <div className="flex items-center justify-between mb-2.5">
                    <span className={`text-xs font-bold ${isLight ? "text-violet-900" : "text-slate-300"}`}>
                      {lang === "en" ? "Sources" : "المصادر"}
                    </span>
                  </div>

                  {showSources && (
                    <div className="space-y-2 min-w-0">
                      {msg.evidence.map((ev, eidx) => (
                        <div
                          key={eidx}
                          onClick={() => onOpenSourceInspector(msg.evidence!, ev.chunk_id)}
                          className={`flex items-center justify-between gap-3 min-w-0 p-3 rounded-xl border transition-all cursor-pointer group ${
                            isLight
                              ? "bg-[#fafbff] border-[#e9ecf5] hover:border-violet-300 hover:bg-violet-50/50"
                              : "bg-[#14142a] border-[#2a2a4a] hover:border-violet-500/40"
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <FileText className={`w-4 h-4 shrink-0 ${isLight ? "text-slate-500" : "text-violet-400"}`} />
                            <span className={`text-xs font-medium min-w-0 truncate ${isLight ? "text-slate-800" : "text-slate-200"}`}>
                              {ev.source} {ev.organization ? `(${ev.organization})` : ""}
                            </span>
                          </div>
                          <span className={`text-xs font-mono shrink-0 ${isLight ? "text-slate-500" : "text-slate-400"}`}>
                            p. {ev.page}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Toggle Button */}
                  <button
                    onClick={() => toggleSources(msg.id)}
                    className="text-xs text-violet-600 hover:text-violet-700 font-semibold flex items-center gap-1 mt-2.5 transition-colors"
                  >
                    <span>{showSources ? (lang === "en" ? "Show less" : "عرض أقل") : (lang === "en" ? "Show more" : "عرض المزيد")}</span>
                    {showSources ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </button>
                </div>
              )}

              {/* Bottom Action Row */}
              <div className={`pt-2 border-t flex flex-wrap items-center justify-between gap-2 text-xs ${
                isLight ? "border-slate-100 text-slate-500" : "border-[#2a2a4a]/60 text-slate-400"
              }`}>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() =>
                      setLikedMap((prev) => ({
                        ...prev,
                        [msg.id]: prev[msg.id] === "up" ? ("" as any) : "up",
                      }))
                    }
                    className={`p-1.5 rounded-lg transition-colors ${
                      likedMap[msg.id] === "up"
                        ? "text-violet-600 bg-violet-100"
                        : "hover:text-slate-800 hover:bg-slate-100"
                    }`}
                  >
                    <ThumbsUp className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() =>
                      setLikedMap((prev) => ({
                        ...prev,
                        [msg.id]: prev[msg.id] === "down" ? ("" as any) : "down",
                      }))
                    }
                    className={`p-1.5 rounded-lg transition-colors ${
                      likedMap[msg.id] === "down"
                        ? "text-red-600 bg-red-100"
                        : "hover:text-slate-800 hover:bg-slate-100"
                    }`}
                  >
                    <ThumbsDown className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => handleListen(msg.id, textContent)}
                    className={`flex items-center gap-1 px-2 py-1 rounded-lg font-medium transition-colors ${
                      speakingId === msg.id ? "bg-violet-100 text-violet-700 font-bold" : "hover:bg-slate-100"
                    }`}
                  >
                    {speakingId === msg.id ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                    <span>{speakingId === msg.id ? t.stop : t.listen}</span>
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={onRegenerate}
                    className="flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-slate-100 transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{lang === "en" ? "Regenerate" : "إعادة التوليد"}</span>
                  </button>

                  <button
                    onClick={() => handleCopy(msg.id, textContent)}
                    className="flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-slate-100 transition-colors"
                  >
                    {copiedId === msg.id ? <Check className="w-3.5 h-3.5 text-violet-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedId === msg.id ? t.copied : t.copy}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })}

      {/* Somnus Animated Thinking & Reasoning Box (Gemini-Style) */}
      {isLoading && (
        <div className="flex items-start gap-3 w-full min-w-0 animate-in fade-in duration-300">
          {/* Somnus Avatar with pulsating glow */}
          <div className="relative shrink-0">
            <div className="w-8 h-8 rounded-full overflow-hidden border border-violet-500/40 shadow-md shadow-violet-500/20 animate-pulse">
              <img
                src="/somnuslogo_square.jpg"
                alt="Somnus AI"
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = "none";
                }}
              />
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-white dark:border-[#0d1021] animate-ping" />
          </div>

          {/* Thinking Card */}
          <div
            className={`flex-1 min-w-0 rounded-2xl p-4 sm:p-5 border transition-all ${
              isLight
                ? "bg-white border-violet-100 shadow-sm"
                : "bg-[#181a38] border-[#2c3166] shadow-lg shadow-black/20"
            }`}
          >
            {/* Thinking Header & Bouncing Dots */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-violet-600 dark:text-violet-400">
                  {lang === "en" ? "Somnus is thinking" : "سومنوس يفكر"}
                </span>

                {/* 3 Bouncing Gradient Dots */}
                <div className="flex items-center gap-1 ml-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-violet-600 animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
              </div>

              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-violet-100 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300 border border-violet-200 dark:border-violet-800/40">
                {lang === "en" ? "Clinical RAG" : "دلائل سريرية"}
              </span>
            </div>

            {/* Dynamic Step Status Pill */}
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-violet-50/70 dark:bg-[#12142e] border border-violet-200/60 dark:border-violet-900/40 text-xs font-medium text-violet-800 dark:text-violet-300 mb-3.5">
              <span className="w-2 h-2 rounded-full bg-violet-600 dark:bg-violet-400 animate-ping shrink-0" />
              <span className="truncate">
                {lang === "en"
                  ? thinkingStepsEn[thinkingStep % thinkingStepsEn.length]
                  : thinkingStepsAr[thinkingStep % thinkingStepsAr.length]}
              </span>
            </div>

            {/* Shimmering Response Wave Skeleton */}
            <div className="space-y-2">
              <div className={`h-3 rounded-full w-4/5 animate-pulse ${isLight ? "bg-slate-200" : "bg-[#252a57]"}`} />
              <div className={`h-3 rounded-full w-full animate-pulse delay-75 ${isLight ? "bg-slate-100" : "bg-[#20244d]"}`} />
              <div className={`h-3 rounded-full w-2/3 animate-pulse delay-150 ${isLight ? "bg-slate-100" : "bg-[#1b1f42]"}`} />
            </div>
          </div>
        </div>
      )}

      {/* Suggestion Chips (Matches Image 1) */}
      {!isLoading && onSendMessage && (
        <div className="flex items-center gap-2.5 flex-wrap justify-center mt-2 select-none">
          {suggestedQuestions.map((q, i) => (
            <button
              key={i}
              onClick={() => onSendMessage(q)}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-all border shadow-sm ${
                isLight
                  ? "bg-white text-violet-700 border-violet-200 hover:bg-violet-50 hover:border-violet-400"
                  : "bg-[#181a38] text-violet-300 border-violet-500/40 hover:bg-[#232752]"
              }`}
            >
              {q}
            </button>
          ))}
          <button
            onClick={() => {}}
            className={`w-8 h-8 rounded-full border flex items-center justify-center transition-all ${
              isLight
                ? "bg-white border-slate-200 text-slate-500 hover:text-violet-600"
                : "border-[#2a2a4a] text-slate-400 hover:text-violet-400"
            }`}
            title="Refresh suggestions"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <div ref={messagesEndRef} />
    </div>
  );
};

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
  Edit3,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  User,
  Shield,
  FileText,
  AlertTriangle,
  CheckCircle2,
  BookOpen
} from "lucide-react";
import { Message, EvidenceItem } from "@/lib/types";
import { speakText } from "@/lib/speech";

interface ChatAreaProps {
  messages: Message[];
  isLoading: boolean;
  onOpenSourceInspector: (evidence: EvidenceItem[], activeChunkId?: string) => void;
  onRegenerate: () => void;
  lang: "en" | "ar";
}

function isArabicText(text: string): boolean {
  return /[\u0600-\u06FF]/.test(text || "");
}

// Clean and parse inline text (bold, italic, citations, strikethrough)
function renderInlineText(text: string, evidence?: EvidenceItem[], onOpenSourceInspector?: (evidence: EvidenceItem[], activeChunkId?: string) => void) {
  // Split by citations [Source · Page] or bold **text** or inline code `code`
  const parts = text.split(/(\[[^\]]+·[^\]]+\]|\[\+\]|\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);

  return parts.map((part, index) => {
    if (!part) return null;

    // Citation Pill [AASM p.6]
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
          className="citation-pill inline-flex mx-1"
          title="View verified clinical excerpt in Source Inspector"
        >
          <BookOpen className="w-3 h-3 text-emerald-400 mr-0.5 inline" />
          {citationLabel}
        </span>
      );
    }

    if (part === "[+]") return null;

    // Bold **text**
    if (part.startsWith("**") && part.endsWith("**") && part.length >= 4) {
      return (
        <strong key={index} className="text-slate-100 font-bold">
          {part.slice(2, -2)}
        </strong>
      );
    }

    // Italic *text*
    if (part.startsWith("*") && part.endsWith("*") && part.length >= 2 && !part.startsWith("**")) {
      return (
        <em key={index} className="text-slate-300 italic">
          {part.slice(1, -1)}
        </em>
      );
    }

    // Inline code `text`
    if (part.startsWith("`") && part.endsWith("`") && part.length >= 2) {
      return (
        <code key={index} className="px-1.5 py-0.5 rounded bg-[#131826] text-emerald-300 font-mono text-[11px] border border-[#232d42]">
          {part.slice(1, -1)}
        </code>
      );
    }

    // Clean remaining raw markdown tokens like ### or extra asterisks
    const cleanText = part
      .replace(/^#{1,6}\s*/g, "")
      .replace(/\*\*/g, "")
      .replace(/__/g, "");

    return <span key={index}>{cleanText}</span>;
  });
}

// Full Structured Clinical Markdown Parser & Renderer
function renderStructuredResponse(rawText: string, evidence?: EvidenceItem[], onOpenSourceInspector?: (evidence: EvidenceItem[], activeChunkId?: string) => void) {
  const lines = rawText.split("\n");
  const renderedElements: React.ReactNode[] = [];

  lines.forEach((line, idx) => {
    const trimmed = line.trim();
    if (!trimmed) {
      renderedElements.push(<div key={`spacer-${idx}`} className="h-1.5" />);
      return;
    }

    // 1. Clinical Recommendation / Main Header
    if (trimmed.includes("التوصية السريرية") || trimmed.includes("Clinical Recommendation")) {
      renderedElements.push(
        <div key={idx} className="flex items-center gap-2 pt-1 pb-1 text-emerald-400 font-extrabold text-sm border-b border-emerald-500/20 mb-2">
          <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{renderInlineText(trimmed.replace(/^[#*🎯\s]+/, ""), evidence, onOpenSourceInspector)}</span>
        </div>
      );
      return;
    }

    // 2. Supporting Evidence Header
    if (trimmed.includes("الأدلة السريرية") || trimmed.includes("Supporting Evidence")) {
      renderedElements.push(
        <div key={idx} className="flex items-center gap-2 pt-2.5 pb-1 text-cyan-400 font-extrabold text-xs border-b border-cyan-500/20 mb-1.5 mt-2">
          <FileText className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
          <span>{renderInlineText(trimmed.replace(/^[#*🔬\s]+/, ""), evidence, onOpenSourceInspector)}</span>
        </div>
      );
      return;
    }

    // 3. Citations & Traceability Header
    if (trimmed.includes("المراجع والمصادر") || trimmed.includes("Citations & Traceability")) {
      renderedElements.push(
        <div key={idx} className="flex items-center gap-2 pt-2.5 pb-1 text-amber-400 font-extrabold text-xs border-b border-amber-500/20 mb-1.5 mt-2">
          <BookOpen className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span>{renderInlineText(trimmed.replace(/^[#*📚\s]+/, ""), evidence, onOpenSourceInspector)}</span>
        </div>
      );
      return;
    }

    // 4. Clinical Disclaimer / Safety Callout
    if (trimmed.includes("إخلاء المسؤولية") || trimmed.includes("Clinical Disclaimer") || trimmed.includes("Disclaim")) {
      renderedElements.push(
        <div key={idx} className="mt-3 p-3 rounded-xl bg-amber-950/30 border border-amber-500/30 text-amber-300 text-xs flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div className="leading-relaxed">
            {renderInlineText(trimmed.replace(/^[#*⚠️\s]+/, ""), evidence, onOpenSourceInspector)}
          </div>
        </div>
      );
      return;
    }

    // 5. Confidence Score / Consensus
    if (trimmed.includes("درجة الثقة") || trimmed.includes("Confidence")) {
      renderedElements.push(
        <div key={idx} className="flex items-center gap-2 my-2 py-1 px-2.5 rounded-lg bg-[#141b2b] border border-[#232e46] text-xs font-semibold text-emerald-300 w-fit">
          <Shield className="w-3.5 h-3.5 text-emerald-400" />
          <span>{renderInlineText(trimmed.replace(/^[#*🛡️\s]+/, ""), evidence, onOpenSourceInspector)}</span>
        </div>
      );
      return;
    }

    // 6. Numbered List Item (e.g. "1. Stimulus Control:")
    const numMatch = trimmed.match(/^(\d+)\.\s+(.*)/);
    if (numMatch) {
      const num = numMatch[1];
      const rest = numMatch[2];
      renderedElements.push(
        <div key={idx} className="flex items-start gap-2.5 my-1.5 pl-1">
          <span className="w-5 h-5 rounded-full bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 font-mono text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
            {num}
          </span>
          <div className="flex-1 leading-relaxed text-slate-200">
            {renderInlineText(rest, evidence, onOpenSourceInspector)}
          </div>
        </div>
      );
      return;
    }

    // 7. Bullet Point Item (e.g. "•" or "-" or "*")
    if (trimmed.startsWith("•") || trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
      const bulletContent = trimmed.replace(/^[•\-*]\s*/, "");
      return renderedElements.push(
        <div key={idx} className="flex items-start gap-2.5 my-1 pl-2">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0 mt-2"></span>
          <div className="flex-1 leading-relaxed text-slate-200">
            {renderInlineText(bulletContent, evidence, onOpenSourceInspector)}
          </div>
        </div>
      );
    }

    // 8. Regular Text Paragraph
    renderedElements.push(
      <p key={idx} className="leading-relaxed text-slate-200 my-1">
        {renderInlineText(trimmed, evidence, onOpenSourceInspector)}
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
  lang,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [stopSpeechFn, setStopSpeechFn] = useState<(() => void) | null>(null);
  const [likedMap, setLikedMap] = useState<Record<string, "up" | "down">>({});
  
  // Auto-scroll to bottom ref
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const t = {
    copy: lang === "en" ? "Copy" : "نسخ",
    copied: lang === "en" ? "Copied!" : "تم النسخ!",
    listen: lang === "en" ? "Listen" : "استماع",
    stop: lang === "en" ? "Stop" : "إيقاف",
  };

  const handleCopy = (id: string, text: string) => {
    // Strip markdown before copying to clipboard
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

  return (
    <div className="flex-1 flex flex-col overflow-y-auto px-6 py-6 gap-6 max-w-4xl mx-auto w-full scrollbar-thin">
      {/* Empty State / Welcome Screen for New User */}
      {messages.length === 0 && !isLoading && (
        <div className="flex-1 flex flex-col items-center justify-center text-center p-8 my-auto space-y-4">
          <div className="w-16 h-16 rounded-2xl overflow-hidden shadow-xl shadow-emerald-500/20 mb-2 border border-emerald-500/40 bg-[#161923]">
            <img
              src="/somnuslogo.jpg"
              alt="Somnus Logo"
              className="w-full h-full object-cover"
            />
          </div>
          <h2 className="text-xl font-extrabold text-slate-100 tracking-tight">
            {lang === "en" ? "Somnus Clinical Decision Assistant" : "المساعد السريري سومنوس"}
          </h2>
          <p className="text-xs text-slate-400 max-w-md leading-relaxed">
            {lang === "en"
              ? "Ask evidence-grounded questions regarding Insomnia Clinical Practice Guidelines (VA/DoD 2025 & AASM) with exact citation traceability."
              : "اطرح أسئلة سريرية مستندة إلى الأدلة حول المبادئ التوجيهية السريرية للأرق (VA/DoD 2025 و AASM) مع إمكانية التتبع الدقيق للمصادر."}
          </p>
        </div>
      )}

      {messages.map((msg) => {
        const textContent = msg.text || msg.content || "";
        const isAr = isArabicText(textContent);

        if (msg.sender === "user") {
          return (
            <div key={msg.id} className="flex items-start gap-3 w-full">
              {/* Clean Professional User Avatar */}
              <div className="w-8 h-8 rounded-xl bg-[#202534] border border-[#2d3447] flex items-center justify-center text-slate-300 shrink-0 mt-0.5 shadow-sm">
                <User className="w-4 h-4 text-emerald-400" />
              </div>

              {/* User Card Container */}
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-200">
                      {lang === "en" ? "You" : "أنت"}
                    </span>
                    <span className="text-[11px] text-slate-500 font-mono">
                      Just now
                    </span>
                  </div>
                  <button
                    className="text-slate-500 hover:text-slate-300 p-1"
                    title="Edit Query"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div
                  dir={isAr ? "rtl" : "ltr"}
                  className={`bg-[#1e222d] border border-[#2d3447] rounded-2xl rounded-tl-sm p-4 text-sm text-slate-100 leading-relaxed shadow-sm ${
                    isAr ? "text-right font-sans" : "text-left"
                  }`}
                >
                  {textContent}
                </div>
              </div>
            </div>
          );
        }

        // Assistant Response Card
        return (
          <div key={msg.id} className="flex items-start gap-3 w-full">
            {/* Assistant Avatar with somnuslogo.jpg */}
            <div className="w-8 h-8 rounded-xl overflow-hidden shrink-0 mt-0.5 shadow-md shadow-emerald-500/20 border border-emerald-500/40 bg-[#161923]">
              <img
                src="/somnuslogo.jpg"
                alt="Somnus AI"
                className="w-full h-full object-cover"
              />
            </div>

            {/* Response Card Container */}
            <div className="flex-1 bg-[#1e222d] border border-[#2d3447] rounded-2xl rounded-tl-sm p-5 shadow-lg flex flex-col gap-4 text-slate-200">
              {/* Response Header */}
              <div className="flex items-center justify-between pb-2 border-b border-[#2d3447]/60">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-emerald-400">
                    {lang === "en" ? "Somnus Clinical Response" : "إجابة سومنوس السريرية"}
                  </span>
                  <span className="text-[11px] text-slate-500 font-mono">Just now</span>
                </div>

                {/* Carousel Indicator */}
                <div className="flex items-center gap-1.5 text-[10px] text-slate-400 bg-[#161922] px-2 py-0.5 rounded-md border border-[#282e3f]">
                  <ChevronLeft className="w-3 h-3 cursor-pointer hover:text-slate-200" />
                  <span>1 / 3</span>
                  <ChevronRight className="w-3 h-3 cursor-pointer hover:text-slate-200" />
                </div>
              </div>

              {/* Rich Parsed Structured HTML Content (Zero Raw Markdown) */}
              <div
                dir={isAr ? "rtl" : "ltr"}
                className={`text-sm text-slate-200 space-y-2 ${
                  isAr ? "text-right font-sans text-[14.5px] leading-7" : "text-left leading-relaxed"
                }`}
              >
                {renderStructuredResponse(textContent, msg.evidence, onOpenSourceInspector)}
              </div>

              {/* Bottom Action Bar */}
              <div className="pt-2 border-t border-[#2d3447]/60 flex items-center justify-between flex-wrap gap-2 text-xs text-slate-400">
                {/* Left: Thumbs reactions & Listen */}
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
                        ? "text-emerald-400 bg-emerald-500/20"
                        : "hover:text-slate-200 hover:bg-[#282e3f]"
                    }`}
                    title="Helpful"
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
                        ? "text-red-400 bg-red-500/20"
                        : "hover:text-slate-200 hover:bg-[#282e3f]"
                    }`}
                    title="Not Helpful"
                  >
                    <ThumbsDown className="w-3.5 h-3.5" />
                  </button>

                  {/* Speech Listen Button with Arabic Speech Synthesis */}
                  <button
                    onClick={() => handleListen(msg.id, textContent)}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-all text-xs font-semibold ${
                      speakingId === msg.id
                        ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                        : "hover:text-slate-200 hover:bg-[#282e3f]"
                    }`}
                    title="Listen aloud"
                  >
                    {speakingId === msg.id ? (
                      <>
                        <VolumeX className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                        <span>{t.stop}</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>{t.listen}</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Right: Regenerate, Copy, View Evidence Bookmark */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={onRegenerate}
                    className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg hover:text-slate-200 hover:bg-[#282e3f] transition-all text-xs"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{lang === "en" ? "Generate Response" : "إعادة التوليد"}</span>
                  </button>

                  <button
                    onClick={() => handleCopy(msg.id, textContent)}
                    className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg hover:text-slate-200 hover:bg-[#282e3f] transition-all text-xs"
                  >
                    {copiedId === msg.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-emerald-400">{t.copied}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>{t.copy}</span>
                      </>
                    )}
                  </button>

                  {/* Bookmark / Evidence Inspector Pill */}
                  {msg.evidence && msg.evidence.length > 0 && (
                    <button
                      onClick={() => onOpenSourceInspector(msg.evidence!)}
                      className="p-1.5 rounded-lg hover:text-emerald-400 hover:bg-[#282e3f] transition-colors"
                      title="View Evidence in Source Inspector"
                    >
                      <Bookmark className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })}

      {/* Loading Skeleton */}
      {isLoading && (
        <div className="flex items-start gap-3 w-full animate-pulse">
          <div className="w-8 h-8 rounded-xl bg-emerald-500/20 shrink-0"></div>
          <div className="flex-1 bg-[#1e222d] border border-[#2d3447] rounded-2xl p-5 space-y-3">
            <div className="h-4 bg-[#282e3f] rounded w-1/3"></div>
            <div className="h-3 bg-[#282e3f]/80 rounded w-full"></div>
            <div className="h-3 bg-[#282e3f]/80 rounded w-5/6"></div>
          </div>
        </div>
      )}

      {/* Auto scroll anchor */}
      <div ref={messagesEndRef} />
    </div>
  );
};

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
  Shield,
  AlertTriangle,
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

// A crisis message, a refusal and an "insufficient evidence" answer are not clinical
// answers, so they must not wear the clinical-answer header or list sources.
const NON_ANSWER = ["CRISIS_SUPPORT", "OUT_OF_SCOPE", "EMERGENCY_REFUSAL", "INSUFFICIENT"];

function isNonAnswer(confidence?: string): boolean {
  return NON_ANSWER.includes(String(confidence || "").toUpperCase());
}

function headLabel(confidence: string | undefined, lang: "en" | "ar"): string {
  const c = String(confidence || "").toUpperCase();
  if (c === "CRISIS_SUPPORT") return lang === "en" ? "Crisis support" : "دعم الأزمة";
  if (c === "INSUFFICIENT") return lang === "en" ? "No answer" : "لا توجد إجابة";
  if (c === "OUT_OF_SCOPE" || c === "EMERGENCY_REFUSAL") return lang === "en" ? "Not answered" : "لم يتم الرد";
  return lang === "en" ? "Clinical answer" : "الإجابة السريرية";
}

function isArabicText(text: string): boolean {
  return /[\u0600-\u06FF]/.test(text || "");
}

function findEvidenceIndex(label: string, evidence?: EvidenceItem[]): number {
  if (!evidence || evidence.length === 0) return -1;

  const pageMatch = label.match(/(?:Page|p\.)\s*(\d+)/i) || label.match(/\|\s*(\d+)\s*$/);
  if (pageMatch) {
    const byPage = evidence.findIndex((e) => String(e.page) === pageMatch[1]);
    if (byPage >= 0) return byPage;
  }

  const head = label.split(/[|·(]/)[0].trim().toLowerCase();
  const direct = evidence.findIndex((e) => head.length > 4 && e.source.toLowerCase().includes(head));
  if (direct >= 0) return direct;

  // token overlap: the answer often shortens the guideline title
  const tokens = head.split(/[^a-z0-9]+/).filter((w) => w.length > 3);
  let best = -1;
  let bestScore = 0;
  evidence.forEach((e, i) => {
    const src = e.source.toLowerCase();
    const score = tokens.filter((w) => src.includes(w)).length;
    if (score > bestScore) {
      bestScore = score;
      best = i;
    }
  });
  return bestScore >= 3 ? best : -1;
}

// Inline markdown: **bold**, *italic*, `code`, [citation]. Everything else is literal
// text. The old renderer only understood **bold** and left the rest of the markdown
// visible, which is where the literal asterisks in the screenshots came from.
const INLINE_RE = /(\*\*[^*]+\*\*|__[^_]+__|\*[^*\n]+\*|`[^`]+`|\[[^\]]+\])/g;

function cleanInlineText(text: string): string {
  return text.replace(/\*\*/g, "").replace(/__/g, "");
}

function renderInline(
  text: string,
  evidence?: EvidenceItem[],
  onOpen?: (evidence: EvidenceItem[], chunkId?: string) => void
): React.ReactNode[] {
  const parts = text.split(INLINE_RE);
  return parts.map((part, i) => {
    if (!part) return null;

    if (part.startsWith("[") && part.endsWith("]") && part.length > 2) {
      const label = part.slice(1, -1).trim();
      const idx = findEvidenceIndex(label, evidence);
      return (
        <button
          key={i}
          className="ds-act"
          style={{ padding: "0 2px", verticalAlign: "baseline" }}
          title={idx >= 0 ? `Open source ${idx + 1}` : label}
          onClick={() => evidence && onOpen && onOpen(evidence, idx >= 0 ? evidence[idx].chunk_id : undefined)}
        >
          {idx >= 0 ? <span className="ds-fn">{idx + 1}</span> : cleanInlineText(label)}
        </button>
      );
    }

    if ((part.startsWith("**") && part.endsWith("**") && part.length > 4) ||
        (part.startsWith("__") && part.endsWith("__") && part.length > 4)) {
      return <strong key={i}>{cleanInlineText(part.slice(2, -2))}</strong>;
    }

    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return <em key={i}>{cleanInlineText(part.slice(1, -1))}</em>;
    }

    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code
          key={i}
          style={{
            fontFamily: "var(--font-meta)",
            fontSize: "0.86em",
            border: "1px solid var(--line)",
            borderRadius: "var(--r-sm)",
            padding: "0 4px",
          }}
        >
          {part.slice(1, -1)}
        </code>
      );
    }

    return <span key={i}>{cleanInlineText(part)}</span>;
  });
}

function renderAnswer(
  raw: string,
  evidence?: EvidenceItem[],
  onOpen?: (evidence: EvidenceItem[], chunkId?: string) => void
) {
  const out: React.ReactNode[] = [];

  raw.split("\n").forEach((line, idx) => {
    const trimmed = line.trim();
    if (!trimmed || /^\*+$/.test(trimmed)) return;

    // "**Label:** value" or a whole-line "**Label**"
    const labelMatch = trimmed.match(/^\*\*([^*]+?)\*\*:?\s*(.*)$/);
    if (labelMatch && labelMatch[1].length < 80) {
      const label = labelMatch[1].replace(/:$/, "").trim();
      const value = labelMatch[2].trim();
      out.push(
        <div key={idx} style={{ minWidth: 0 }}>
          <span className="ds-label">{label}</span>
          {value && <p style={{ margin: "0 0 4px" }}>{renderInline(value, evidence, onOpen)}</p>}
        </div>
      );
      return;
    }

    // bullet / numbered
    const bullet = trimmed.match(/^[•\-*]\s+(.*)$/);
    const numbered = trimmed.match(/^(\d+)\.\s+(.*)$/);
    const body = bullet ? bullet[1] : numbered ? numbered[2] : trimmed;

    // citation row: "<source> | Page 23"
    const cite = body.match(/^(.*?)\s*\|\s*(?:Page|p\.)\s*(\d+)\s*$/i);
    if (cite) {
      const sourceIdx = findEvidenceIndex(body, evidence);
      out.push(
        <div key={idx} className="ds-cite-line">
          <span className="ds-fn">{sourceIdx >= 0 ? sourceIdx + 1 : "·"}</span>
          <span className="ds-cite-text">{cleanInlineText(cite[1])}</span>
          <span className="ds-cite-page">p.&nbsp;{cite[2].padStart(2, "0")}</span>
        </div>
      );
      return;
    }

    if (numbered) {
      out.push(
        <div key={idx} className="ds-bullet">
          <span className="ds-num">{numbered[1]}</span>
          <span style={{ minWidth: 0 }}>{renderInline(numbered[2], evidence, onOpen)}</span>
        </div>
      );
      return;
    }

    if (bullet) {
      out.push(
        <div key={idx} className="ds-bullet">
          <span className="ds-bullet-mark">–</span>
          <span style={{ minWidth: 0 }}>{renderInline(bullet[1], evidence, onOpen)}</span>
        </div>
      );
      return;
    }

    out.push(
      <p key={idx} style={{ margin: "0 0 10px" }}>
        {renderInline(trimmed, evidence, onOpen)}
      </p>
    );
  });

  return out;
}

export const ChatArea: React.FC<ChatAreaProps> = ({
  messages,
  isLoading,
  onOpenSourceInspector,
  onRegenerate,
  onSendMessage,
  lang,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [stopSpeechFn, setStopSpeechFn] = useState<(() => void) | null>(null);
  const [likedMap, setLikedMap] = useState<Record<string, "up" | "down">>({});
  const [thinkingStep, setThinkingStep] = useState<number>(0);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isLoading]);

  useEffect(() => {
    if (!isLoading) {
      setThinkingStep(0);
      return;
    }
    const interval = setInterval(() => setThinkingStep((p) => (p + 1) % 4), 750);
    return () => clearInterval(interval);
  }, [isLoading]);

  const thinkingSteps =
    lang === "en"
      ? [
          "Analysing the clinical question",
          "Retrieving AASM, VA/DoD and NICE passages",
          "Weighing evidence strength",
          "Drafting the recommendation",
        ]
      : [
          "تحليل السؤال السريري",
          "استرجاع مقاطع AASM و VA/DoD و NICE",
          "تقييم قوة الأدلة",
          "صياغة التوصية",
        ];

  const suggestedQuestions =
    lang === "en"
      ? ["How does insomnia affect the body?", "Sleep hygiene that actually works", "When are hypnotics indicated?"]
      : ["كيف يؤثر الأرق على الجسم؟", "نصائح النظافة النومية", "متى تُستخدم الأدوية المنومة؟"];

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text.replace(/[*_#`]/g, "").trim());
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
    if (stopSpeechFn) stopSpeechFn();
    setSpeakingId(id);
    const cancel = speakText(text, isArabicText(text) ? "ar-SA" : "en-US", () => {
      setSpeakingId(null);
      setStopSpeechFn(null);
    });
    setStopSpeechFn(() => cancel);
  };

  return (
    <div className="ds-chat">
      <div className="ds-chat-inner">
        {messages.length === 0 && (
        <div className="ds-intro">
          <h2 className="ds-intro-title">
            {lang === "en" ? (
              <>
                Ask about insomnia. <span style={{ color: "var(--accent)" }}>Get the guideline behind the answer.</span>
              </>
            ) : (
              <>
                اسأل عن الأرق. <span style={{ color: "var(--accent)" }}>واحصل على الدليل خلف الإجابة.</span>
              </>
            )}
          </h2>
          <div className="ds-intro-sub">
            <Shield size={12} />
            <span>
              {lang === "en"
                ? "AASM · VA/DoD · NICE, retrieved per question"
                : "AASM · VA/DoD · NICE، تُسترجع مع كل سؤال"}
            </span>
          </div>
        </div>
        )}

        {messages.map((msg) => {
          const text = msg.text || msg.content || "";
          const isAr = isArabicText(text);

          // Guideline service unreachable. A plain notice with a retry: no answer text
          // and no sources, because nothing came back from the backend.
          if (msg.sender === "system" && msg.status === "unreachable") {
            return (
              <div key={msg.id} className="ds-msg">
                <div className="ds-avatar-ai">
                  <AlertTriangle size={13} />
                </div>
                <div className="ds-msg-body">
                  <div className="ds-answer" style={{ borderStyle: "dashed" }}>
                    <div className="ds-answer-head">
                      <span>{lang === "en" ? "No answer" : "لا توجد إجابة"}</span>
                      <span className="ds-badge">{lang === "en" ? "offline" : "غير متصل"}</span>
                    </div>
                    <div dir={isAr ? "rtl" : "ltr"} className="ds-answer-body" style={{ color: "var(--ink-2)" }}>
                      {lang === "en"
                        ? "Couldn't reach the guideline service, so there is no answer and no sources for this question."
                        : "تعذر الوصول إلى خدمة الدلائل، فلا توجد إجابة ولا مصادر لهذا السؤال."}
                    </div>
                    <div className="ds-actions">
                      <button className="ds-act" onClick={() => onSendMessage && onSendMessage(msg.text)}>
                        <RotateCcw size={12} />
                        <span>{lang === "en" ? "Try again" : "حاول تاني"}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          }

          if (msg.sender === "user") {
            return (
              <div key={msg.id} className="ds-msg is-user">
                <div dir={isAr ? "rtl" : "ltr"} className="ds-bubble-user">
                  {text}
                </div>
              </div>
            );
          }

          return (
            <div key={msg.id} className="ds-msg">
              <div className="ds-avatar-ai">
                <Sparkles size={13} />
              </div>

              <div className="ds-answer">
                <div className="ds-answer-head">
                  <span>{headLabel(msg.confidence, lang)}</span>
                  <span className="ds-badge">
                    {msg.confidence ? String(msg.confidence).toLowerCase() : "high"}
                  </span>
                </div>

                <div dir={isAr ? "rtl" : "ltr"} className="ds-answer-body">
                  {renderAnswer(text, msg.evidence, onOpenSourceInspector)}
                </div>

                {msg.evidence && msg.evidence.length > 0 && !isNonAnswer(msg.confidence) && (
                  <div className="ds-sources">
                    <div className="ds-sources-head">
                      <span className="ds-label" style={{ margin: 0 }}>
                        {lang === "en" ? "Sources" : "المصادر"}
                      </span>
                      <span className="ds-source-page">
                        {msg.evidence.length} {lang === "en" ? "passages" : "مقطع"}
                      </span>
                    </div>

                    {msg.evidence.map((ev, i) => (
                      <button
                        key={i}
                        className={`ds-source-row ${i === 0 ? "is-active" : ""}`}
                        onClick={() => onOpenSourceInspector(msg.evidence!, ev.chunk_id)}
                        title={ev.text}
                      >
                        <span className="ds-source-idx">{String(i + 1).padStart(2, "0")}</span>
                        <span className="ds-source-name">{ev.source}</span>
                        <span className="ds-source-page">p.&nbsp;{String(ev.page).padStart(2, "0")}</span>
                      </button>
                    ))}
                  </div>
                )}

                <div className="ds-actions">
                  <div style={{ display: "flex", alignItems: "center", gap: 2 }}>
                    <button
                      className={`ds-act ${likedMap[msg.id] === "up" ? "is-on" : ""}`}
                      onClick={() => setLikedMap((p) => ({ ...p, [msg.id]: p[msg.id] === "up" ? ("" as any) : "up" }))}
                    >
                      <ThumbsUp size={12} />
                    </button>
                    <button
                      className={`ds-act ${likedMap[msg.id] === "down" ? "is-on" : ""}`}
                      onClick={() => setLikedMap((p) => ({ ...p, [msg.id]: p[msg.id] === "down" ? ("" as any) : "down" }))}
                    >
                      <ThumbsDown size={12} />
                    </button>
                    <button className={`ds-act ${speakingId === msg.id ? "is-on" : ""}`} onClick={() => handleListen(msg.id, text)}>
                      {speakingId === msg.id ? <VolumeX size={12} /> : <Volume2 size={12} />}
                      <span>{speakingId === msg.id ? (lang === "en" ? "Stop" : "إيقاف") : lang === "en" ? "Listen" : "استماع"}</span>
                    </button>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: 2 }}>
                    <button className="ds-act" onClick={onRegenerate}>
                      <RotateCcw size={12} />
                      <span>{lang === "en" ? "Regenerate" : "إعادة"}</span>
                    </button>
                    <button className="ds-act" onClick={() => handleCopy(msg.id, text)}>
                      {copiedId === msg.id ? <Check size={12} /> : <Copy size={12} />}
                      <span>{copiedId === msg.id ? (lang === "en" ? "Copied" : "تم") : lang === "en" ? "Copy" : "نسخ"}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {isLoading && (
          <div className="ds-msg">
            <div className="ds-avatar-ai">
              <Sparkles size={13} />
            </div>
            <div className="ds-thinking" style={{ flex: 1 }}>
              <span className="ds-thinking-label">
                {lang === "en" ? "Retrieving" : "جاري الاسترجاع"}
              </span>
              <span className="ds-thinking-step">{thinkingSteps[thinkingStep]}</span>
              <div className="ds-bar is-a" />
              <div className="ds-bar is-b" />
              <div className="ds-bar is-c" />
            </div>
          </div>
        )}

        {!isLoading && onSendMessage && messages.length === 0 && (
          <div className="ds-chips">
            {suggestedQuestions.map((q, i) => (
              <button key={i} className="ds-chip" onClick={() => onSendMessage(q)}>
                {q}
              </button>
            ))}
          </div>
        )}

        <div ref={endRef} />
      </div>
    </div>
  );
};

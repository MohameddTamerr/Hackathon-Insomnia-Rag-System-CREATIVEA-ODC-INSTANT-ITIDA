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

  const statusLabel =
    voiceState === "listening"
      ? activeLang === "en"
        ? "Listening, speak or tap a question"
        : "جاري الاستماع، تحدث أو اختر سؤالاً"
      : voiceState === "thinking"
      ? activeLang === "en"
        ? "Retrieving evidence"
        : "جاري استرجاع الأدلة"
      : voiceState === "speaking"
      ? activeLang === "en"
        ? "Speaking, tap the dial to interrupt"
        : "يتحدث، انقر للمقاطعة"
      : activeLang === "en"
      ? "Idle, microphone muted"
      : "صامت";

  return (
    <div
      className="lv-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="lv-panel" onClick={(e) => e.stopPropagation()}>
        <div className="lv-top">
          <div className="lv-top-left">
            <div className="lv-mark">
              <Radio size={15} />
            </div>
            <div>
              <h3 className="lv-title">
                Somnus Live
                <span className={`lv-dot ${voiceState === "listening" ? "is-live" : voiceState === "speaking" ? "is-speak" : ""}`} />
              </h3>
              <p className="lv-sub">
                {activeLang === "en" ? "Real-time voice conversation" : "محادثة صوتية فورية"}
              </p>
            </div>
          </div>

          <div className="lv-top-right">
            <button
              className="lv-ghost"
              onClick={() => setActiveLang(activeLang === "en" ? "ar" : "en")}
            >
              {activeLang === "en" ? "العربية" : "English"}
            </button>
            <button className="lv-icon" onClick={onClose} title="Close">
              <X size={14} />
            </button>
          </div>
        </div>

        <div className="lv-center">
          <div
            className={`lv-dial ${voiceState}`}
            onClick={voiceState === "speaking" ? handleInterrupt : undefined}
            title={voiceState === "speaking" ? "Interrupt" : undefined}
          >
            <span className="lv-ring" />
            <span className="lv-ring is-inner" />
            <span className="lv-core">
              {voiceState === "speaking" ? (
                <span className="lv-wave">
                  <i style={{ height: 12 }} />
                  <i style={{ height: 22 }} />
                  <i style={{ height: 30 }} />
                  <i style={{ height: 22 }} />
                  <i style={{ height: 12 }} />
                </span>
              ) : voiceState === "thinking" ? (
                <Sparkles size={22} />
              ) : voiceState === "listening" ? (
                <Mic size={22} />
              ) : (
                <MicOff size={20} />
              )}
            </span>
          </div>

          <div className="lv-status">
            <span className={`lv-dot ${voiceState === "listening" ? "is-live" : ""}`} />
            <span>{statusLabel}</span>
          </div>
        </div>

        <div className="lv-transcript">
          {transcript || assistantReply ? (
            <p>
              {assistantReply
                ? assistantReply.replace(/[*_#`]/g, "").slice(0, 190) + "..."
                : `"${transcript}"`}
            </p>
          ) : (
            <p className="is-placeholder">
              {activeLang === "en"
                ? "Speak into your mic, or pick a question below to hear the answer."
                : "تحدث في الميكروفون، أو اختر سؤالاً لسماع الإجابة."}
            </p>
          )}
        </div>

        <div className="lv-chips">
          {quickPrompts.slice(0, 3).map((prompt, idx) => (
            <button key={idx} className="lv-chip" onClick={() => handleProcessVoiceQuery(prompt)}>
              {prompt}
            </button>
          ))}
        </div>

        <form onSubmit={handleManualSubmit} className="lv-input-row">
          <input
            type="text"
            value={manualInput}
            onChange={(e) => setManualInput(e.target.value)}
            placeholder={
              activeLang === "en" ? "Type a question to hear the answer" : "اكتب سؤالاً لسماع الإجابة"
            }
            className="lv-input"
          />
          <button type="submit" disabled={!manualInput.trim()} className="lv-send" title="Send">
            <Send size={13} />
          </button>
        </form>

        <div className="lv-controls">
          <button className={`lv-icon ${isMuted ? "is-warn" : ""}`} onClick={handleToggleMute} title={isMuted ? "Unmute" : "Mute"}>
            {isMuted ? <MicOff size={16} /> : <Mic size={16} />}
          </button>
          <button className="lv-end" onClick={onClose}>
            <PhoneOff size={13} />
            <span>{activeLang === "en" ? "End voice chat" : "إنهاء المحادثة"}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

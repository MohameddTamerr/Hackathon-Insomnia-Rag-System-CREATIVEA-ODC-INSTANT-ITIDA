"use client";

import React, { useState, useEffect, useRef } from "react";
import { Mic, MicOff, Send, Paperclip, Radio, AlertCircle } from "lucide-react";
import { createSpeechRecognizer, SpeechRecognitionWrapper } from "../lib/speech";

interface ChatInputProps {
  lang: "en" | "ar";
  onSendMessage: (query: string) => void;
  isLoading: boolean;
  onOpenLiveVoice?: () => void;
  theme?: "dark" | "light";
}

export const ChatInput: React.FC<ChatInputProps> = ({ lang, onSendMessage, isLoading, onOpenLiveVoice }) => {
  const [inputText, setInputText] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [speechError, setSpeechError] = useState<string | null>(null);
  const recognizerRef = useRef<SpeechRecognitionWrapper | null>(null);
  const isInputAr = /[\u0600-\u06FF]/.test(inputText) || lang === "ar";

  useEffect(() => {
    recognizerRef.current = createSpeechRecognizer(
      (transcript) => setInputText(transcript),
      (finalTranscript) => {
        setIsListening(false);
        if (finalTranscript.trim()) {
          setInputText("");
          onSendMessage(finalTranscript.trim());
        }
      },
      () => {
        setIsListening(true);
        setSpeechError(null);
      },
      () => setIsListening(false),
      (error) => {
        setIsListening(false);
        setSpeechError(error);
        setTimeout(() => setSpeechError(null), 3500);
      },
      isInputAr ? "ar-EG" : "en-US"
    );
    return () => {
      if (recognizerRef.current) recognizerRef.current.stop();
    };
  }, [isInputAr, onSendMessage]);

  const handleToggleMic = () => {
    if (!recognizerRef.current) return;
    if (isListening) {
      recognizerRef.current.stop();
      setIsListening(false);
      if (inputText.trim()) {
        const q = inputText.trim();
        setInputText("");
        onSendMessage(q);
      }
    } else {
      recognizerRef.current.start();
    }
  };

  const handleSend = () => {
    if (!inputText.trim() || isLoading) return;
    if (isListening && recognizerRef.current) {
      recognizerRef.current.stop();
      setIsListening(false);
    }
    const q = inputText.trim();
    setInputText("");
    onSendMessage(q);
  };

  return (
    <div className="ds-composer-wrap">
      {speechError && (
        <div
          style={{
            maxWidth: 700,
            margin: "0 auto 8px",
            display: "flex",
            alignItems: "center",
            gap: 6,
            fontFamily: "var(--font-meta)",
            fontSize: 10.5,
            color: "var(--mark)",
          }}
        >
          <AlertCircle size={12} />
          <span>{speechError}</span>
        </div>
      )}

      <div className="ds-composer">
        <input
          className="ds-input"
          type="text"
          dir={isInputAr ? "rtl" : "ltr"}
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSend();
            }
          }}
          placeholder={
            isListening
              ? lang === "en"
                ? "Listening, sends when you pause"
                : "جاري الاستماع، يُرسل عند التوقف"
              : lang === "en"
              ? "Ask a clinical question"
              : "اكتب سؤالك السريري"
          }
          disabled={isLoading}
        />

        <div className="ds-composer-actions">
          {onOpenLiveVoice && (
            <button className="ds-cbtn" onClick={onOpenLiveVoice} title="Live voice">
              <Radio size={14} />
            </button>
          )}
          <button className="ds-cbtn" title="Attach a file">
            <Paperclip size={14} />
          </button>
          <button className="ds-cbtn" onClick={handleToggleMic} title={isListening ? "Listening" : "Voice input"}>
            {isListening ? <MicOff size={14} style={{ color: "var(--mark)" }} /> : <Mic size={14} />}
          </button>
          <button className="ds-send" onClick={handleSend} disabled={!inputText.trim() || isLoading} title="Send">
            <Send size={13} />
          </button>
        </div>
      </div>

      <p className="ds-disclaimer">
        {lang === "en"
          ? "Decision support only. Not a substitute for clinical judgement."
          : "أداة دعم قرار فقط، وليست بديلاً عن الحكم السريري."}
      </p>
    </div>
  );
};

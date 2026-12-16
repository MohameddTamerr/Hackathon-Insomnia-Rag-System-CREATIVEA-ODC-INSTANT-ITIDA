"use client";

import React, { useState, useEffect, useRef } from "react";
import { Mic, MicOff, Send, Paperclip, AlertCircle, Radio, Sparkles } from "lucide-react";
import { createSpeechRecognizer, SpeechRecognitionWrapper } from "../lib/speech";
import { en } from "../locales/en";
import { ar } from "../locales/ar";

interface ChatInputProps {
  lang: "en" | "ar";
  onSendMessage: (query: string) => void;
  isLoading: boolean;
  onOpenLiveVoice?: () => void;
  theme?: "dark" | "light";
}

export const ChatInput: React.FC<ChatInputProps> = ({
  lang,
  onSendMessage,
  isLoading,
  onOpenLiveVoice,
  theme = "dark",
}) => {
  const isLight = theme === "light";
  const t = lang === "en" ? en : ar;
  const [inputText, setInputText] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [speechError, setSpeechError] = useState<string | null>(null);

  const recognizerRef = useRef<SpeechRecognitionWrapper | null>(null);
  const isInputAr = /[\u0600-\u06FF]/.test(inputText) || lang === "ar";

  useEffect(() => {
    const speechLocale = isInputAr ? "ar-EG" : "en-US";

    recognizerRef.current = createSpeechRecognizer(
      (transcript) => {
        setInputText(transcript);
      },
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
      () => {
        setIsListening(false);
      },
      (error) => {
        setIsListening(false);
        setSpeechError(error);
        setTimeout(() => setSpeechError(null), 3500);
      },
      speechLocale
    );

    return () => {
      if (recognizerRef.current) {
        recognizerRef.current.stop();
      }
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
    const query = inputText.trim();
    setInputText("");
    onSendMessage(query);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto px-3 sm:px-6 pb-3 sm:pb-6 select-none">
      {/* Speech Error Banner */}
      {speechError && (
        <div className="mb-2 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center gap-2">
          <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
          <span>{speechError}</span>
        </div>
      )}

      {/* Modern Rounded Pill Input Container matching Image 1 */}
      <div
        className={`relative flex items-center rounded-2xl px-4 py-2.5 shadow-sm border transition-all ${
          isLight
            ? "bg-white border-[#e2e8f0] shadow-slate-100 focus-within:border-violet-500 focus-within:ring-2 focus-within:ring-violet-100"
            : "bg-[#181a33]/90 border-[#2a2d52] shadow-black/40 focus-within:border-violet-500/80 focus-within:ring-2 focus-within:ring-violet-500/20"
        }`}
      >
        {/* Text Input */}
        <input
          type="text"
          dir={isInputAr ? "rtl" : "ltr"}
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={
            isListening
              ? lang === "en"
                ? "🎙️ Listening... (Auto-send when you pause)"
                : "🎙️ جاري الاستماع... (إرسال تلقائي)"
              : lang === "en"
              ? "Type your question here..."
              : "اكتب سؤالك هنا..."
          }
          disabled={isLoading}
          className={`flex-1 min-w-0 bg-transparent py-1.5 text-sm placeholder-slate-400 focus:outline-none ${
            isLight ? "text-slate-900" : "text-slate-100"
          } ${isInputAr ? "text-right font-sans" : "text-left"}`}
        />

        {/* Right Icon Actions */}
        <div className="flex items-center gap-1.5 ml-2 shrink-0">
          {/* Live Voice Chat Mode Launcher */}
          {onOpenLiveVoice && (
            <button
              onClick={onOpenLiveVoice}
              type="button"
              className="p-2 rounded-xl text-violet-600 bg-violet-100/70 hover:bg-violet-200/80 transition-all flex items-center gap-1"
              title="Open ChatGPT-style Live Voice Chat"
            >
              <Radio className="w-4 h-4 animate-pulse text-violet-600" />
            </button>
          )}

          {/* Attachment Paperclip */}
          <button
            type="button"
            className={`p-2 rounded-xl transition-colors ${
              isLight
                ? "text-slate-500 hover:text-violet-600 hover:bg-slate-100"
                : "text-slate-400 hover:text-violet-400 hover:bg-[#25284d]"
            }`}
            title="Attach File"
          >
            <Paperclip className="w-4 h-4" />
          </button>

          {/* Microphone */}
          <button
            onClick={handleToggleMic}
            type="button"
            title={isListening ? "Listening... Auto-send on finish" : "Voice Input"}
            className={`p-2 rounded-xl transition-all ${
              isListening
                ? "bg-red-500 text-white mic-recording shadow-lg shadow-red-500/50"
                : isLight
                ? "text-slate-500 hover:text-violet-600 hover:bg-slate-100"
                : "text-slate-400 hover:text-violet-400 hover:bg-[#25284d]"
            }`}
          >
            {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>

          {/* Purple Circular Send Button matching Image 1 */}
          <button
            onClick={handleSend}
            disabled={!inputText.trim() || isLoading}
            type="button"
            title="Send question"
            className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${
              inputText.trim() && !isLoading
                ? "bg-violet-600 hover:bg-violet-500 text-white shadow-md shadow-violet-600/30 hover:scale-105 active:scale-95"
                : isLight
                ? "bg-slate-100 text-slate-300 cursor-not-allowed"
                : "bg-[#25284d] text-slate-500 cursor-not-allowed"
            }`}
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Centered Safety Disclaimer matching screenshot */}
      <p className={`text-[11px] text-center mt-3 font-normal ${isLight ? "text-slate-400" : "text-slate-500"}`}>
        {lang === "en"
          ? "Somnus is not a substitute for professional medical advice."
          : "سومنوس ليس بديلاً عن الاستشارة الطبية المتخصصة."}
      </p>
    </div>
  );
};

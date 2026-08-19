"use client";

import React, { useState, useEffect, useRef } from "react";
import { Mic, MicOff, Send, Sparkles, AlertCircle, Globe } from "lucide-react";
import { createSpeechRecognizer, SpeechRecognitionWrapper } from "../lib/speech";
import { en } from "../locales/en";
import { ar } from "../locales/ar";

interface ChatInputProps {
  lang: "en" | "ar";
  onSendMessage: (query: string) => void;
  isLoading: boolean;
}

export const ChatInput: React.FC<ChatInputProps> = ({
  lang,
  onSendMessage,
  isLoading,
}) => {
  const t = lang === "en" ? en : ar;
  const [inputText, setInputText] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [speechError, setSpeechError] = useState<string | null>(null);
  
  // Voice recognition language: Defaults to "ar" (Arabic ar-EG) for natural Arabic transcription
  const [voiceLang, setVoiceLang] = useState<"ar" | "en">("ar");
  const recognizerRef = useRef<SpeechRecognitionWrapper | null>(null);

  const isInputAr = /[\u0600-\u06FF]/.test(inputText) || lang === "ar";

  useEffect(() => {
    const speechLocale = voiceLang === "ar" ? "ar-EG" : "en-US";

    recognizerRef.current = createSpeechRecognizer(
      // Interim callback (updates input field live as user speaks)
      (transcript) => {
        setInputText(transcript);
      },
      // Final result callback (auto-sends immediately when user stops speaking!)
      (finalTranscript) => {
        setIsListening(false);
        if (finalTranscript.trim()) {
          setInputText("");
          onSendMessage(finalTranscript.trim());
        }
      },
      // On start
      () => {
        setIsListening(true);
        setSpeechError(null);
      },
      // On end
      () => {
        setIsListening(false);
      },
      // On error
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
  }, [voiceLang, onSendMessage]);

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
    <div className="w-full max-w-4xl mx-auto px-6 pb-6 select-none">
      {/* Speech Error Banner */}
      {speechError && (
        <div className="mb-2 px-3 py-1.5 rounded-lg bg-amber-950/60 border border-amber-500/40 text-amber-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-3.5 h-3.5" />
          <span>{speechError}</span>
        </div>
      )}

      {/* Floating Rounded Input Bar */}
      <div className="relative flex items-center bg-[#202534] border border-[#2d3447] rounded-2xl p-2 shadow-2xl focus-within:border-emerald-500/70 focus-within:ring-1 focus-within:ring-emerald-500/40 transition-all">
        {/* Command / Prompt Sparkles Icon on Left */}
        <button
          type="button"
          className="p-2 text-slate-400 hover:text-emerald-400 transition-colors"
          title="Clinical Protocols & Prompts"
        >
          <Sparkles className="w-4 h-4" />
        </button>

        {/* Text Input with Dynamic RTL */}
        <input
          type="text"
          dir={isInputAr ? "rtl" : "ltr"}
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={
            isListening
              ? (voiceLang === "ar" ? "🎙️ جاري الاستماع باللغة العربية... (إرسال تلقائي)" : "🎙️ Listening in English... (Auto-send on finish)")
              : lang === "en"
              ? "Ask clinical guidelines, or type '/' for commands..."
              : "اطرح سؤالاً سريرياً، أو اكتب '/' للأوامر..."
          }
          disabled={isLoading}
          className={`flex-1 bg-transparent px-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none ${
            isInputAr ? "text-right font-sans" : "text-left"
          }`}
        />

        {/* Voice Language Selector Pill (AR / EN) */}
        <button
          type="button"
          onClick={() => setVoiceLang(voiceLang === "ar" ? "en" : "ar")}
          title={voiceLang === "ar" ? "صوت باللغة العربية (انقر للتبديل إلى English)" : "Voice in English (Click to switch to Arabic)"}
          className="mr-1.5 px-2 py-1 rounded-lg text-[10px] font-bold bg-[#151923] text-emerald-400 border border-emerald-500/30 hover:bg-[#1e2330] transition-all flex items-center gap-1"
        >
          <span>{voiceLang === "ar" ? "🎙️ عربي" : "🎙️ EN"}</span>
        </button>

        {/* Send Arrow Button */}
        <button
          onClick={handleSend}
          disabled={!inputText.trim() || isLoading}
          type="button"
          title="Send query"
          className={`p-2 rounded-xl transition-all mr-1 ${
            inputText.trim() && !isLoading
              ? "text-emerald-400 hover:bg-[#2a3042]"
              : "text-slate-600 cursor-not-allowed"
          }`}
        >
          <Send className="w-4 h-4" />
        </button>

        {/* Microphone Button with Auto-Send Pulse */}
        <button
          onClick={handleToggleMic}
          type="button"
          title={isListening ? "Listening... Auto-send on finish" : "Voice Input (Speech-to-Text)"}
          className={`p-2.5 rounded-xl transition-all ${
            isListening
              ? "bg-red-500 text-white mic-recording shadow-lg shadow-red-500/50"
              : "bg-[#2a3042] text-slate-400 hover:text-emerald-400 hover:bg-[#32394e]"
          }`}
        >
          {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
        </button>
      </div>

      {/* Safety Notice */}
      <p className="text-[10px] text-center text-slate-500 mt-2">
        {t.disclaimer}
      </p>
    </div>
  );
};

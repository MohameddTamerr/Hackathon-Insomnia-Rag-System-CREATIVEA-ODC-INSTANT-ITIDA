// Speech-to-Text & Text-to-Speech helper utilities with Natural Human Voice Engine

export interface SpeechRecognitionWrapper {
  start: () => void;
  stop: () => void;
  isSupported: boolean;
}

export function createSpeechRecognizer(
  onInterimResult: (transcript: string) => void,
  onFinalResult: (transcript: string) => void,
  onStart: () => void,
  onEnd: () => void,
  onError: (error: string) => void,
  lang: string = "en-US"
): SpeechRecognitionWrapper {
  if (typeof window === "undefined") {
    return { start: () => {}, stop: () => {}, isSupported: false };
  }

  // @ts-ignore
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    return {
      start: () => onError(lang.startsWith("ar") ? "التعرف الصوتي غير مدعوم في هذا المتصفح." : "Speech recognition is not supported in this browser."),
      stop: () => {},
      isSupported: false
    };
  }

  const recognition = new SpeechRecognition();
  recognition.continuous = false;
  recognition.interimResults = true;
  recognition.lang = lang === "ar" || lang === "ar-SA" || lang === "ar-EG" ? "ar-SA" : "en-US";

  let latestFinal = "";

  recognition.onstart = () => {
    latestFinal = "";
    onStart();
  };

  recognition.onresult = (event: any) => {
    let interim = "";
    for (let i = event.resultIndex; i < event.results.length; ++i) {
      if (event.results[i].isFinal) {
        latestFinal += event.results[i][0].transcript;
      } else {
        interim += event.results[i][0].transcript;
      }
    }
    const combined = (latestFinal + " " + interim).trim();
    if (combined) {
      onInterimResult(combined);
    }
  };

  recognition.onerror = (event: any) => {
    if (event.error !== "no-speech") {
      onError(event.error || (lang.startsWith("ar") ? "خطأ في التعرف الصوتي" : "Speech recognition error"));
    }
  };

  recognition.onend = () => {
    onEnd();
    if (latestFinal.trim()) {
      onFinalResult(latestFinal.trim());
    }
  };

  return {
    start: () => {
      try {
        recognition.start();
      } catch (err) {
        // silently handle re-triggers
      }
    },
    stop: () => {
      try {
        recognition.stop();
      } catch (err) {}
    },
    isSupported: true
  };
}

// Get the highest quality natural human voice available
function getBestVoice(isAr: boolean): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !window.speechSynthesis) return null;
  const voices = window.speechSynthesis.getVoices();

  if (isAr) {
    // Prefer Natural Arabic voices
    const arVoice =
      voices.find((v) => (v.lang.startsWith("ar") || v.name.includes("Arabic")) && (v.name.includes("Natural") || v.name.includes("Salma") || v.name.includes("Google"))) ||
      voices.find((v) => v.lang.startsWith("ar") || v.name.includes("Arabic") || v.name.includes("Maged") || v.name.includes("Laila") || v.name.includes("Tarik")) ||
      voices.find((v) => v.lang.includes("ar"));
    return arVoice || null;
  }

  // Prefer Natural English voices (warm, human conversational tone)
  const enVoice =
    voices.find((v) => (v.name.includes("Natural") || v.name.includes("Jenny") || v.name.includes("Aria") || v.name.includes("Guy") || v.name.includes("Google US English") || v.name.includes("Samantha")) && v.lang.startsWith("en")) ||
    voices.find((v) => v.name.includes("Google") && v.lang.startsWith("en")) ||
    voices.find((v) => v.lang === "en-US") ||
    voices.find((v) => v.lang.startsWith("en"));

  return enVoice || null;
}

export function speakText(text: string, lang: string = "en-US", onEndCallback?: () => void): () => void {
  if (typeof window === "undefined" || !window.speechSynthesis) {
    if (onEndCallback) onEndCallback();
    return () => {};
  }

  // Cancel any ongoing speech and unlock audio
  window.speechSynthesis.cancel();
  if (window.speechSynthesis.paused) {
    window.speechSynthesis.resume();
  }

  // Convert structured medical markdown into smooth, natural human speech
  const cleanSpeechText = text
    .replace(/\[\+\]/g, "")
    .replace(/\[VA\/DoD.*?\]/g, "")
    .replace(/\[AASM.*?\]/g, "")
    .replace(/\[.*?·.*?\]/g, "")
    .replace(/[\uD83C-\uDBFF\uDC00-\uDFFF]|[\u2600-\u27BF]|[🎯🔬📚🛡️⚠️👋💡•🚨]/g, "")
    .replace(/Clinical Recommendation:/gi, "Clinical recommendation.")
    .replace(/Citations & Traceability:/gi, "")
    .replace(/Confidence & Evidence Strength:/gi, "")
    .replace(/Clinical Disclaimer:/gi, "")
    .replace(/\s+/g, " ")
    .trim();

  if (!cleanSpeechText) {
    if (onEndCallback) onEndCallback();
    return () => {};
  }

  const isAr = /[\u0600-\u06FF]/.test(cleanSpeechText) || lang === "ar" || lang.startsWith("ar");

  const utterance = new SpeechSynthesisUtterance(cleanSpeechText);
  utterance.lang = isAr ? "ar-SA" : "en-US";
  
  // Natural human conversational rate & pitch
  utterance.rate = isAr ? 0.95 : 1.0;
  utterance.pitch = isAr ? 1.0 : 1.02;

  const bestVoice = getBestVoice(isAr);
  if (bestVoice) {
    utterance.voice = bestVoice;
  }

  if (onEndCallback) {
    utterance.onend = () => onEndCallback();
    utterance.onerror = () => onEndCallback();
  }

  window.speechSynthesis.speak(utterance);

  return () => {
    window.speechSynthesis.cancel();
  };
}

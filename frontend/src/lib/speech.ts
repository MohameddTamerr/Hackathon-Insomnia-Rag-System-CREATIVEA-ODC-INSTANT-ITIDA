// Speech-to-Text & Text-to-Speech helper utilities with Arabic & English support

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
  // Support both Arabic and English dialects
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
    onError(event.error || (lang.startsWith("ar") ? "خطأ في التعرف الصوتي" : "Speech recognition error"));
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
        console.warn("Recognition already active or failed to start:", err);
      }
    },
    stop: () => {
      try {
        recognition.stop();
      } catch (err) {
        console.warn("Recognition stop error:", err);
      }
    },
    isSupported: true
  };
}

export function speakText(text: string, lang: string = "en-US", onEndCallback?: () => void): () => void {
  if (typeof window === "undefined" || !window.speechSynthesis) {
    return () => {};
  }

  // Cancel any ongoing speech
  window.speechSynthesis.cancel();

  // Strip markdown formatting & citations for clean speech audio
  const cleanSpeechText = text
    .replace(/\[\+\]/g, "")
    .replace(/\[VA\/DoD.*?\]/g, "")
    .replace(/\[AASM.*?\]/g, "")
    .replace(/\[.*?·.*?\]/g, "")
    .replace(/[*_#`🎯🔬📚🛡️⚠️👋💡•]/g, "")
    .replace(/\s+/g, " ")
    .trim();

  const isAr = /[\u0600-\u06FF]/.test(cleanSpeechText) || lang === "ar" || lang.startsWith("ar");

  const utterance = new SpeechSynthesisUtterance(cleanSpeechText);
  utterance.lang = isAr ? "ar-SA" : "en-US";
  utterance.rate = 1.0;
  utterance.pitch = 1.0;

  if (onEndCallback) {
    utterance.onend = () => onEndCallback();
    utterance.onerror = () => onEndCallback();
  }

  window.speechSynthesis.speak(utterance);

  return () => {
    window.speechSynthesis.cancel();
  };
}

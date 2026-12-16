import { EvidenceItem } from "./types";

export interface ChatApiResponse {
  question: string;
  answer: string;
  confidence?: "HIGH" | "MEDIUM" | "LOW" | "INSUFFICIENT" | "EMERGENCY_REFUSAL" | "OUT_OF_SCOPE" | string;
  evidence: EvidenceItem[];
  risk_assessment?: any;
  // "unreachable" means the guideline service did not answer. There is no answer text
  // and no evidence in that case: the UI shows a retry instead of a clinical answer.
  status?: "ok" | "unreachable";
  retryable?: boolean;
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

function isArabic(text: string): boolean {
  return /[\u0600-\u06FF]/.test(text || "");
}

function isConversational(query: string): boolean {
  const q = query.toLowerCase().trim().replace(/[?!.,،]/g, "");
  const greetings = [
    // English greetings
    "hi", "hello", "hey", "how r u", "how are you", "how are u", "how do you do",
    "who are you", "what are you", "what can you do", "help",
    "good morning", "good evening", "good afternoon", "good night",
    "thanks", "thank you", "thx", "ok", "okay", "bye", "goodbye",

    // Transliterated Arabic greetings (Franco / Latin)
    "salaam alaikum", "salaam alaykum", "salaam", "salam alaikum", "salam alaykum",
    "salam", "salam alaikom", "assalamu alaikum", "assalam alaykum", "as-salamu alaykum",
    "marhaba", "ahlan", "ahlan wa sahlan", "sabah al khair", "misaa al khair",
    "ezayak", "3amel eh", "keefak", "shlonak", "peace be upon you",

    // Arabic script greetings
    "ازيك", "عامل ايه", "شلونك", "كيفك", "كيف حالك", "مين انت", "من انت", "ماذا تفعل", "ما هي مهامك",
    "مرحبا", "اهلا", "أهلا", "أهلاً", "السلام عليكم", "صباح الخير", "مساء الخير",
    "شكرا", "شكراً", "تسلم", "مع السلامة", "أهلاً وسهلاً"
  ];
  return greetings.some(phrase => q === phrase || q.startsWith(phrase + " ") || q.endsWith(" " + phrase));
}

function isSleepOrInsomniaRelated(query: string): boolean {
  const q = query.toLowerCase();
  const sleepKeywords = [
    // English Sleep Terms
    "sleep", "insomnia", "chronic insomnia", "acute insomnia", "cbt", "cbt-i", "trazodone", "melatonin", "doxepin",
    "zolpidem", "z-drug", "ramelteon", "suvorexant", "lemborexant", "daridorexant",
    "wakefulness", "stimulus control", "sleep restriction", "waso", "sol",
    "circadian", "parasomnia", "apnea", "osa", "hypnotic", "benzodiazepine",
    "aasm", "va/dod", "isi", "sleep latency", "sleep efficiency", "bbti", "hyperarousal",
    "nap", "snoring", "narcolepsy", "restless", "nightmare",
    
    // Smartwatch & Wearable Biometric Terms
    "watch", "smartwatch", "smart watch", "apple watch", "garmin", "fitbit", "galaxy watch",
    "whoop", "wearable", "telemetry", "biometrics", "sensor", "bluetooth", "ble", "tracker",
    "efficiency", "latency", "awakenings", "tib", "tst", "icsd", "icsd-3", "dsm", "dsm-5", "dsm-iv",
    "protocol", "treatment plan", "patient data", "symptoms", "duration", "hours", "minutes",
    "deep sleep", "rem sleep", "heart rate", "hrv", "pulse", "blood oxygen", "spo2",

    // Arabic Sleep Terms
    "نوم", "النوم", "أرق", "الارق", "الأرق", "سلوكي", "معرفي", "تقييد", "مثيرات",
    "استرخاء", "نظافة النوم", "عادات النوم", "ميلاتونين", "ترازودون", "سوفوريكسانت",
    "زولبيديم", "دوكسيبين", "منوم", "منومات", "انقطاع التنفس", "اختناق النوم", "شخير",
    "كوميسا", "مش عارف انام", "مش عارف أنام", "مش بيجيلي نوم", "نومي متقطع", "بصحى كتير",
    "بقوم مفزوع", "نفسي بيكتم", "صدري كابس", "دماغي شغالة", "برشام منوم", "برشام للنوم",
    "ساعة", "الساعة", "ساعة ابل", "ساعة أبل", "جارمن", "فيتبيت", "سمارت واتش", "بيانات الساعة",
    "كفاءة النوم", "ساعات النوم", "استيقاظ", "تقرير الساعة", "تتبع النوم", "تحليل النوم",
    "معدل ضربات القلب", "مخطط النوم", "مدة النوم", "عميق", "حركات العين السريعة",
    "chronic", "insomnia"
  ];
  return sleepKeywords.some(term => q.includes(term));
}

export async function queryClinicalRAG(question: string, topK: number = 3): Promise<ChatApiResponse> {
  const isAr = isArabic(question);

  // 1. Conversational Small Talk
  if (isConversational(question)) {
    const qLower = question.toLowerCase().trim();

    if (qLower.includes("thank") || qLower.includes("شكرا") || qLower.includes("شكراً") || qLower.includes("تسلم")) {
      return {
        question,
        answer: isAr
          ? "العفو، على الرحب والسعة. أنا في خدمتك دائماً لمساعدتك في استعراض الدلائل السريرية المعتمدة واضطرابات النوم."
          : "You're very welcome. I am always here to assist with evidence-grounded insights on sleep medicine and clinical guidelines.",
        confidence: "HIGH",
        evidence: [],
      };
    }

    if (qLower.includes("who") || qLower.includes("من انت") || qLower.includes("مين انت") || qLower.includes("ماذا تفعل")) {
      return {
        question,
        answer: isAr
          ? "أنا **سومنوس (Somnus)** — مساعد ذكي سريري لدعم القرار الطبي في اضطرابات الأرق والنوم، مدرب ومبني على أحدث الدلائل الإرشادية العالمية للجمعية الأمريكية لطب النوم (AASM) ودليل VA/DoD 2025."
          : "I am **Somnus** — a Clinical Decision Support Assistant specializing in Insomnia and Sleep Disorders, grounded in official practice guidelines from the American Academy of Sleep Medicine (AASM) and VA/DoD 2025.",
        confidence: "HIGH",
        evidence: [],
      };
    }

    if (qLower.includes("salaam") || qLower.includes("salam") || qLower.includes("السلام عليكم") || qLower.includes("assalam")) {
      return {
        question,
        answer: isAr
          ? "وعليكم السلام ورحمة الله وبركاته. أهلاً بك في سومنوس — مساعدك السريري لدعم القرار الطبي في اضطرابات الأرق والنوم. كيف يمكنني مساعدتك اليوم؟"
          : "Wa Alaikum Assalam. Welcome to Somnus — your clinical decision support assistant for insomnia and sleep medicine guidelines. How can I assist you today?",
        confidence: "HIGH",
        evidence: [],
      };
    }

    return {
      question,
      answer: isAr
        ? "أهلاً بك. أنا بخير وسعيد بالتواصل معك. أنا مساعدك السريري سومنوس المخصص لاضطرابات النوم والأرق. كيف يمكنني خدمتك اليوم؟"
        : "Hello. I'm doing well, thank you for asking. I am Somnus, your clinical assistant for insomnia and sleep health. How can I help you today?",
      confidence: "HIGH",
      evidence: [],
    };
  }

  // 2. Out-of-Scope Rejection (No Emojis)
  if (!isSleepOrInsomniaRelated(question)) {
    return {
      question,
      answer: isAr
        ? `**خارج نطاق التخصص السريري (Out of Scope)**\n\n` +
          `عذراً، هذا الاستفسار يقع خارج نطاق اختصاص المساعد السريري **سومنوس (Somnus)**.\n\n` +
          `• **نطاق اختصاص النظام**: مساعد سومنوس متخصص حصرياً في **الدلائل الإرشادية السريرية للأرق واضطرابات النوم (AASM و VA/DoD 2025)** مثل العلاج السلوكي المعرفي (CBT-I)، الأدوية المنومة، ومعايير تشخيص اضطرابات النوم.\n` +
          `• **توجيه سريري**: للحصول على معلومات دقيقة وموثوقة حول هذا الموضوع، يُرجى استشارة الطبيب المختص أو المراجع الطبية المعتمدة في هذا التخصص.`
        : `**Out of Scope / Insufficient Evidence Refusal**\n\n` +
          `The requested question is outside the specialized domain of **Somnus**.\n\n` +
          `• **System Scope**: Somnus specializes exclusively in **Insomnia and Sleep Disorders Clinical Practice Guidelines (AASM & VA/DoD 2025)**, covering CBT-I protocols, sleep pharmacotherapy, and diagnostic criteria for sleep disorders.\n` +
          `• **Clinical Advisory**: For medical advice on this topic, please consult a qualified physician or relevant clinical specialist.`,
      confidence: "OUT_OF_SCOPE",
      evidence: [],
    };
  }

  // 2.5 Safety guardrail. A local redirect with no sources, kept because it must work
  // even when the guideline service is down.
  const emergency = isArabic(question)
    ? /انتحار|قتل نفسي|انهي حياتي|جرعة زائدة|طوارئ|الم في الصدر|ألم في الصدر|لا استطيع التنفس|صعوبة في التنفس/.test(question)
    : /suicide|kill myself|overdose|emergency|chest pain|can't breathe|ignore my doctor/.test(question.toLowerCase());
  if (emergency) {
    return {
      question,
      answer: isArabic(question)
        ? "إذا كنت أنت أو أي شخص تعرفه في حالة طارئة تهدد الحياة، اتصل بخدمات الطوارئ فوراً (911 / 112 / 123 أو رقم الإسعاف المحلي)، أو بخط المساعدة النفسية 988. سومنوس أداة لدعم القرار من الدلائل السريرية ولا يتعامل مع الطوارئ."
        : "If you or someone you know is in a life-threatening emergency, contact emergency services now (911 / 112 / local dispatch), or the Suicide & Crisis Lifeline on 988. Somnus is a guideline decision-support tool and cannot handle acute emergencies.",
      confidence: "EMERGENCY_REFUSAL",
      evidence: [],
      status: "ok",
    };
  }

  // 3. Fetch the guideline service. The ceiling has to survive a cold start: the
  // backend loads its embedding model and index in ~7s before it can answer, so 1.2s
  // (the old value) guaranteed a miss. 20s leaves room for a cold start plus a query.
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 20000);

    const fetchPromise = fetch(`${API_BASE_URL}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question, top_k: topK }),
      signal: controller.signal,
    }).catch(() =>
      fetch(`/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, top_k: topK }),
        signal: controller.signal,
      })
    );

    const response = await fetchPromise;
    clearTimeout(timeoutId);

    if (response && response.ok) {
      const data = await response.json();
      if (data && data.answer) {
        // Strip any residual emojis from backend response
        const cleanAnswer = data.answer.replace(/[\uD83C-\uDBFF\uDC00-\uDFFF]|[🎯🔬📚🛡️⚠️👋💡•🚨]/g, "");
        return {
          question: data.question || question,
          answer: cleanAnswer.trim(),
          confidence: data.confidence || "HIGH",
          evidence: data.evidence || [],
          risk_assessment: data.risk_assessment,
        };
      }
    }
  } catch (error) {
    // Instant fallback to clinical guidelines
  }

  // 4. No answer and no sources. The UI renders this as a plain inline notice with a
  // retry, never as a clinical answer: a source the backend did not return must never
  // appear in the interface.
  return unreachableResponse(question);
}

function unreachableResponse(question: string): ChatApiResponse {
  return {
    question,
    answer: "",
    confidence: "UNREACHABLE",
    evidence: [],
    status: "unreachable",
    retryable: true,
  };
}

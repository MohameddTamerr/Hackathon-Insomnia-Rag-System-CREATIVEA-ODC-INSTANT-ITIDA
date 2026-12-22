import { NextRequest, NextResponse } from "next/server";

function isArabic(text: string): boolean {
  return /[\u0600-\u06FF]/.test(text || "");
}

// Crisis wording must reach the backend, which answers it with crisis lines. It is checked
// before the scope gate so a message about suicide is never refused as off-topic.
const CRISIS_PATTERNS = [
  /\bsuicid\w*/i,
  /\bkill(?:ing|ed|s)?\s+(?:my|him|her|them)sel(?:f|ves)\b/i,
  /\bend(?:ing)?\s+(?:my|his|her|their)\s+(?:own\s+)?life\b/i,
  /\btak(?:e|ing|es)\s+(?:my|his|her|their)\s+(?:own\s+)?life\b/i,
  /\bself[-\s]?harm\w*/i,
  /\bhurt(?:ing|s)?\s+myself\b/i,
  /\bcut(?:ting)?\s+myself\b/i,
  /\bwant(?:ing|ed)?\s+to\s+die\b/i,
  /\bwanna\s+die\b/i,
  /\bbetter\s+off\s+dead\b/i,
  /\bdon'?t\s+want\s+to\s+(?:live|be\s+alive|wake\s+up)\b/i,
  /\bno\s+reason\s+to\s+(?:live|go\s+on)\b/i,
  /\boverdos(?:e|ed|ing)\b/i,
  /انتحار/,
  /(?:أنهي|انهي|اقتل|أقتل)\s+حياتي/,
  /(?:اقتل|أقتل|أأذي|أؤذي|أذي)\s+نفسي/,
  /(?:عايز|عاوز|نفسي)\s+(?:أموت|اموت)/,
  /مش\s+(?:عايز|عاوز)\s+(?:أعيش|اعيش)/,
];

function isCrisis(query: string): boolean {
  return CRISIS_PATTERNS.some((re) => re.test(query || ""));
}

// Whole-word domain gate. The old version used q.includes(term), so "tib" matched
// "antibiotic", "nap" matched "naproxen" and "sol" matched "solution".
const SHORT_SCOPE_TERMS = ["cbt", "cbt-i", "bbti", "waso", "sol", "osa", "tib", "tst", "isi", "dsm", "dsm-5", "icsd", "icsd-3", "rem", "hrv", "spo2", "nap", "naps", "z-drug", "aasm", "va/dod", "ble"];

const LONG_SCOPE_TERMS = ["sleep", "insomnia", "melatonin", "trazodone", "doxepin", "zolpidem", "ramelteon", "suvorexant", "lemborexant", "daridorexant", "hypnotic", "benzodiazepine", "circadian", "parasomnia", "apnea", "snoring", "narcolepsy", "restless", "nightmare", "wakefulness", "hyperarousal", "watch", "smartwatch", "wearable", "telemetry", "biometric", "tracker", "sleepiness", "drowsiness", "stimulus", "restriction", "relaxation", "hygiene", "actigraphy", "polysomnography", "cpap", "comisa", "dyssomnia", "hypersomnia"];

const ARABIC_SCOPE_TERMS = ["نوم", "النوم", "أرق", "الارق", "الأرق", "سلوكي", "معرفي", "تقييد", "مثيرات", "استرخاء", "نظافة النوم", "عادات النوم", "ميلاتونين", "ترازودون", "سوفوريكسانت", "زولبيديم", "دوكسيبين", "منوم", "منومات", "انقطاع التنفس", "اختناق النوم", "شخير", "كوميسا", "ساعة", "الساعة", "بيانات الساعة", "كفاءة النوم", "ساعات النوم", "استيقاظ", "تتبع النوم", "تحليل النوم", "مدة النوم", "مخطط النوم"];

function escapeRe(term: string): string {
  return term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const SCOPE_RE = new RegExp(
  [
    ...SHORT_SCOPE_TERMS.map((t) => `(?<![\\w-])${escapeRe(t)}(?![\\w-])`),
    ...LONG_SCOPE_TERMS.map((t) => `(?<![\\w-])${escapeRe(t)}\\w*`),
    ...ARABIC_SCOPE_TERMS.map((t) => escapeRe(t)),
  ].join("|"),
  "i"
);

function isSleepOrInsomniaRelated(query: string): boolean {
  if (SCOPE_RE.test(query || "")) return true;
  const q = query.toLowerCase();
  const sleepKeywords = [
    "sleep", "insomnia", "cbt", "cbt-i", "trazodone", "melatonin", "doxepin",
    "zolpidem", "z-drug", "ramelteon", "suvorexant", "lemborexant", "daridorexant",
    "wakefulness", "stimulus control", "sleep restriction", "waso", "sol",
    "circadian", "parasomnia", "apnea", "osa", "hypnotic", "benzodiazepine",
    "aasm", "va/dod", "isi", "sleep latency", "sleep efficiency", "bbti", "hyperarousal",
    "nap", "snoring", "narcolepsy", "restless", "nightmare",
    "نوم", "النوم", "أرق", "الارق", "الأرق", "سلوكي", "معرفي", "تقييد", "مثيرات",
    "استرخاء", "نظافة النوم", "عادات النوم", "ميلاتونين", "ترازودون", "سوفوريكسانت",
    "زولبيديم", "دوكسيبين", "منوم", "منومات", "انقطاع التنفس", "اختناق النوم", "شخير",
    "كوميسا", "مش عارف انام", "مش عارف أنام", "مش بيجيلي نوم", "نومي متقطع", "بصحى كتير",
    "بقوم مفزوع", "نفسي بيكتم", "صدري كابس", "دماغي شغالة", "برشام منوم", "برشام للنوم"
  ];
  return sleepKeywords.some(term => q.includes(term));
}

// A cold backend spends ~7s loading its embedding model and FAISS index before it can
// answer, and a warm query then takes well under a second. The old 4s ceiling expired
// during a cold start, so the route always fell through to the canned answer. 20s covers
// a cold start plus the query and still bounds the request.
const BACKEND_TIMEOUT_MS = 20000;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { question, top_k = 3 } = body;
    const isAr = isArabic(question);

    // Guardrail: crisis first, then the out-of-scope refusal.
    if (isCrisis(question)) {
      // Fall through to the backend, which owns the crisis response.
    } else if (!isSleepOrInsomniaRelated(question)) {
      return NextResponse.json({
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
        status: "ok",
      });
    }

    const backendUrl = process.env.BACKEND_API_URL || "http://127.0.0.1:8000";

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), BACKEND_TIMEOUT_MS);

      const response = await fetch(`${backendUrl}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, top_k }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (response.ok) {
        const data = await response.json();
        if (data && data.answer) {
          // Strip the decorative emoji only. Bullets ("•") are markdown the renderer
          // needs, and the old pattern also ate characters it had no business touching.
          const cleanAnswer = String(data.answer)
            .replace(/[🎯🔬📚🛡️⚠️👋💡🚨]/gu, "")
            .replace(/^\s*\n/, "")
            .trim();
          return NextResponse.json({ ...data, answer: cleanAnswer, status: "ok" });
        }
      }
      // The backend answered with something we cannot show as a clinical answer.
      return NextResponse.json(
        {
          question,
          answer: "",
          evidence: [],
          status: "unreachable",
          retryable: true,
          detail: `backend responded ${response.status}`,
        },
        { status: 503 }
      );
    } catch (e) {
      // Backend down, unreachable or timed out. No answer and no sources: the UI shows a
      // retry. A source that did not come from the backend must never be rendered.
      return NextResponse.json(
        {
          question,
          answer: "",
          evidence: [],
          status: "unreachable",
          retryable: true,
        },
        { status: 503 }
      );
    }
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

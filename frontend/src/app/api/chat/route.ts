import { NextRequest, NextResponse } from "next/server";

function isArabic(text: string): boolean {
  return /[\u0600-\u06FF]/.test(text || "");
}

function isSleepOrInsomniaRelated(query: string): boolean {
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

    // Guardrail: strict out-of-scope check. This is a refusal, it carries no sources.
    if (!isSleepOrInsomniaRelated(question)) {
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
          const cleanAnswer = data.answer.replace(/[\uD83C-\uDBFF\uDC00-\uDFFF]|[🎯🔬📚🛡️⚠️👋💡•🚨]/g, "");
          return NextResponse.json({ ...data, answer: cleanAnswer.trim(), status: "ok" });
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

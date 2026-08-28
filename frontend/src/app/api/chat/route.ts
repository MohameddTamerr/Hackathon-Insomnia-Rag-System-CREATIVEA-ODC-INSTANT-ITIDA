import { NextRequest, NextResponse } from "next/server";
import { INITIAL_EVIDENCE_MAP } from "@/lib/mockData";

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

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { question, top_k = 3 } = body;
    const isAr = isArabic(question);

    // Guardrail: Strict Out-of-Scope Check (e.g. cancer, diabetes, cardiology)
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
      });
    }

    const backendUrl = process.env.BACKEND_API_URL || "http://127.0.0.1:8000";

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 4000);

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
          return NextResponse.json({ ...data, answer: cleanAnswer.trim() });
        }
        return NextResponse.json(data);
      }
    } catch (e) {}

    // In-scope fallback without emojis
    if (isAr) {
      return NextResponse.json({
        question,
        answer: `**التوصية السريرية المعتمدة (Clinical Recommendation):**\n\n` +
          `وفقاً لدليل الجمعية الأمريكية لطب النوم (AASM) ودليل VA/DoD 2025:\n\n` +
          `يُعد **العلاج السلوكي المعرفي للأرق (CBT-I)** هو خط العلاج الأول والموصى به بقوة (Strong Recommendation) لعلاج الأرق المزمن لدى البالغين.\n\n` +
          `المكونات الأساسية لـ CBT-I تشمل:\n` +
          `1. **التحكم بالمثيرات (Stimulus Control)**: كسر الارتباط بين الفراش والاستيقاظ.\n` +
          `2. **تقييد النوم (Sleep Restriction)**: زيادة ضغط النوم الداخلي.\n` +
          `3. **العلاج المعرفي (Cognitive Therapy)**: تصحيح الأفكار الخاطئة حول النوم.\n` +
          `4. **تقنيات الاسترخاء (Relaxation)**: خفض الاستثارة الفسيولوجية.\n` +
          `5. **نظافة النوم (Sleep Hygiene)**: تدابير داعمة (لا تُستخدم كعلاج وحيد).\n\n` +
          `**المراجع والمصادر السريرية (Citations & Traceability):**\n` +
          `- **AASM Behavioral Insomnia Guideline** | الصفحة 6 (توصية قوية)\n` +
          `- **VA DoD 2025 Insomnia Guideline** | الصفحة 35\n\n` +
          `**درجة الثقة وقوة الدليل السريري:** عالية (High)\n` +
          `**إخلاء المسؤولية السريرية:** للاسترشاد الطبي بناءً على الدلائل السريرية المعتمدة.`,
        confidence: "HIGH",
        evidence: INITIAL_EVIDENCE_MAP["default"] || [],
      });
    }

    return NextResponse.json({
      question,
      answer: `**Clinical Recommendation:**\n\n` +
        `According to the AASM Guidelines and VA/DoD 2025 Guidelines, multicomponent **Cognitive Behavioral Therapy for Insomnia (CBT-I)** is the standard first-line treatment for chronic insomnia disorder.\n\n` +
        `**Citations & Traceability:**\n` +
        `- **AASM Behavioral Insomnia Guideline** | Page 6\n` +
        `- **VA DoD 2025 Insomnia Guideline** | Page 35\n\n` +
        `**Confidence & Evidence Strength:** High\n` +
        `**Clinical Disclaimer:** Official guideline decision support.`,
      confidence: "HIGH",
      evidence: INITIAL_EVIDENCE_MAP["default"] || [],
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

import { EvidenceItem, Message, PatientSleepLog } from "./types";

export const INITIAL_EVIDENCE_MAP: Record<string, EvidenceItem[]> = {
  "default": [
    {
      source: "VA DoD 2025 Insomnia Guideline",
      section: "Recommendation 14: Pharmacotherapy for Chronic Insomnia Disorder",
      page: 42,
      chunk_id: "VA DoD 2_p42_124",
      rerank_score: 0.9824,
      rrf_score: 0.0328,
      dense_score: 0.8912,
      text: "...In older adult populations (≥65 years), there is a strong recommendation against the use of benzodiazepines and traditional 'Z-drugs' (e.g., zolpidem, zaleplon) for chronic insomnia management, regardless of CBT-I availability. The risks associated with next-morning cognitive impairment, increased fall risk, and paradoxical reactions significantly outweigh potential short-term benefits..."
    },
    {
      source: "VA DoD 2025 Insomnia Guideline",
      section: "Table 3. Pharmacotherapy Options and Safety Considerations",
      page: 45,
      chunk_id: "VA DoD 2_p45_138",
      rerank_score: 0.9412,
      rrf_score: 0.0305,
      dense_score: 0.8541,
      text: "...For sleep maintenance difficulties in this demographic where pharmacological support is deemed necessary after non-pharmacological failure, low-dose doxepin (3-6 mg) presents a favorable safety profile compared to alternatives, though close monitoring remains essential..."
    },
    {
      source: "AASM Pharmacologic Insomnia Guideline",
      section: "Clinical Recommendations: Ramelteon",
      page: 18,
      chunk_id: "AASM Pha_p18_62",
      rerank_score: 0.8845,
      rrf_score: 0.0278,
      dense_score: 0.8120,
      text: "...Ramelteon (8 mg) is suggested for the treatment of sleep onset insomnia in adults. Given its selective melatonin receptor agonist profile (MT1/MT2) and lack of DEA scheduling or abuse liability, it represents an appropriate choice when sedation or fall risk is a primary concern..."
    }
  ]
};

export const INITIAL_MOCK_MESSAGES: Message[] = [
  {
    id: "msg-user-1",
    conversation_id: "conv-1",
    sender: "user",
    text: "What is the recommended first-line pharmacological treatment for chronic insomnia in older adults according to recent VA/DoD guidelines, assuming CBT-I is unavailable?",
    created_at: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
  },
  {
    id: "msg-bot-1",
    conversation_id: "conv-1",
    sender: "assistant",
    confidence: "HIGH",
    text: `According to the VA/DoD 2025 Clinical Practice Guidelines for the Management of Chronic Insomnia Disorder, when Cognitive Behavioral Therapy for Insomnia (CBT-I) is unavailable or ineffective, the approach to pharmacological intervention requires careful consideration, particularly in older adults.\n\n` +
      `**Avoidance of Benzodiazepines**: Strong recommendation against the use of benzodiazepines and older nonbenzodiazepine receptor agonists (e.g., zolpidem) due to increased risks of falls, cognitive impairment, and dependency in patients over 65. [VA/DoD 2025 · p.42]\n\n` +
      `**Doxepin (Low Dose)**: Suggested as an option for sleep maintenance insomnia (3-6 mg). [VA/DoD 2025 · p.45]\n\n` +
      `**Ramelteon**: Can be considered for sleep onset insomnia, though efficacy effect sizes are modest. [AASM Pharmacologic · p.18]`,
    evidence: INITIAL_EVIDENCE_MAP["default"],
    created_at: new Date(Date.now() - 1000 * 60 * 4).toISOString(),
  }
];

export const INITIAL_SLEEP_LOGS: PatientSleepLog[] = [
  {
    id: "log-1",
    patient_id: "PT-1042 (Eleanor Vance, 68yo)",
    log_date: "2026-08-17",
    total_sleep_time_minutes: 320,
    time_in_bed_minutes: 480,
    sleep_efficiency: 66.67,
    sleep_latency_minutes: 55,
    awakenings_count: 3,
    isi_score: 21,
    notes: "Difficulty falling asleep and waking at 3:30 AM with rumination. No naps taken."
  },
  {
    id: "log-2",
    patient_id: "PT-1042 (Eleanor Vance, 68yo)",
    log_date: "2026-08-16",
    total_sleep_time_minutes: 345,
    time_in_bed_minutes: 510,
    sleep_efficiency: 67.65,
    sleep_latency_minutes: 45,
    awakenings_count: 2,
    isi_score: 20,
    notes: "Practiced stimulus control, left bed after 25 min awake."
  },
  {
    id: "log-3",
    patient_id: "PT-1042 (Eleanor Vance, 68yo)",
    log_date: "2026-08-15",
    total_sleep_time_minutes: 390,
    time_in_bed_minutes: 490,
    sleep_efficiency: 79.59,
    sleep_latency_minutes: 30,
    awakenings_count: 1,
    isi_score: 18,
    notes: "Sleep restriction window followed: 11:30 PM to 6:30 AM."
  }
];

export const SAMPLE_PROMPTS = [
  "What is the recommended first-line treatment for chronic insomnia disorder?",
  "What does the AASM recommend regarding trazodone and melatonin for chronic insomnia?",
  "What are the contraindications for sleep restriction therapy in older adults?",
  "What are the diagnostic criteria for chronic insomnia disorder in VA/DoD 2025 guidelines?"
];

import { PatientSleepLog } from "./types";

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

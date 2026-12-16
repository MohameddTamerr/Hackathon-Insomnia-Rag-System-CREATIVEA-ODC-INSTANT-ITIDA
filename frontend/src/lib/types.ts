export interface EvidenceItem {
  source: string;
  section: string;
  page: number | string;
  chunk_id: string;
  rerank_score?: number;
  rrf_score?: number;
  dense_score?: number;
  text: string;
  claim_type?: string;
  recommendation_strength?: string;
  topics?: string[];
  treatments?: string[];
  organization?: string;
}

export interface Message {
  id: string;
  conversation_id: string;
  sender: "user" | "assistant" | "system";
  content?: string; // Supabase column name
  text: string;    // App alias
  confidence?: "HIGH" | "MEDIUM" | "LOW" | "INSUFFICIENT" | "EMERGENCY_REFUSAL" | string;
  evidence?: EvidenceItem[];
  // Set when the guideline service did not answer. Such a message carries the question
  // only: no answer text and no sources.
  status?: "ok" | "unreachable";
  created_at: string;
}

export interface Conversation {
  id: string;
  user_id?: string;
  title: string;
  created_at: string;
  updated_at?: string;
  messages?: Message[];
}

export interface PatientSleepLog {
  id: string;
  user_id?: string;
  patient_id?: string;
  log_date: string;
  sleep_latency_min?: number;
  sleep_latency_minutes?: number;
  waso_min?: number;
  awakenings_count?: number;
  total_sleep_hours?: number;
  time_in_bed_hours?: number;
  total_sleep_time_minutes?: number;
  time_in_bed_minutes?: number;
  sleep_efficiency: number;
  insomnia_type?: "onset" | "maintenance" | "terminal" | "mixed" | "unspecified";
  chronicity?: "acute" | "chronic" | "persistent_poor_sleep";
  estimated_isi?: number;
  isi_score?: number;
  cbt_adherence_score?: number;
  notes?: string;
}

export interface ClinicalEvaluationItem {
  question: string;
  category: string;
  mrr: number;
  first_rank: number | null;
  recall_at_3: number;
  recall_at_5: number;
  precision_at_3: number;
  precision_at_5: number;
}

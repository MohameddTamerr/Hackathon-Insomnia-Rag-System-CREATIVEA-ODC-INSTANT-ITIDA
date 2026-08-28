import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { Conversation, Message, PatientSleepLog } from "./types";
import { INITIAL_SLEEP_LOGS } from "./mockData";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://daatopbptqmbtzckvmfy.supabase.co";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRhYXRvcGJwdHFtYnR6Y2t2bWZ5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODcwNzM5NTYsImV4cCI6MjEwMjY0OTk1Nn0.qEzqc7sJf66C93jIqKQKDIRap0Nl0KFeuLPP7MQxAbY";

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

// Storage keys
const STORAGE_KEYS = {
  CONVERSATIONS: "somnus_conversations_v4",
  MESSAGES: "somnus_messages_v4",
  SLEEP_LOGS: "somnus_sleep_logs_v4",
};

export function getCurrentUserKey(): string {
  if (typeof window === "undefined") return "default_user";
  const email = localStorage.getItem("somnus_user_email");
  if (email && email.trim()) return email.trim().toLowerCase();
  return "default_user";
}

export async function getCurrentUser() {
  if (typeof window === "undefined") return null;
  const email = localStorage.getItem("somnus_user_email");
  const role = localStorage.getItem("somnus_user_role") || "user";
  return email ? { email, role } : null;
}

export async function signOutUser() {
  if (typeof window !== "undefined") {
    localStorage.removeItem("somnus_active_user");
    localStorage.removeItem("somnus_user_email");
    localStorage.removeItem("somnus_user_role");
  }
}

// -----------------------------------------------------------------------------
// Reliable Local-First Conversations Storage
// -----------------------------------------------------------------------------
export async function getStoredConversations(userEmailParam?: string): Promise<Conversation[]> {
  if (typeof window === "undefined") return [];
  const userKey = (userEmailParam || getCurrentUserKey()).toLowerCase();
  const key = `${STORAGE_KEYS.CONVERSATIONS}_${userKey}`;

  const local = localStorage.getItem(key);
  if (local) {
    try {
      const parsed: Conversation[] = JSON.parse(local);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    } catch (e) {}
  }

  // Also check generic key if user-specific is empty
  const genericLocal = localStorage.getItem(STORAGE_KEYS.CONVERSATIONS);
  if (genericLocal) {
    try {
      const parsed = JSON.parse(genericLocal);
      if (Array.isArray(parsed) && parsed.length > 0) {
        localStorage.setItem(key, JSON.stringify(parsed));
        return parsed;
      }
    } catch (e) {}
  }

  return [];
}

export async function saveConversation(conv: Conversation, userEmailParam?: string): Promise<string> {
  const userKey = (userEmailParam || getCurrentUserKey()).toLowerCase();
  const key = `${STORAGE_KEYS.CONVERSATIONS}_${userKey}`;

  if (typeof window !== "undefined") {
    try {
      const existingRaw = localStorage.getItem(key);
      let list: Conversation[] = existingRaw ? JSON.parse(existingRaw) : [];
      if (!Array.isArray(list)) list = [];

      const index = list.findIndex((c) => c.id === conv.id);
      if (index >= 0) {
        list[index] = { ...list[index], ...conv };
      } else {
        list.unshift(conv);
      }
      localStorage.setItem(key, JSON.stringify(list));
      localStorage.setItem(STORAGE_KEYS.CONVERSATIONS, JSON.stringify(list));
    } catch (e) {
      console.warn("Local storage save conversation error:", e);
    }
  }

  // Cloud sync in background
  if (isSupabaseConfigured && supabase) {
    try {
      const isValidUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(conv.id);
      const payload: any = {
        title: conv.title || "Clinical Consultation",
        updated_at: new Date().toISOString()
      };
      if (isValidUUID) payload.id = conv.id;
      supabase.from("conversations").upsert([payload]).then();
    } catch (e) {}
  }

  return conv.id;
}

export async function deleteStoredConversation(convId: string, userEmailParam?: string): Promise<void> {
  if (typeof window === "undefined") return;
  const userKey = (userEmailParam || getCurrentUserKey()).toLowerCase();
  const key = `${STORAGE_KEYS.CONVERSATIONS}_${userKey}`;

  try {
    const existingRaw = localStorage.getItem(key);
    if (existingRaw) {
      let list: Conversation[] = JSON.parse(existingRaw);
      list = list.filter((c) => c.id !== convId);
      localStorage.setItem(key, JSON.stringify(list));
    }
    localStorage.removeItem(`${STORAGE_KEYS.MESSAGES}_${userKey}_${convId}`);
  } catch (e) {}
}

// -----------------------------------------------------------------------------
// Reliable Local-First Messages Storage
// -----------------------------------------------------------------------------
export async function getStoredMessages(conversationId: string, userEmailParam?: string): Promise<Message[]> {
  if (typeof window === "undefined" || !conversationId) return [];
  const userKey = (userEmailParam || getCurrentUserKey()).toLowerCase();
  const key = `${STORAGE_KEYS.MESSAGES}_${userKey}_${conversationId}`;

  const local = localStorage.getItem(key);
  if (local) {
    try {
      const parsed = JSON.parse(local);
      if (Array.isArray(parsed)) return parsed;
    } catch (e) {}
  }

  // Also check without user suffix
  const genericKey = `${STORAGE_KEYS.MESSAGES}_${conversationId}`;
  const genericLocal = localStorage.getItem(genericKey);
  if (genericLocal) {
    try {
      const parsed = JSON.parse(genericLocal);
      if (Array.isArray(parsed)) return parsed;
    } catch (e) {}
  }

  return [];
}

export async function saveStoredMessage(msg: Message, userEmailParam?: string): Promise<void> {
  if (typeof window === "undefined") return;
  const userKey = (userEmailParam || getCurrentUserKey()).toLowerCase();
  const convId = msg.conversation_id || "default";
  const key = `${STORAGE_KEYS.MESSAGES}_${userKey}_${convId}`;

  try {
    const raw = localStorage.getItem(key);
    let list: Message[] = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(list)) list = [];

    const existingIdx = list.findIndex((m) => m.id === msg.id);
    if (existingIdx >= 0) {
      list[existingIdx] = msg;
    } else {
      list.push(msg);
    }
    localStorage.setItem(key, JSON.stringify(list));
  } catch (e) {
    console.warn("Save message error:", e);
  }

  // Background Cloud Sync
  if (isSupabaseConfigured && supabase) {
    try {
      const isValidUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(convId);
      if (isValidUUID) {
        supabase.from("messages").insert([
          {
            conversation_id: convId,
            sender: msg.sender,
            content: msg.content || msg.text || "",
            evidence: msg.evidence || [],
          }
        ]).then();
      }
    } catch (e) {}
  }
}

// -----------------------------------------------------------------------------
// Sleep Logs Storage
// -----------------------------------------------------------------------------
export async function getStoredPatientSleepLogs(): Promise<PatientSleepLog[]> {
  const userKey = getCurrentUserKey();

  if (typeof window === "undefined") return INITIAL_SLEEP_LOGS;
  const local = localStorage.getItem(`${STORAGE_KEYS.SLEEP_LOGS}_${userKey}`);
  if (local) {
    try {
      return JSON.parse(local);
    } catch (e) {}
  }
  return INITIAL_SLEEP_LOGS;
}

export async function saveStoredPatientSleepLog(log: PatientSleepLog): Promise<void> {
  const userKey = getCurrentUserKey();

  if (typeof window !== "undefined") {
    const list = await getStoredPatientSleepLogs();
    list.unshift(log);
    localStorage.setItem(`${STORAGE_KEYS.SLEEP_LOGS}_${userKey}`, JSON.stringify(list));
  }
}

export const getStoredSleepLogs = getStoredPatientSleepLogs;
export const saveStoredSleepLog = saveStoredPatientSleepLog;

export async function saveWearableSleepLog(wearableData: any): Promise<void> {
  const userKey = getCurrentUserKey();

  if (isSupabaseConfigured && supabase) {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      supabase.from("wearable_sleep_logs").insert([
        {
          user_id: user?.id || null,
          user_email: userKey,
          device_type: wearableData.device_type,
          log_date: new Date().toISOString().split("T")[0],
          total_sleep_time_minutes: wearableData.metrics?.total_sleep_time_hours ? Math.round(wearableData.metrics.total_sleep_time_hours * 60) : 330,
          time_in_bed_minutes: wearableData.metrics?.time_in_bed_hours ? Math.round(wearableData.metrics.time_in_bed_hours * 60) : 480,
          sleep_efficiency: wearableData.metrics?.sleep_efficiency_percent || 70,
          sleep_latency_minutes: wearableData.metrics?.latency_minutes || 45,
          nocturnal_awakenings: wearableData.metrics?.awakenings_count || 2,
          deep_sleep_percent: wearableData.metrics?.deep_sleep_percent || 12,
          rem_sleep_percent: wearableData.metrics?.rem_sleep_percent || 18,
          avg_heart_rate: wearableData.metrics?.avg_hr_bpm || 64,
          hrv_ms: wearableData.metrics?.hrv_ms || 38,
          symptom_duration_weeks: wearableData.metrics?.symptom_duration_weeks || 14,
          diagnosis_type: wearableData.diagnosis?.type || "Automated Wearable Record",
        },
      ]).then();
    } catch (e) {}
  }
}

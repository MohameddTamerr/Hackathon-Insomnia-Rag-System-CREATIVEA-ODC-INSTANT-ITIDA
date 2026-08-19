import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { Conversation, Message, PatientSleepLog } from "./types";
import { INITIAL_MOCK_MESSAGES, INITIAL_SLEEP_LOGS } from "./mockData";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://daatopbptqmbtzckvmfy.supabase.co";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRhYXRvcGJwdHFtYnR6Y2t2bWZ5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODcwNzM5NTYsImV4cCI6MjEwMjY0OTk1Nn0.qEzqc7sJf66C93jIqKQKDIRap0Nl0KFeuLPP7MQxAbY";

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

// -----------------------------------------------------------------------------
// Multi-Tenant User Data Isolation Keys
// -----------------------------------------------------------------------------
const STORAGE_KEYS = {
  CONVERSATIONS: "somnus_conversations_v3",
  MESSAGES: "somnus_messages_v3",
  SLEEP_LOGS: "somnus_sleep_logs_v3",
};

export function getCurrentUserKey(): string {
  if (typeof window === "undefined") return "guest";
  const email = localStorage.getItem("somnus_user_email");
  if (email && email.trim()) return email.trim().toLowerCase();
  const activeUser = localStorage.getItem("somnus_active_user");
  if (activeUser) {
    try {
      const parsed = JSON.parse(activeUser);
      if (parsed.email) return parsed.email.toLowerCase();
    } catch (e) {}
  }
  return "guest";
}

export async function getCurrentUser() {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) return user;
    } catch (e) {}
  }
  if (typeof window === "undefined") return null;
  const email = localStorage.getItem("somnus_user_email");
  const role = localStorage.getItem("somnus_user_role") || "user";
  return email ? { email, role } : null;
}

export async function signOutUser() {
  if (isSupabaseConfigured && supabase) {
    try {
      await supabase.auth.signOut();
    } catch (e) {
      console.warn("Supabase signOut notice:", e);
    }
  }
  if (typeof window !== "undefined") {
    localStorage.removeItem("somnus_active_user");
    localStorage.removeItem("somnus_user_email");
    localStorage.removeItem("somnus_user_role");
    sessionStorage.clear();
  }
}

export async function getStoredConversations(userEmailParam?: string): Promise<Conversation[]> {
  const userKey = (userEmailParam || getCurrentUserKey()).toLowerCase();
  if (typeof window === "undefined") return [];

  // 1. Try Supabase Cloud Database First
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from("conversations")
        .select("id, title, created_at")
        .order("created_at", { ascending: false });

      if (!error && data && data.length > 0) {
        localStorage.setItem(`${STORAGE_KEYS.CONVERSATIONS}_${userKey}`, JSON.stringify(data));
        return data;
      }
    } catch (e) {
      console.warn("Supabase fetch conversations notice:", e);
    }
  }

  // 2. Fallback to LocalStorage
  const local = localStorage.getItem(`${STORAGE_KEYS.CONVERSATIONS}_${userKey}`);
  if (local) {
    try {
      return JSON.parse(local);
    } catch (e) {}
  }

  return [];
}

export async function saveConversation(conv: Conversation, userEmailParam?: string): Promise<string> {
  const userKey = (userEmailParam || getCurrentUserKey()).toLowerCase();

  // 1. Save to LocalStorage for instant UI response
  if (typeof window !== "undefined") {
    const list = await getStoredConversations(userKey);
    const index = list.findIndex((c) => c.id === conv.id);
    if (index >= 0) {
      list[index] = conv;
    } else {
      list.unshift(conv);
    }
    localStorage.setItem(`${STORAGE_KEYS.CONVERSATIONS}_${userKey}`, JSON.stringify(list));
  }

  // 2. Persist to Supabase Database
  if (isSupabaseConfigured && supabase) {
    try {
      const isValidUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(conv.id);
      const payload: any = {
        title: conv.title || "Clinical Consultation",
        updated_at: new Date().toISOString()
      };
      if (isValidUUID) {
        payload.id = conv.id;
      }

      const { data, error } = await supabase
        .from("conversations")
        .upsert([payload])
        .select();

      if (!error && data && data[0]?.id) {
        return data[0].id;
      }
    } catch (e) {
      console.warn("Supabase save conversation notice:", e);
    }
  }

  return conv.id;
}

export async function getStoredMessages(conversationId: string, userEmailParam?: string): Promise<Message[]> {
  const userKey = (userEmailParam || getCurrentUserKey()).toLowerCase();
  if (typeof window === "undefined") return [];

  // 1. Try Supabase Cloud Database First
  if (isSupabaseConfigured && supabase) {
    try {
      const isValidUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(conversationId);
      if (isValidUUID) {
        const { data, error } = await supabase
          .from("messages")
          .select("id, conversation_id, sender, content, evidence, created_at")
          .eq("conversation_id", conversationId)
          .order("created_at", { ascending: true });

        if (!error && data && data.length > 0) {
          const mapped: Message[] = data.map((m: any) => ({
            id: m.id,
            conversation_id: m.conversation_id,
            sender: m.sender,
            content: m.content,
            text: m.content,
            evidence: m.evidence || [],
            created_at: m.created_at
          }));
          localStorage.setItem(`${STORAGE_KEYS.MESSAGES}_${userKey}_${conversationId}`, JSON.stringify(mapped));
          return mapped;
        }
      }
    } catch (e) {
      console.warn("Supabase fetch messages notice:", e);
    }
  }

  // 2. Fallback to LocalStorage
  const local = localStorage.getItem(`${STORAGE_KEYS.MESSAGES}_${userKey}_${conversationId}`);
  if (local) {
    try {
      return JSON.parse(local);
    } catch (e) {}
  }

  return [];
}

export async function saveStoredMessage(msg: Message, userEmailParam?: string): Promise<void> {
  const userKey = (userEmailParam || getCurrentUserKey()).toLowerCase();
  const convId = msg.conversation_id || "default";

  // 1. LocalStorage
  if (typeof window !== "undefined") {
    const list = await getStoredMessages(convId, userKey);
    list.push(msg);
    localStorage.setItem(`${STORAGE_KEYS.MESSAGES}_${userKey}_${convId}`, JSON.stringify(list));
  }

  // 2. Supabase Cloud Database
  if (isSupabaseConfigured && supabase) {
    try {
      const isValidUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(convId);
      if (isValidUUID) {
        await supabase.from("messages").insert([
          {
            conversation_id: convId,
            sender: msg.sender,
            content: msg.content || msg.text || "",
            evidence: msg.evidence || [],
          }
        ]);
      }
    } catch (e) {
      console.warn("Supabase message insert notice:", e);
    }
  }
}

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

// Aliases for PatientFilesModal
export const getStoredSleepLogs = getStoredPatientSleepLogs;
export const saveStoredSleepLog = saveStoredPatientSleepLog;

export async function saveWearableSleepLog(wearableData: any): Promise<void> {
  const userKey = getCurrentUserKey();

  if (isSupabaseConfigured && supabase) {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      await supabase.from("wearable_sleep_logs").insert([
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
      ]);
    } catch (e) {
      console.warn("Supabase wearable log insert notice:", e);
    }
  }
}


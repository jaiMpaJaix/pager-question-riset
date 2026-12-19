import { createClient } from "@supabase/supabase-js";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import {
  getDefaultSurveySiteConfig,
  mergeWithDefaultConfig,
  type AiContextConfig,
  type LandingConfig,
  type SurveySiteConfig,
} from "./survey-config";
import type { SurveyQuestion } from "./survey-questions";
import type { SurveyResponseRecord, SurveySubmitPayload } from "./validation";

export type StorageBackend = "supabase" | "local-dev" | "unconfigured";

const LOCAL_DB_PATH = path.join(process.cwd(), "data", "local-responses.json");
const LOCAL_SETTINGS_PATH = path.join(
  process.cwd(),
  "data",
  "local-settings.json"
);

function isValidSupabaseUrl(url: string | undefined): url is string {
  if (!url) return false;
  return /^https?:\/\/.+/.test(url.trim()) && !url.includes("YOUR_PROJECT_REF");
}

function getSupabaseServerKey(): string | undefined {
  const secretKey = process.env.SUPABASE_SECRET_KEY?.trim();
  if (secretKey && secretKey.length > 10 && !secretKey.includes("your-supabase")) {
    return secretKey;
  }
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (
    serviceRoleKey &&
    serviceRoleKey.length > 10 &&
    !serviceRoleKey.includes("your-supabase")
  ) {
    return serviceRoleKey;
  }
  return undefined;
}

export function getStorageBackend(): StorageBackend {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = getSupabaseServerKey();
  if (isValidSupabaseUrl(url) && key) {
    return "supabase";
  }
  if (process.env.USE_LOCAL_DEV_DB === "true") {
    return "local-dev";
  }
  return "unconfigured";
}

function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = getSupabaseServerKey();
  if (!isValidSupabaseUrl(url) || !key) {
    throw new Error(
      "Kredensial Supabase belum diatur. Isi NEXT_PUBLIC_SUPABASE_URL dan SUPABASE_SECRET_KEY (atau SUPABASE_SERVICE_ROLE_KEY) di .env.local."
    );
  }
  return createClient(url.trim(), key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

async function readLocalResponses(): Promise<SurveyResponseRecord[]> {
  try {
    const raw = await readFile(LOCAL_DB_PATH, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SurveyResponseRecord[]) : [];
  } catch {
    return [];
  }
}

async function writeLocalResponses(rows: SurveyResponseRecord[]): Promise<void> {
  await mkdir(path.dirname(LOCAL_DB_PATH), { recursive: true });
  await writeFile(LOCAL_DB_PATH, JSON.stringify(rows, null, 2), "utf8");
}

function normalizeRow(row: Record<string, unknown>): SurveyResponseRecord {
  const toStringArray = (val: unknown): string[] => {
    if (Array.isArray(val)) return val.map(String);
    if (typeof val === "string") {
      try {
        const parsed = JSON.parse(val);
        return Array.isArray(parsed) ? parsed.map(String) : [val];
      } catch {
        return [val];
      }
    }
    return [];
  };

  return {
    id: String(row.id),
    created_at: String(row.created_at),
    duration_seconds: Number(row.duration_seconds ?? 0),
    consent_agreed: Boolean(row.consent_agreed) as true,
    q2_initial: String(row.q2_initial ?? ""),
    q3_age_range: String(row.q3_age_range ?? ""),
    q4_status: String(row.q4_status ?? ""),
    q5_shopping_freq: String(row.q5_shopping_freq ?? ""),
    q6_compare_freq: Number(row.q6_compare_freq ?? 1),
    q7_compare_time: String(row.q7_compare_time ?? ""),
    q8_pain_points: toStringArray(row.q8_pain_points),
    q9_current_tools: toStringArray(row.q9_current_tools),
    q10_regret_freq: Number(row.q10_regret_freq ?? 1),
    q11_ai_tasks: toStringArray(row.q11_ai_tasks),
    q12_hitl_level: String(row.q12_hitl_level ?? ""),
    q13_privacy_concerns: toStringArray(row.q13_privacy_concerns),
    q14_trust_guarantee: String(row.q14_trust_guarantee ?? ""),
    q15_business_model: String(row.q15_business_model ?? ""),
    q16_wtp_price: String(row.q16_wtp_price ?? ""),
    q17_monthly_spend: String(row.q17_monthly_spend ?? ""),
    q18_adoption_score: Number(row.q18_adoption_score ?? 1),
    q19_open_feedback:
      row.q19_open_feedback === null || row.q19_open_feedback === undefined
        ? null
        : String(row.q19_open_feedback),
  };
}

export async function insertSurveyResponse(
  payload: SurveySubmitPayload
): Promise<SurveyResponseRecord> {
  const backend = getStorageBackend();

  if (backend === "supabase") {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("survey_responses")
      .insert(payload)
      .select("*")
      .single();

    if (error || !data) {
      throw new Error(error?.message || "Gagal menyimpan jawaban ke Supabase.");
    }
    return normalizeRow(data as Record<string, unknown>);
  }

  if (backend === "local-dev") {
    const record: SurveyResponseRecord = {
      id: crypto.randomUUID(),
      created_at: new Date().toISOString(),
      ...payload,
    };
    const existing = await readLocalResponses();
    existing.unshift(record);
    await writeLocalResponses(existing);
    return record;
  }

  throw new Error(
    "Database Supabase belum dikonfigurasi. Lengkapi .env.local dengan NEXT_PUBLIC_SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY."
  );
}

export async function listSurveyResponses(filters?: {
  segment?: string;
  search?: string;
}): Promise<SurveyResponseRecord[]> {
  const backend = getStorageBackend();
  let rows: SurveyResponseRecord[] = [];

  if (backend === "supabase") {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("survey_responses")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      throw new Error(error.message || "Gagal mengambil data responden dari Supabase.");
    }
    rows = (data || []).map((r) => normalizeRow(r as Record<string, unknown>));
  } else if (backend === "local-dev") {
    rows = (await readLocalResponses()).sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  } else {
    throw new Error(
      "Database Supabase belum dikonfigurasi. Lengkapi .env.local dengan NEXT_PUBLIC_SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY."
    );
  }

  const segment = filters?.segment?.trim();
  const search = filters?.search?.trim().toLowerCase();

  return rows.filter((row) => {
    if (segment && segment !== "ALL" && row.q4_status !== segment) {
      return false;
    }
    if (search) {
      const haystack = [
        row.id,
        row.q2_initial,
        row.q3_age_range,
        row.q4_status,
        row.q12_hitl_level,
        row.q15_business_model,
        row.q16_wtp_price,
        row.q19_open_feedback || "",
        ...row.q8_pain_points,
        ...row.q11_ai_tasks,
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(search)) {
        return false;
      }
    }
    return true;
  });
}

export async function deleteSurveyResponseById(id: string): Promise<boolean> {
  const backend = getStorageBackend();

  if (backend === "supabase") {
    const supabase = getSupabaseAdmin();
    const { error, count } = await supabase
      .from("survey_responses")
      .delete({ count: "exact" })
      .eq("id", id);

    if (error) {
      throw new Error(error.message || "Gagal menghapus data di Supabase.");
    }
    return (count ?? 1) > 0;
  }

  if (backend === "local-dev") {
    const rows = await readLocalResponses();
    const next = rows.filter((r) => r.id !== id);
    if (next.length === rows.length) return false;
    await writeLocalResponses(next);
    return true;
  }

  throw new Error("Database Supabase belum dikonfigurasi.");
}

async function readLocalSettingsRow(): Promise<Record<string, unknown> | null> {
  try {
    const raw = await readFile(LOCAL_SETTINGS_PATH, "utf8");
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object"
      ? (parsed as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

async function writeLocalSettingsRow(
  row: Record<string, unknown>
): Promise<void> {
  await mkdir(path.dirname(LOCAL_SETTINGS_PATH), { recursive: true });
  await writeFile(LOCAL_SETTINGS_PATH, JSON.stringify(row, null, 2), "utf8");
}

export async function getSurveySiteConfig(): Promise<SurveySiteConfig> {
  const backend = getStorageBackend();

  if (backend === "supabase") {
    try {
      const supabase = getSupabaseAdmin();
      const { data, error } = await supabase
        .from("survey_settings")
        .select("*")
        .eq("id", "default")
        .maybeSingle();

      if (error || !data) {
        return getDefaultSurveySiteConfig();
      }
      return mergeWithDefaultConfig(data as Record<string, unknown>);
    } catch {
      return getDefaultSurveySiteConfig();
    }
  }

  if (backend === "local-dev") {
    const row = await readLocalSettingsRow();
    return row ? mergeWithDefaultConfig(row) : getDefaultSurveySiteConfig();
  }

  return getDefaultSurveySiteConfig();
}

export async function updateSurveySiteConfig(patch: {
  targetRespondents?: number;
  landing?: LandingConfig;
  aiContext?: AiContextConfig;
  questions?: SurveyQuestion[];
}): Promise<SurveySiteConfig> {
  const backend = getStorageBackend();
  const current = await getSurveySiteConfig();
  const nowIso = new Date().toISOString();

  const merged = mergeWithDefaultConfig({
    target_respondents: patch.targetRespondents ?? current.targetRespondents,
    landing_config: patch.landing ?? current.landing,
    ai_context_config: patch.aiContext ?? current.aiContext,
    questions_config: patch.questions ?? current.questions,
    updated_at: nowIso,
  });

  const dbRow = {
    id: "default",
    target_respondents: merged.targetRespondents,
    landing_config: merged.landing,
    ai_context_config: merged.aiContext,
    questions_config: merged.questions,
    updated_at: nowIso,
  };

  if (backend === "supabase") {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("survey_settings")
      .upsert(dbRow, { onConflict: "id" })
      .select("*")
      .single();

    if (error || !data) {
      throw new Error(
        error?.message || "Gagal menyimpan pengaturan survei ke Supabase."
      );
    }
    return mergeWithDefaultConfig(data as Record<string, unknown>);
  }

  if (backend === "local-dev") {
    await writeLocalSettingsRow(dbRow);
    return merged;
  }

  throw new Error("Database Supabase belum dikonfigurasi.");
}

export async function resetSurveySiteConfig(
  scope: "all" | "landing" | "questions" = "all"
): Promise<SurveySiteConfig> {
  const defaults = getDefaultSurveySiteConfig();
  if (scope === "landing") {
    return updateSurveySiteConfig({ landing: defaults.landing });
  }
  if (scope === "questions") {
    return updateSurveySiteConfig({
      aiContext: defaults.aiContext,
      questions: defaults.questions,
    });
  }
  return updateSurveySiteConfig({
    targetRespondents: defaults.targetRespondents,
    landing: defaults.landing,
    aiContext: defaults.aiContext,
    questions: defaults.questions,
  });
}

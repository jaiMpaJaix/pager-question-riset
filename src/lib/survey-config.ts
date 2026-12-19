import { z } from "zod";
import {
  CONSENT_STATEMENT,
  SURVEY_QUESTIONS,
  type SurveyQuestion,
} from "./survey-questions";

export interface LandingConfig {
  heroTitle: string;
  heroSubtitle: string;
  heroDescription: string;
  estimatedTimeLabel: string;
  privacyBadgeLabel: string;
  mascotWelcomeSpeech: string;
  mascotReadySpeech: string;
  consentCardTitle: string;
  consentCardDescription: string;
  consentStatement: string;
  startButtonLabel: string;
  footerLeftText: string;
  footerRightText: string;
}

export interface AiContextPoint {
  title: string;
  description: string;
}

export interface AiContextConfig {
  badgeLabel: string;
  title: string;
  description: string;
  mascotSpeech: string;
  continueButtonLabel: string;
  points: AiContextPoint[];
}

export interface SurveySiteConfig {
  targetRespondents: number;
  landing: LandingConfig;
  aiContext: AiContextConfig;
  questions: SurveyQuestion[];
  updatedAt: string;
}

export const DEFAULT_LANDING_CONFIG: LandingConfig = {
  heroTitle: "PAGER",
  heroSubtitle:
    "Survei Kebiasaan Membandingkan Harga & Kebutuhan Asisten Belanja Pintar",
  heroDescription:
    "Bantu tim riset PAGER memahami kendala saat membandingkan harga antar toko online, batas kendali Agen AI yang membuatmu nyaman, serta skema layanan yang paling wajar bagi pembeli di Indonesia.",
  estimatedTimeLabel: "3-5 MENIT",
  privacyBadgeLabel: "ANONIM",
  mascotWelcomeSpeech:
    "Halo! Aku PAGER Bot. Isi survei ini sekitar 3 sampai 5 menit, satu pertanyaan per layar agar santai.",
  mascotReadySpeech:
    "Sip! Persetujuan sudah dicentang. Klik MULAI SURVEI untuk masuk ke pertanyaan pertama.",
  consentCardTitle: "Jaminan Anonimitas & Tujuan Riset",
  consentCardDescription:
    "Survei ini tidak mengumpulkan nama lengkap, nomor telepon, ataupun data akun e-commerce Anda. Jawaban dianalisis secara agregat untuk validasi produk dan penyusunan laporan riset PAGER.",
  consentStatement: CONSENT_STATEMENT,
  startButtonLabel: "MULAI SURVEI",
  footerLeftText:
    "PAGER (Price Aggregator): Riset Validasi Pasar & Asisten Belanja Pintar",
  footerRightText:
    "Seluruh jawaban direkam secara anonim untuk kebutuhan riset.",
};

export const DEFAULT_AI_CONTEXT_CONFIG: AiContextConfig = {
  badgeLabel: "KENALI AGEN AI PAGER",
  title: "Apa itu Agen AI PAGER?",
  description:
    "Sebelum menjawab Pertanyaan 11 sampai 14, bayangkan PAGER bekerja sebagai asisten belanja otomatis lintas marketplace dengan tiga peran utama:",
  mascotSpeech:
    "Sebentar! Kenali dulu cara kerja Agen AI PAGER sebelum menjawab Bagian 3.",
  continueButtonLabel: "LANJUT KE BAGIAN 3",
  points: [
    {
      title: "Hitung Total Bersih",
      description:
        "Membandingkan harga barang plus ongkir, biaya layanan, dan kombinasi voucher secara otomatis.",
    },
    {
      title: "Pantau Harga 24/7",
      description:
        "Memantau produk incaran terus-menerus dan memberi kabar saat harga turun menyentuh target anggaranmu.",
    },
    {
      title: "Kendali di Tanganmu",
      description:
        "Kamu bebas mengatur apakah Agen AI cukup memberi rekomendasi, menyiapkan keranjang, atau menunggu konfirmasi bayarmu.",
    },
  ],
};

export function getDefaultSurveySiteConfig(): SurveySiteConfig {
  const envTarget = Number(process.env.TARGET_RESPONDENTS || 50);
  const targetRespondents =
    Number.isFinite(envTarget) && envTarget >= 1 ? Math.round(envTarget) : 50;

  return {
    targetRespondents,
    landing: { ...DEFAULT_LANDING_CONFIG },
    aiContext: {
      ...DEFAULT_AI_CONTEXT_CONFIG,
      points: DEFAULT_AI_CONTEXT_CONFIG.points.map((p) => ({ ...p })),
    },
    questions: SURVEY_QUESTIONS.map((q) => ({
      ...q,
      options: q.options ? [...q.options] : undefined,
    })),
    updatedAt: new Date(0).toISOString(),
  };
}

export const landingConfigSchema = z.object({
  heroTitle: z.string().trim().min(1, "Judul utama wajib diisi.").max(80),
  heroSubtitle: z.string().trim().min(1, "Subjudul wajib diisi.").max(220),
  heroDescription: z.string().trim().min(1, "Deskripsi pembuka wajib diisi.").max(800),
  estimatedTimeLabel: z.string().trim().min(1).max(40),
  privacyBadgeLabel: z.string().trim().min(1).max(40),
  mascotWelcomeSpeech: z.string().trim().min(1).max(300),
  mascotReadySpeech: z.string().trim().min(1).max(300),
  consentCardTitle: z.string().trim().min(1).max(120),
  consentCardDescription: z.string().trim().min(1).max(600),
  consentStatement: z.string().trim().min(10, "Pernyataan persetujuan terlalu singkat.").max(600),
  startButtonLabel: z.string().trim().min(1).max(40),
  footerLeftText: z.string().trim().min(1).max(200),
  footerRightText: z.string().trim().min(1).max(200),
});

export const aiContextConfigSchema = z.object({
  badgeLabel: z.string().trim().min(1).max(60),
  title: z.string().trim().min(1).max(120),
  description: z.string().trim().min(1).max(500),
  mascotSpeech: z.string().trim().min(1).max(240),
  continueButtonLabel: z.string().trim().min(1).max(50),
  points: z
    .array(
      z.object({
        title: z.string().trim().min(1).max(80),
        description: z.string().trim().min(1).max(260),
      })
    )
    .min(1)
    .max(5),
});

export const surveyQuestionSchema = z.object({
  number: z.number().int().min(1).max(19),
  id: z.string().trim().min(1),
  sectionIndex: z.number().int().min(0).max(5),
  sectionCode: z.string().trim().min(1).max(40),
  sectionTitle: z.string().trim().min(1).max(100),
  question: z.string().trim().min(3, "Teks pertanyaan wajib diisi.").max(400),
  type: z.enum([
    "consent_checkbox",
    "short_text",
    "single_choice",
    "multiple_choice",
    "linear_scale",
    "paragraph",
  ]),
  required: z.boolean(),
  helperText: z.string().trim().max(400).optional(),
  placeholder: z.string().trim().max(200).optional(),
  options: z.array(z.string().trim().min(1).max(250)).optional(),
  allowOther: z.boolean().optional(),
  maxSelect: z.number().int().min(1).max(10).optional().nullable(),
  scaleMin: z.number().int().min(1).max(5).optional(),
  scaleMax: z.number().int().min(1).max(5).optional(),
  scaleMinLabel: z.string().trim().max(80).optional(),
  scaleMaxLabel: z.string().trim().max(80).optional(),
  mascotMood: z.enum(["idle", "thinking", "happy", "celebrate"]),
  mascotSpeech: z.string().trim().max(260).optional(),
});

export const surveySettingsUpdateSchema = z.object({
  targetRespondents: z.coerce
    .number()
    .int()
    .min(1, "Target responden minimal 1.")
    .max(100000, "Target responden maksimal 100.000.")
    .optional(),
  landing: landingConfigSchema.optional(),
  aiContext: aiContextConfigSchema.optional(),
  questions: z.array(surveyQuestionSchema).length(19).optional(),
});

export function mergeWithDefaultConfig(raw: {
  target_respondents?: unknown;
  landing_config?: unknown;
  ai_context_config?: unknown;
  questions_config?: unknown;
  updated_at?: unknown;
}): SurveySiteConfig {
  const defaults = getDefaultSurveySiteConfig();

  const targetNum = Number(raw.target_respondents);
  const targetRespondents =
    Number.isInteger(targetNum) && targetNum >= 1 && targetNum <= 100000
      ? targetNum
      : defaults.targetRespondents;

  const landingParsed = landingConfigSchema.safeParse({
    ...defaults.landing,
    ...(raw.landing_config && typeof raw.landing_config === "object"
      ? (raw.landing_config as Record<string, unknown>)
      : {}),
  });

  const aiParsed = aiContextConfigSchema.safeParse({
    ...defaults.aiContext,
    ...(raw.ai_context_config && typeof raw.ai_context_config === "object"
      ? (raw.ai_context_config as Record<string, unknown>)
      : {}),
  });

  let questions = defaults.questions;
  if (Array.isArray(raw.questions_config) && raw.questions_config.length === 19) {
    // Merge by question id/number so fixed DB column mappings stay intact
    const byId = new Map<string, Record<string, unknown>>();
    for (const item of raw.questions_config) {
      if (item && typeof item === "object" && "id" in item) {
        byId.set(String((item as { id: unknown }).id), item as Record<string, unknown>);
      }
    }

    questions = defaults.questions.map((defQ) => {
      const custom = byId.get(defQ.id);
      if (!custom) return defQ;
      const merged = {
        ...defQ,
        ...custom,
        // Preserve fixed column id, question number, and input type for DB compatibility
        id: defQ.id,
        number: defQ.number,
        type: defQ.type,
        sectionIndex: defQ.sectionIndex,
        required: defQ.number === 1 ? true : Boolean(custom.required ?? defQ.required),
      };
      const parsed = surveyQuestionSchema.safeParse(merged);
      if (!parsed.success) return defQ;
      const clean = parsed.data;
      return {
        ...clean,
        maxSelect: clean.maxSelect ?? undefined,
      };
    });
  }

  return {
    targetRespondents,
    landing: landingParsed.success ? landingParsed.data : defaults.landing,
    aiContext: aiParsed.success ? aiParsed.data : defaults.aiContext,
    questions,
    updatedAt:
      typeof raw.updated_at === "string" ? raw.updated_at : defaults.updatedAt,
  };
}

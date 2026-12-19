import { z } from "zod";

const nonEmptyTrimmed = (max: number, label: string) =>
  z
    .string()
    .trim()
    .min(1, `${label} wajib diisi.`)
    .max(max, `${label} maksimal ${max} karakter.`);

const stringArrayMin1 = (label: string, maxItems?: number) => {
  const base = z
    .array(z.string().trim().min(1).max(200))
    .min(1, `Pilih minimal satu jawaban untuk ${label}.`);
  return maxItems
    ? base.max(maxItems, `Maksimal ${maxItems} pilihan untuk ${label}.`)
    : base;
};

export function buildSurveySubmitSchema(options?: {
  q8MaxSelect?: number;
  q11MaxSelect?: number;
}) {
  const q8Max = options?.q8MaxSelect ?? 3;
  const q11Max = options?.q11MaxSelect ?? 3;

  return z.object({
    duration_seconds: z.coerce.number().int().min(0).max(86400),
    consent_agreed: z.literal(true, {
      errorMap: () => ({
        message: "Persetujuan anonimitas wajib dicentang sebelum mengirim survei.",
      }),
    }),
    q2_initial: nonEmptyTrimmed(100, "Inisial atau nama panggilan"),
    q3_age_range: nonEmptyTrimmed(50, "Rentang usia"),
    q4_status: nonEmptyTrimmed(100, "Status atau aktivitas utama"),
    q5_shopping_freq: nonEmptyTrimmed(50, "Frekuensi belanja online"),
    q6_compare_freq: z.coerce.number().int().min(1).max(5),
    q7_compare_time: nonEmptyTrimmed(50, "Rata-rata waktu membandingkan harga"),
    q8_pain_points: stringArrayMin1("kendala membandingkan harga", q8Max),
    q9_current_tools: stringArrayMin1("cara membandingkan harga"),
    q10_regret_freq: z.coerce.number().int().min(1).max(5),
    q11_ai_tasks: stringArrayMin1("tugas otomatis Agen AI", q11Max),
    q12_hitl_level: nonEmptyTrimmed(150, "Tingkat kendali persetujuan"),
    q13_privacy_concerns: stringArrayMin1("kekhawatiran keamanan dan privasi"),
    q14_trust_guarantee: nonEmptyTrimmed(150, "Langkah jaminan kepercayaan"),
    q15_business_model: nonEmptyTrimmed(150, "Model layanan"),
    q16_wtp_price: nonEmptyTrimmed(100, "Biaya langganan wajar"),
    q17_monthly_spend: nonEmptyTrimmed(100, "Rata-rata belanja bulanan"),
    q18_adoption_score: z.coerce.number().int().min(1).max(5),
    q19_open_feedback: z
      .string()
      .trim()
      .max(2000, "Masukan terbuka maksimal 2000 karakter.")
      .optional()
      .nullable()
      .transform((v) => (v && v.length > 0 ? v : null)),
  });
}

export const surveySubmitSchema = buildSurveySubmitSchema();

export type SurveySubmitPayload = z.infer<typeof surveySubmitSchema>;

export interface SurveyResponseRecord extends SurveySubmitPayload {
  id: string;
  created_at: string;
}

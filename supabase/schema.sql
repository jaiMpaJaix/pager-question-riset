-- PAGER Survey Database Schema (Supabase PostgreSQL)
-- Jalankan di Supabase SQL Editor untuk membuat tabel survey_responses dan survey_settings.

CREATE TABLE IF NOT EXISTS public.survey_responses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  duration_seconds INTEGER NOT NULL CHECK (duration_seconds >= 0 AND duration_seconds <= 86400),
  consent_agreed BOOLEAN NOT NULL DEFAULT TRUE CHECK (consent_agreed = TRUE),

  -- Bagian 1: Profil Responden
  q2_initial TEXT NOT NULL CHECK (char_length(q2_initial) BETWEEN 1 AND 100),
  q3_age_range TEXT NOT NULL CHECK (char_length(q3_age_range) BETWEEN 1 AND 50),
  q4_status TEXT NOT NULL CHECK (char_length(q4_status) BETWEEN 1 AND 100),
  q5_shopping_freq TEXT NOT NULL CHECK (char_length(q5_shopping_freq) BETWEEN 1 AND 50),

  -- Bagian 2: Masalah & Kebiasaan Banding Harga
  q6_compare_freq SMALLINT NOT NULL CHECK (q6_compare_freq BETWEEN 1 AND 5),
  q7_compare_time TEXT NOT NULL CHECK (char_length(q7_compare_time) BETWEEN 1 AND 50),
  q8_pain_points JSONB NOT NULL CHECK (jsonb_typeof(q8_pain_points) = 'array' AND jsonb_array_length(q8_pain_points) BETWEEN 1 AND 3),
  q9_current_tools JSONB NOT NULL CHECK (jsonb_typeof(q9_current_tools) = 'array' AND jsonb_array_length(q9_current_tools) >= 1),
  q10_regret_freq SMALLINT NOT NULL CHECK (q10_regret_freq BETWEEN 1 AND 5),

  -- Bagian 3: Agen AI & Human-in-the-Loop
  q11_ai_tasks JSONB NOT NULL CHECK (jsonb_typeof(q11_ai_tasks) = 'array' AND jsonb_array_length(q11_ai_tasks) BETWEEN 1 AND 3),
  q12_hitl_level TEXT NOT NULL CHECK (char_length(q12_hitl_level) BETWEEN 1 AND 150),
  q13_privacy_concerns JSONB NOT NULL CHECK (jsonb_typeof(q13_privacy_concerns) = 'array' AND jsonb_array_length(q13_privacy_concerns) >= 1),
  q14_trust_guarantee TEXT NOT NULL CHECK (char_length(q14_trust_guarantee) BETWEEN 1 AND 150),

  -- Bagian 4: Model Bisnis & Willingness to Pay (WTP)
  q15_business_model TEXT NOT NULL CHECK (char_length(q15_business_model) BETWEEN 1 AND 150),
  q16_wtp_price TEXT NOT NULL CHECK (char_length(q16_wtp_price) BETWEEN 1 AND 100),
  q17_monthly_spend TEXT NOT NULL CHECK (char_length(q17_monthly_spend) BETWEEN 1 AND 100),

  -- Bagian 5: Adopsi & Masukan Kualitatif
  q18_adoption_score SMALLINT NOT NULL CHECK (q18_adoption_score BETWEEN 1 AND 5),
  q19_open_feedback TEXT CHECK (q19_open_feedback IS NULL OR char_length(q19_open_feedback) <= 2000)
);

CREATE INDEX IF NOT EXISTS idx_survey_responses_created_at
  ON public.survey_responses (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_survey_responses_q4_status
  ON public.survey_responses (q4_status);

ALTER TABLE public.survey_responses ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.survey_responses FROM anon, authenticated;
GRANT ALL ON TABLE public.survey_responses TO service_role;

CREATE TABLE IF NOT EXISTS public.survey_settings (
  id TEXT PRIMARY KEY DEFAULT 'default' CHECK (id = 'default'),
  target_respondents INTEGER NOT NULL DEFAULT 50 CHECK (target_respondents >= 1 AND target_respondents <= 100000),
  landing_config JSONB NOT NULL DEFAULT '{}'::jsonb,
  ai_context_config JSONB NOT NULL DEFAULT '{}'::jsonb,
  questions_config JSONB NOT NULL DEFAULT '[]'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.survey_settings ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.survey_settings FROM anon, authenticated;
GRANT ALL ON TABLE public.survey_settings TO service_role;

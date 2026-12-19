import { WTP_FREE_OPTION } from "./survey-questions";
import type { SurveyResponseRecord } from "./validation";

export interface DistributionItem {
  label: string;
  count: number;
  percentage: number;
}

export interface RespondentNameEntry {
  id: string;
  initial: string;
  status: string;
  adoptionScore: number;
  createdAt: string;
}

export interface AdminStatsPayload {
  storageBackend: string;
  targetRespondents: number;
  totalRespondents: number;
  avgDurationSeconds: number;
  highAdoptionCount: number;
  highAdoptionPercent: number;
  wtpCount: number;
  wtpPercent: number;
  scaleAverages: {
    q6CompareFreq: number;
    q10RegretFreq: number;
    q18AdoptionScore: number;
  };
  distributions: {
    q3AgeRange: DistributionItem[];
    q4Status: DistributionItem[];
    q8PainPoints: DistributionItem[];
    q11AiTasks: DistributionItem[];
    q12HitlLevel: DistributionItem[];
    q15BusinessModel: DistributionItem[];
    q16WtpPrice: DistributionItem[];
    q17MonthlySpend: DistributionItem[];
  };
  respondentNames: RespondentNameEntry[];
  feedbackCount: number;
}

function buildSingleDistribution(
  values: string[],
  total: number
): DistributionItem[] {
  const counts = new Map<string, number>();
  for (const raw of values) {
    const label = raw.trim() || "Tidak diketahui";
    counts.set(label, (counts.get(label) || 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([label, count]) => ({
      label,
      count,
      percentage: total > 0 ? Math.round((count / total) * 1000) / 10 : 0,
    }))
    .sort((a, b) => b.count - a.count);
}

function buildMultiDistribution(
  lists: string[][],
  totalRespondents: number
): DistributionItem[] {
  const counts = new Map<string, number>();
  for (const list of lists) {
    for (const raw of list) {
      const label = raw.trim();
      if (!label) continue;
      counts.set(label, (counts.get(label) || 0) + 1);
    }
  }
  return Array.from(counts.entries())
    .map(([label, count]) => ({
      label,
      count,
      percentage:
        totalRespondents > 0
          ? Math.round((count / totalRespondents) * 1000) / 10
          : 0,
    }))
    .sort((a, b) => b.count - a.count);
}

function average(nums: number[]): number {
  if (nums.length === 0) return 0;
  const sum = nums.reduce((acc, n) => acc + n, 0);
  return Math.round((sum / nums.length) * 100) / 100;
}

export function computeAdminStats(
  rows: SurveyResponseRecord[],
  storageBackend: string,
  configuredTarget?: number
): AdminStatsPayload {
  const total = rows.length;
  const targetRespondents = Math.max(
    1,
    Number(configuredTarget ?? process.env.TARGET_RESPONDENTS ?? 50)
  );

  const avgDurationSeconds =
    total > 0
      ? Math.round(
          rows.reduce((sum, r) => sum + r.duration_seconds, 0) / total
        )
      : 0;

  const highAdoptionCount = rows.filter((r) => r.q18_adoption_score >= 4).length;
  const highAdoptionPercent =
    total > 0 ? Math.round((highAdoptionCount / total) * 1000) / 10 : 0;

  const wtpCount = rows.filter(
    (r) => r.q16_wtp_price.trim() !== WTP_FREE_OPTION
  ).length;
  const wtpPercent = total > 0 ? Math.round((wtpCount / total) * 1000) / 10 : 0;

  const feedbackCount = rows.filter(
    (r) => r.q19_open_feedback && r.q19_open_feedback.trim().length > 0
  ).length;

  return {
    storageBackend,
    targetRespondents,
    totalRespondents: total,
    avgDurationSeconds,
    highAdoptionCount,
    highAdoptionPercent,
    wtpCount,
    wtpPercent,
    scaleAverages: {
      q6CompareFreq: average(rows.map((r) => r.q6_compare_freq)),
      q10RegretFreq: average(rows.map((r) => r.q10_regret_freq)),
      q18AdoptionScore: average(rows.map((r) => r.q18_adoption_score)),
    },
    distributions: {
      q3AgeRange: buildSingleDistribution(
        rows.map((r) => r.q3_age_range),
        total
      ),
      q4Status: buildSingleDistribution(
        rows.map((r) => r.q4_status),
        total
      ),
      q8PainPoints: buildMultiDistribution(
        rows.map((r) => r.q8_pain_points),
        total
      ),
      q11AiTasks: buildMultiDistribution(
        rows.map((r) => r.q11_ai_tasks),
        total
      ),
      q12HitlLevel: buildSingleDistribution(
        rows.map((r) => r.q12_hitl_level),
        total
      ),
      q15BusinessModel: buildSingleDistribution(
        rows.map((r) => r.q15_business_model),
        total
      ),
      q16WtpPrice: buildSingleDistribution(
        rows.map((r) => r.q16_wtp_price),
        total
      ),
      q17MonthlySpend: buildSingleDistribution(
        rows.map((r) => r.q17_monthly_spend),
        total
      ),
    },
    respondentNames: rows.map((r) => ({
      id: r.id,
      initial: r.q2_initial,
      status: r.q4_status,
      adoptionScore: r.q18_adoption_score,
      createdAt: r.created_at,
    })),
    feedbackCount,
  };
}

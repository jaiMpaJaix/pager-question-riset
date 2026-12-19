export const DRAFT_STORAGE_KEY = "pager_survey_draft_v1";
export const COMPLETION_STORAGE_KEY = "pager_survey_completed_v1";

export interface SurveyDraftState {
  consentAgreed: boolean;
  startedAt: number;
  currentStepIndex: number; // 0..18 where index 9 is AI Context Screen before Q11
  answers: Record<string, string | string[] | number>;
  otherTexts: Record<string, string>;
}

export interface CompletionSummary {
  id: string;
  initial: string;
  durationSeconds: number;
  submittedAt: string;
}

export function loadDraft(): SurveyDraftState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SurveyDraftState>;
    if (typeof parsed !== "object" || parsed === null) return null;
    return {
      consentAgreed: Boolean(parsed.consentAgreed),
      startedAt:
        typeof parsed.startedAt === "number" ? parsed.startedAt : Date.now(),
      currentStepIndex:
        typeof parsed.currentStepIndex === "number"
          ? parsed.currentStepIndex
          : 0,
      answers:
        parsed.answers && typeof parsed.answers === "object"
          ? parsed.answers
          : {},
      otherTexts:
        parsed.otherTexts && typeof parsed.otherTexts === "object"
          ? parsed.otherTexts
          : {},
    };
  } catch {
    return null;
  }
}

export function saveDraft(draft: SurveyDraftState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
  } catch {
    // Ignore storage quota issues
  }
}

export function clearDraft(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(DRAFT_STORAGE_KEY);
  } catch {
    // Ignore
  }
}

export function saveCompletion(summary: CompletionSummary): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(
      COMPLETION_STORAGE_KEY,
      JSON.stringify(summary)
    );
  } catch {
    // Ignore
  }
}

export function loadCompletion(): CompletionSummary | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(COMPLETION_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as CompletionSummary;
  } catch {
    return null;
  }
}

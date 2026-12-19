"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  DEFAULT_AI_CONTEXT_CONFIG,
  type AiContextConfig,
} from "@/lib/survey-config";
import {
  CONSENT_STATEMENT,
  OTHER_OPTION_KEY,
  SURVEY_QUESTIONS,
  SURVEY_SECTIONS,
  type MascotMood,
  type SurveyQuestion,
} from "@/lib/survey-questions";
import {
  clearDraft,
  loadDraft,
  saveCompletion,
  saveDraft,
} from "@/lib/survey-storage";
import { PagerMascot } from "./PagerMascot";
import {
  PixelArrowLeft,
  PixelArrowRight,
  PixelBell,
  PixelCheck,
  PixelHand,
  PixelLogoMark,
  PixelTag,
} from "./PixelIcons";
import { PixelTransitionOverlay } from "./PixelTransitionOverlay";

type WizardStep =
  | { kind: "question"; question: SurveyQuestion }
  | { kind: "ai_context" };

const OPTION_KEYS = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"];

interface SurveyWizardProps {
  questions?: SurveyQuestion[];
  aiContext?: AiContextConfig;
  consentStatement?: string;
}

export function SurveyWizard({
  questions = SURVEY_QUESTIONS,
  aiContext = DEFAULT_AI_CONTEXT_CONFIG,
  consentStatement = CONSENT_STATEMENT,
}: SurveyWizardProps) {
  const wizardQuestions = useMemo(
    () => questions.filter((q) => q.number >= 2),
    [questions]
  );

  const wizardSteps = useMemo<WizardStep[]>(() => {
    const steps: WizardStep[] = [];
    for (const q of wizardQuestions) {
      if (q.number === 11) {
        steps.push({ kind: "ai_context" });
      }
      steps.push({ kind: "question", question: q });
    }
    return steps;
  }, [wizardQuestions]);

  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();
  const stepHeadingRef = useRef<HTMLHeadingElement>(null);

  const [hydrated, setHydrated] = useState(false);
  const [consentAgreed, setConsentAgreed] = useState(false);
  const [startedAt, setStartedAt] = useState<number>(() => Date.now());
  const [stepIndex, setStepIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [answers, setAnswers] = useState<
    Record<string, string | string[] | number>
  >({});
  const [otherTexts, setOtherTexts] = useState<Record<string, string>>({});
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    const draft = loadDraft();
    if (draft) {
      setConsentAgreed(draft.consentAgreed);
      setStartedAt(draft.startedAt);
      const safeStep = Math.min(
        Math.max(0, draft.currentStepIndex),
        wizardSteps.length - 1
      );
      setStepIndex(safeStep);
      setAnswers(draft.answers);
      setOtherTexts(draft.otherTexts);
    }
    setHydrated(true);
  }, [wizardSteps.length]);

  // Auto-save progress locally on every change
  useEffect(() => {
    if (!hydrated) return;
    saveDraft({
      consentAgreed,
      startedAt,
      currentStepIndex: stepIndex,
      answers,
      otherTexts,
    });
  }, [hydrated, consentAgreed, startedAt, stepIndex, answers, otherTexts]);

  // Focus step heading when transitioning between wizard steps (accessibility)
  useEffect(() => {
    if (!hydrated || !consentAgreed) return;
    stepHeadingRef.current?.focus({ preventScroll: false });
  }, [stepIndex, hydrated, consentAgreed]);

  const currentStep = wizardSteps[stepIndex];

  const activeQuestionNumber = useMemo(() => {
    if (currentStep.kind === "ai_context") return 10;
    return currentStep.question.number;
  }, [currentStep]);

  const currentSection = useMemo(() => {
    if (currentStep.kind === "ai_context") {
      return SURVEY_SECTIONS[3];
    }
    return SURVEY_SECTIONS[currentStep.question.sectionIndex];
  }, [currentStep]);

  const mascotMood: MascotMood = useMemo(() => {
    if (errorMsg || submitError) return "thinking";
    if (currentStep.kind === "ai_context") return "happy";
    return currentStep.question.mascotMood;
  }, [currentStep, errorMsg, submitError]);

  const mascotSpeech = useMemo(() => {
    if (errorMsg) return errorMsg;
    if (currentStep.kind === "ai_context") {
      return aiContext.mascotSpeech;
    }
    if (currentStep.question.mascotSpeech) {
      return currentStep.question.mascotSpeech;
    }
    return currentSection.speech;
  }, [aiContext.mascotSpeech, currentStep, currentSection, errorMsg]);

  const resolveSingleValue = useCallback(
    (q: SurveyQuestion): string => {
      const raw = answers[q.id];
      if (typeof raw !== "string") return "";
      if (raw === OTHER_OPTION_KEY) {
        const text = (otherTexts[q.id] || "").trim();
        return text ? `Lainnya: ${text}` : "";
      }
      return raw.trim();
    },
    [answers, otherTexts]
  );

  const resolveMultiValues = useCallback(
    (q: SurveyQuestion): string[] => {
      const raw = answers[q.id];
      if (!Array.isArray(raw)) return [];
      const resolved: string[] = [];
      for (const item of raw) {
        if (item === OTHER_OPTION_KEY) {
          const text = (otherTexts[q.id] || "").trim();
          if (text) resolved.push(`Lainnya: ${text}`);
        } else if (item.trim()) {
          resolved.push(item.trim());
        }
      }
      return resolved;
    },
    [answers, otherTexts]
  );

  const validateStep = useCallback(
    (step: WizardStep): string | null => {
      if (step.kind === "ai_context") return null;
      const q = step.question;
      if (!q.required) return null;

      if (q.type === "short_text") {
        const val = typeof answers[q.id] === "string" ? answers[q.id] : "";
        if (!String(val).trim()) {
          return "Mohon isi inisial atau nama panggilanmu terlebih dahulu.";
        }
        return null;
      }

      if (q.type === "single_choice") {
        const raw = answers[q.id];
        if (typeof raw !== "string" || !raw) {
          return "Pilih salah satu jawaban sebelum melanjutkan.";
        }
        if (raw === OTHER_OPTION_KEY && !(otherTexts[q.id] || "").trim()) {
          return "Tuliskan jawaban pada kolom Lainnya sebelum melanjutkan.";
        }
        return null;
      }

      if (q.type === "multiple_choice") {
        const raw = Array.isArray(answers[q.id])
          ? (answers[q.id] as string[])
          : [];
        if (raw.length === 0) {
          return "Pilih minimal satu jawaban sebelum melanjutkan.";
        }
        if (q.maxSelect && raw.length > q.maxSelect) {
          return `Maksimal ${q.maxSelect} pilihan yang diperbolehkan.`;
        }
        if (
          raw.includes(OTHER_OPTION_KEY) &&
          !(otherTexts[q.id] || "").trim()
        ) {
          return "Tuliskan keterangan untuk opsi Lainnya yang kamu pilih.";
        }
        return null;
      }

      if (q.type === "linear_scale") {
        const val = Number(answers[q.id]);
        if (!Number.isInteger(val) || val < 1 || val > 5) {
          return "Pilih angka skala 1 sampai 5 terlebih dahulu.";
        }
        return null;
      }

      return null;
    },
    [answers, otherTexts]
  );

  const handleSubmitAll = useCallback(async () => {
    setSubmitError(null);
    const stepErr = validateStep(currentStep);
    if (stepErr) {
      setErrorMsg(stepErr);
      return;
    }

    // Verify all required questions before sending
    for (let i = 0; i < wizardSteps.length; i += 1) {
      const err = validateStep(wizardSteps[i]);
      if (err) {
        setDirection(i < stepIndex ? -1 : 1);
        setStepIndex(i);
        setErrorMsg(err);
        return;
      }
    }

    const qById = Object.fromEntries(wizardQuestions.map((q) => [q.id, q]));
    const durationSeconds = Math.max(
      1,
      Math.round((Date.now() - startedAt) / 1000)
    );

    const payload = {
      duration_seconds: durationSeconds,
      consent_agreed: true as const,
      q2_initial: String(answers.q2_initial || "").trim(),
      q3_age_range: resolveSingleValue(qById.q3_age_range),
      q4_status: resolveSingleValue(qById.q4_status),
      q5_shopping_freq: resolveSingleValue(qById.q5_shopping_freq),
      q6_compare_freq: Number(answers.q6_compare_freq),
      q7_compare_time: resolveSingleValue(qById.q7_compare_time),
      q8_pain_points: resolveMultiValues(qById.q8_pain_points),
      q9_current_tools: resolveMultiValues(qById.q9_current_tools),
      q10_regret_freq: Number(answers.q10_regret_freq),
      q11_ai_tasks: resolveMultiValues(qById.q11_ai_tasks),
      q12_hitl_level: resolveSingleValue(qById.q12_hitl_level),
      q13_privacy_concerns: resolveMultiValues(qById.q13_privacy_concerns),
      q14_trust_guarantee: resolveSingleValue(qById.q14_trust_guarantee),
      q15_business_model: resolveSingleValue(qById.q15_business_model),
      q16_wtp_price: resolveSingleValue(qById.q16_wtp_price),
      q17_monthly_spend: resolveSingleValue(qById.q17_monthly_spend),
      q18_adoption_score: Number(answers.q18_adoption_score),
      q19_open_feedback: String(answers.q19_open_feedback || "").trim() || null,
    };

    setSubmitting(true);
    try {
      const response = await fetch("/api/survey/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await response.json()) as {
        id?: string;
        created_at?: string;
        error?: string;
      };

      if (!response.ok) {
        setSubmitting(false);
        setSubmitError(
          data.error || "Gagal menyimpan jawaban. Periksa koneksi lalu coba lagi."
        );
        return;
      }

      clearDraft();
      saveCompletion({
        id: data.id || "",
        initial: payload.q2_initial,
        durationSeconds,
        submittedAt: data.created_at || new Date().toISOString(),
      });

      window.setTimeout(() => {
        router.push("/thank-you");
      }, 480);
    } catch {
      setSubmitting(false);
      setSubmitError(
        "Koneksi terputus saat menyimpan jawaban. Progresmu masih aman, silakan coba kirim ulang."
      );
    }
  }, [
    answers,
    currentStep,
    resolveMultiValues,
    resolveSingleValue,
    router,
    startedAt,
    stepIndex,
    validateStep,
    wizardQuestions,
    wizardSteps,
  ]);

  const handleNext = useCallback(() => {
    setErrorMsg(null);
    setSubmitError(null);
    const err = validateStep(currentStep);
    if (err) {
      setErrorMsg(err);
      return;
    }

    if (stepIndex < wizardSteps.length - 1) {
      setDirection(1);
      setStepIndex((prev) => prev + 1);
    } else {
      void handleSubmitAll();
    }
  }, [currentStep, handleSubmitAll, stepIndex, validateStep, wizardSteps.length]);

  const handlePrev = useCallback(() => {
    setErrorMsg(null);
    setSubmitError(null);
    if (stepIndex > 0) {
      setDirection(-1);
      setStepIndex((prev) => prev - 1);
    }
  }, [stepIndex]);

  // Enter shortcut to advance (guarded against IME composition & textarea)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!consentAgreed || submitting) return;
      if (e.key !== "Enter" || e.isComposing || e.shiftKey) return;
      const target = e.target as HTMLElement | null;
      if (target && target.tagName === "TEXTAREA") return;
      if (target && target.tagName === "BUTTON") return;
      e.preventDefault();
      handleNext();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [consentAgreed, handleNext, submitting]);

  const handleSingleSelect = (qId: string, value: string) => {
    setErrorMsg(null);
    setAnswers((prev) => ({ ...prev, [qId]: value }));
  };

  const handleMultiToggle = (q: SurveyQuestion, value: string) => {
    setErrorMsg(null);
    setAnswers((prev) => {
      const current = Array.isArray(prev[q.id]) ? (prev[q.id] as string[]) : [];
      if (current.includes(value)) {
        return { ...prev, [q.id]: current.filter((item) => item !== value) };
      }
      if (q.maxSelect && current.length >= q.maxSelect) {
        return prev;
      }
      return { ...prev, [q.id]: [...current, value] };
    });
  };

  if (!hydrated) {
    return (
      <div className="min-h-dvh flex items-center justify-center p-4">
        <div className="pixel-card px-6 py-5 flex items-center gap-4">
          <PagerMascot mood="thinking" size={56} compact />
          <p className="font-pixel text-sm text-[#111827]">
            Memuat progres survei...
          </p>
        </div>
      </div>
    );
  }

  // Inline Q1 consent gate if a respondent opens /survey directly
  if (!consentAgreed) {
    return (
      <div className="min-h-dvh flex flex-col">
        <header className="bg-white border-b-2 border-[#111827]">
          <div className="max-w-3xl mx-auto px-4 h-16 flex items-center justify-between">
            <Link href="/" className="inline-flex items-center gap-2">
              <PixelLogoMark size={28} />
              <span className="font-pixel text-base text-[#111827]">PAGER</span>
            </Link>
            <Link href="/" className="text-sm font-bold underline text-[#1D4ED8]">
              Kembali ke Beranda
            </Link>
          </div>
        </header>

        <main
          id="main-content"
          className="flex-1 flex items-center justify-center p-4"
        >
          <div className="pixel-card-lg max-w-lg w-full p-6 space-y-5">
            <div className="flex items-center gap-2">
              <span className="bg-[#2563EB] text-white font-pixel text-xs px-2.5 py-1 border-2 border-[#111827]">
                01 / 19
              </span>
              <span className="font-pixel text-xs text-[#111827]">
                PERSETUJUAN WAJIB
              </span>
            </div>

            <h1 className="font-pixel text-xl text-[#111827]">
              Setujui Anonimitas Dulu
            </h1>

            <p className="text-sm text-[#4B5563] leading-relaxed">
              Sebelum menjawab Pertanyaan 2 sampai 19, pastikan Anda menyetujui
              pernyataan persetujuan riset anonim PAGER berikut.
            </p>

            <div className="p-4 bg-[#FAF6EE] border-2 border-[#111827] text-sm font-medium text-[#111827] leading-relaxed">
              {consentStatement}
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => {
                  setConsentAgreed(true);
                  setStartedAt(Date.now());
                }}
                className="pixel-btn pixel-btn-primary font-pixel text-xs sm:text-sm flex-1"
              >
                <span>SAYA SETUJU &amp; MULAI</span>
                <PixelArrowRight size={15} />
              </button>
              <Link
                href="/"
                className="pixel-btn pixel-btn-white text-sm"
              >
                Ke Beranda
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  const isLastStep = stepIndex === wizardSteps.length - 1;

  return (
    <div className="min-h-dvh flex flex-col">
      <PixelTransitionOverlay
        visible={submitting}
        message="Menyimpan jawabanmu..."
        sublabel="Terima kasih telah membantu riset PAGER."
      />

      {/* Sticky Progress Header */}
      <header className="sticky top-0 z-20 bg-white border-b-2 border-[#111827]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-3 space-y-2.5">
          <div className="flex items-center justify-between gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-[#111827] no-underline"
            >
              <PixelLogoMark size={26} />
              <span className="font-pixel text-sm sm:text-base">PAGER</span>
            </Link>

            <div className="flex items-center gap-2">
              <span className="hidden sm:inline-block bg-[#FAF6EE] border-2 border-[#111827] px-2.5 py-0.5 text-xs font-bold text-[#111827]">
                {currentSection.code}: {currentSection.title}
              </span>
              <span className="bg-[#FACC15] border-2 border-[#111827] px-2.5 py-0.5 font-pixel text-xs text-[#111827]">
                {activeQuestionNumber} / 19
              </span>
            </div>
          </div>

          {/* Gamified 19-Block Pixel Progress Bar */}
          <div
            role="progressbar"
            aria-label="Progres pengisian survei"
            aria-valuemin={1}
            aria-valuemax={19}
            aria-valuenow={activeQuestionNumber}
            className="grid grid-cols-19 gap-1"
            style={{ gridTemplateColumns: "repeat(19, minmax(0, 1fr))" }}
          >
            {Array.from({ length: 19 }, (_, i) => {
              const qNum = i + 1;
              const isCompleted = qNum < activeQuestionNumber || qNum === 1;
              const isCurrent =
                currentStep.kind === "question" &&
                qNum === currentStep.question.number;
              return (
                <div
                  key={qNum}
                  className={`h-3 border border-[#111827] transition-colors ${
                    isCurrent
                      ? "bg-[#2563EB]"
                      : isCompleted
                        ? "bg-[#22C55E]"
                        : "bg-[#FAF6EE]"
                  }`}
                />
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Question Stage */}
      <main
        id="main-content"
        className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 flex flex-col gap-5 pb-28 sm:pb-12"
      >
        {/* Interactive Mascot & Speech Bubble */}
        <PagerMascot
          mood={mascotMood}
          size={68}
          speech={mascotSpeech}
          compact
        />

        {/* Animated Question or Context Card */}
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={stepIndex}
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, x: direction > 0 ? 28 : -28 }
            }
            animate={{ opacity: 1, x: 0 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, x: direction > 0 ? -28 : 28 }
            }
            transition={{ duration: prefersReducedMotion ? 0.1 : 0.22, ease: "easeOut" }}
            className="pixel-card-lg p-5 sm:p-8 bg-white"
          >
            {currentStep.kind === "ai_context" ? (
              <div className="space-y-6">
                <div className="flex items-center gap-2">
                  <span className="bg-[#2563EB] text-white font-pixel text-xs px-2.5 py-1 border-2 border-[#111827]">
                    BAGIAN 3
                  </span>
                  <span className="font-pixel text-xs text-[#111827]">
                    {aiContext.badgeLabel}
                  </span>
                </div>

                <h1
                  ref={stepHeadingRef}
                  tabIndex={-1}
                  className="font-pixel text-xl sm:text-2xl text-[#111827] leading-snug focus:outline-none"
                >
                  {aiContext.title}
                </h1>

                <p className="text-base text-[#4B5563] leading-relaxed whitespace-pre-line">
                  {aiContext.description}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {aiContext.points.map((point, idx) => {
                    const iconStyles = [
                      { bg: "bg-[#2563EB] text-white", Icon: PixelTag },
                      { bg: "bg-[#FACC15] text-[#111827]", Icon: PixelBell },
                      { bg: "bg-[#22C55E] text-[#111827]", Icon: PixelHand },
                    ];
                    const style = iconStyles[idx % iconStyles.length];
                    const IconComp = style.Icon;
                    return (
                      <div
                        key={`${point.title}-${idx}`}
                        className="p-4 bg-[#FAF6EE] border-2 border-[#111827] shadow-[3px_3px_0px_#111827] space-y-2"
                      >
                        <div
                          className={`w-9 h-9 ${style.bg} border-2 border-[#111827] flex items-center justify-center`}
                        >
                          <IconComp size={18} />
                        </div>
                        <h2 className="font-bold text-sm text-[#111827]">
                          {point.title}
                        </h2>
                        <p className="text-xs text-[#4B5563] leading-relaxed">
                          {point.description}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <QuestionStepBody
                question={currentStep.question}
                value={answers[currentStep.question.id]}
                otherText={otherTexts[currentStep.question.id] || ""}
                errorMsg={errorMsg}
                headingRef={stepHeadingRef}
                onChangeText={(val) => {
                  setErrorMsg(null);
                  setAnswers((prev) => ({
                    ...prev,
                    [currentStep.question.id]: val,
                  }));
                }}
                onSelectSingle={(val) =>
                  handleSingleSelect(currentStep.question.id, val)
                }
                onToggleMulti={(val) =>
                  handleMultiToggle(currentStep.question, val)
                }
                onChangeOther={(val) => {
                  setErrorMsg(null);
                  setOtherTexts((prev) => ({
                    ...prev,
                    [currentStep.question.id]: val,
                  }));
                }}
              />
            )}

            {/* Inline Validation or Submission Error */}
            {(errorMsg || submitError) && (
              <div
                role="alert"
                className="mt-5 p-3.5 bg-[#FEF2F2] border-2 border-[#B91C1C] text-sm font-semibold text-[#B91C1C]"
              >
                {submitError || errorMsg}
              </div>
            )}

            {/* Desktop Navigation Row */}
            <div className="hidden sm:flex items-center justify-between gap-4 mt-8 pt-6 border-t-2 border-[#E5DFD3]">
              <button
                type="button"
                onClick={handlePrev}
                disabled={stepIndex === 0 || submitting}
                className="pixel-btn pixel-btn-white text-sm"
              >
                <PixelArrowLeft size={15} />
                <span>Sebelumnya</span>
              </button>

              <div className="flex items-center gap-3">
                {currentStep.kind === "question" &&
                  currentStep.question.type !== "paragraph" && (
                    <span className="text-xs font-medium text-[#4B5563]">
                      Tekan{" "}
                      <kbd className="px-1.5 py-0.5 bg-[#FAF6EE] border border-[#111827] font-mono text-[11px] text-[#111827]">
                        Enter
                      </kbd>
                    </span>
                  )}

                <button
                  type="button"
                  onClick={handleNext}
                  disabled={submitting}
                  className={`pixel-btn font-pixel text-sm ${
                    isLastStep ? "pixel-btn-green" : "pixel-btn-primary"
                  }`}
                >
                  <span>
                    {currentStep.kind === "ai_context"
                      ? aiContext.continueButtonLabel
                      : isLastStep
                        ? "KIRIM JAWABAN"
                        : "LANJUT"}
                  </span>
                  {!isLastStep && <PixelArrowRight size={15} />}
                </button>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Mobile Fixed Thumb-Friendly Navigation Bar */}
      <div
        className="sm:hidden fixed inset-x-0 bottom-0 z-20 bg-white border-t-2 border-[#111827] px-4 py-3"
        style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
      >
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handlePrev}
            disabled={stepIndex === 0 || submitting}
            aria-label="Pertanyaan sebelumnya"
            className="pixel-btn pixel-btn-white px-4 text-sm shrink-0"
          >
            <PixelArrowLeft size={16} />
            <span>Kembali</span>
          </button>

          <button
            type="button"
            onClick={handleNext}
            disabled={submitting}
            className={`pixel-btn font-pixel text-xs flex-1 ${
              isLastStep ? "pixel-btn-green" : "pixel-btn-primary"
            }`}
          >
            <span>
              {currentStep.kind === "ai_context"
                ? aiContext.continueButtonLabel
                : isLastStep
                  ? "KIRIM JAWABAN"
                  : "LANJUT"}
            </span>
            {!isLastStep && <PixelArrowRight size={15} />}
          </button>
        </div>
      </div>
    </div>
  );
}

interface QuestionStepBodyProps {
  question: SurveyQuestion;
  value: string | string[] | number | undefined;
  otherText: string;
  errorMsg: string | null;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  onChangeText: (val: string) => void;
  onSelectSingle: (val: string) => void;
  onToggleMulti: (val: string) => void;
  onChangeOther: (val: string) => void;
}

function QuestionStepBody({
  question,
  value,
  otherText,
  errorMsg,
  headingRef,
  onChangeText,
  onSelectSingle,
  onToggleMulti,
  onChangeOther,
}: QuestionStepBodyProps) {
  const selectedArray = Array.isArray(value) ? value : [];
  const selectedCount = selectedArray.length;
  const maxReached =
    Boolean(question.maxSelect) && selectedCount >= (question.maxSelect || 0);

  return (
    <div className="space-y-5">
      {/* Question Header Metadata */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="bg-[#2563EB] text-white font-pixel text-xs px-2.5 py-1 border-2 border-[#111827]">
            Q{String(question.number).padStart(2, "0")}
          </span>
          <span className="text-xs font-bold text-[#4B5563]">
            {question.sectionCode}: {question.sectionTitle}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {question.maxSelect && (
            <span
              className={`font-pixel text-xs px-2.5 py-1 border-2 border-[#111827] ${
                maxReached
                  ? "bg-[#22C55E] text-[#111827]"
                  : "bg-[#FACC15] text-[#111827]"
              }`}
              aria-live="polite"
            >
              {selectedCount}/{question.maxSelect} DIPILIH
            </span>
          )}
          <span
            className={`text-xs font-bold ${
              question.required ? "text-[#B91C1C]" : "text-[#4B5563]"
            }`}
          >
            {question.required ? "Wajib" : "Opsional"}
          </span>
        </div>
      </div>

      {/* Question Prompt */}
      <div>
        <h1
          ref={headingRef}
          tabIndex={-1}
          className="text-xl sm:text-2xl font-extrabold text-[#111827] leading-snug focus:outline-none"
        >
          {question.question}
        </h1>
        {question.helperText && (
          <p id={`${question.id}-help`} className="text-sm text-[#4B5563] mt-2">
            {question.helperText}
          </p>
        )}
      </div>

      {/* Input Renderer by Type */}
      {question.type === "short_text" && (
        <div className="space-y-2 pt-1">
          <label
            htmlFor={question.id}
            className="block text-sm font-bold text-[#111827]"
          >
            Jawaban Anda
          </label>
          <input
            id={question.id}
            name={question.id}
            type="text"
            value={typeof value === "string" ? value : ""}
            onChange={(e) => onChangeText(e.target.value)}
            placeholder={question.placeholder}
            maxLength={100}
            enterKeyHint="next"
            aria-invalid={errorMsg ? "true" : "false"}
            aria-describedby={question.helperText ? `${question.id}-help` : undefined}
            className="pixel-input"
          />
        </div>
      )}

      {question.type === "single_choice" && question.options && (
        <fieldset className="space-y-3 pt-1">
          <legend className="visually-hidden">{question.question}</legend>
          {question.options.map((opt, idx) => {
            const isSelected = value === opt;
            return (
              <label
                key={opt}
                data-selected={isSelected ? "true" : "false"}
                className="pixel-choice flex items-center gap-3.5"
              >
                <input
                  type="radio"
                  name={question.id}
                  value={opt}
                  checked={isSelected}
                  onChange={() => onSelectSingle(opt)}
                  className="visually-hidden"
                />
                <span
                  aria-hidden="true"
                  className={`w-7 h-7 shrink-0 border-2 border-[#111827] flex items-center justify-center font-pixel text-xs ${
                    isSelected
                      ? "bg-[#111827] text-[#FACC15]"
                      : "bg-[#FAF6EE] text-[#111827]"
                  }`}
                >
                  {OPTION_KEYS[idx] || idx + 1}
                </span>
                <span className="text-sm sm:text-base font-semibold leading-snug flex-1">
                  {opt}
                </span>
                {isSelected && (
                  <span
                    aria-hidden="true"
                    className="w-6 h-6 shrink-0 bg-[#111827] text-white flex items-center justify-center"
                  >
                    <PixelCheck size={14} />
                  </span>
                )}
              </label>
            );
          })}

          {question.allowOther && (
            <div className="space-y-2.5">
              <label
                data-selected={value === OTHER_OPTION_KEY ? "true" : "false"}
                className="pixel-choice flex items-center gap-3.5"
              >
                <input
                  type="radio"
                  name={question.id}
                  value={OTHER_OPTION_KEY}
                  checked={value === OTHER_OPTION_KEY}
                  onChange={() => onSelectSingle(OTHER_OPTION_KEY)}
                  className="visually-hidden"
                />
                <span
                  aria-hidden="true"
                  className={`w-7 h-7 shrink-0 border-2 border-[#111827] flex items-center justify-center font-pixel text-xs ${
                    value === OTHER_OPTION_KEY
                      ? "bg-[#111827] text-[#FACC15]"
                      : "bg-[#FAF6EE] text-[#111827]"
                  }`}
                >
                  +
                </span>
                <span className="text-sm sm:text-base font-semibold flex-1">
                  Lainnya (tulis sendiri)
                </span>
              </label>

              {value === OTHER_OPTION_KEY && (
                <div className="pl-2 sm:pl-4">
                  <label
                    htmlFor={`${question.id}-other`}
                    className="block text-xs font-bold text-[#111827] mb-1.5"
                  >
                    Sebutkan pilihan Anda:
                  </label>
                  <input
                    id={`${question.id}-other`}
                    type="text"
                    value={otherText}
                    onChange={(e) => onChangeOther(e.target.value)}
                    placeholder="Tuliskan jawaban lainnya..."
                    maxLength={100}
                    enterKeyHint="next"
                    aria-invalid={errorMsg ? "true" : "false"}
                    className="pixel-input"
                  />
                </div>
              )}
            </div>
          )}
        </fieldset>
      )}

      {question.type === "multiple_choice" && question.options && (
        <fieldset className="space-y-3 pt-1">
          <legend className="visually-hidden">{question.question}</legend>
          {question.options.map((opt) => {
            const isSelected = selectedArray.includes(opt);
            const isDisabled = !isSelected && maxReached;
            return (
              <label
                key={opt}
                data-selected={isSelected ? "true" : "false"}
                aria-disabled={isDisabled ? "true" : undefined}
                className={`pixel-choice flex items-center gap-3.5 ${
                  isDisabled
                    ? "opacity-60 pointer-events-none bg-[#F3F4F6] border-[#9CA3AF] shadow-none"
                    : ""
                }`}
              >
                <input
                  type="checkbox"
                  name={question.id}
                  value={opt}
                  checked={isSelected}
                  disabled={isDisabled}
                  onChange={() => onToggleMulti(opt)}
                  className="visually-hidden"
                />
                <span
                  aria-hidden="true"
                  className={`w-6 h-6 shrink-0 border-2 border-[#111827] flex items-center justify-center ${
                    isSelected
                      ? "bg-[#111827] text-[#22C55E]"
                      : "bg-white text-transparent"
                  }`}
                >
                  <PixelCheck size={14} />
                </span>
                <span className="text-sm sm:text-base font-semibold leading-snug flex-1">
                  {opt}
                </span>
              </label>
            );
          })}

          {question.allowOther && (
            <div className="space-y-2.5">
              {(() => {
                const isSelected = selectedArray.includes(OTHER_OPTION_KEY);
                const isDisabled = !isSelected && maxReached;
                return (
                  <>
                    <label
                      data-selected={isSelected ? "true" : "false"}
                      aria-disabled={isDisabled ? "true" : undefined}
                      className={`pixel-choice flex items-center gap-3.5 ${
                        isDisabled
                          ? "opacity-60 pointer-events-none bg-[#F3F4F6] border-[#9CA3AF] shadow-none"
                          : ""
                      }`}
                    >
                      <input
                        type="checkbox"
                        name={question.id}
                        value={OTHER_OPTION_KEY}
                        checked={isSelected}
                        disabled={isDisabled}
                        onChange={() => onToggleMulti(OTHER_OPTION_KEY)}
                        className="visually-hidden"
                      />
                      <span
                        aria-hidden="true"
                        className={`w-6 h-6 shrink-0 border-2 border-[#111827] flex items-center justify-center ${
                          isSelected
                            ? "bg-[#111827] text-[#22C55E]"
                            : "bg-white text-transparent"
                        }`}
                      >
                        <PixelCheck size={14} />
                      </span>
                      <span className="text-sm sm:text-base font-semibold flex-1">
                        Lainnya (tulis sendiri)
                      </span>
                    </label>

                    {isSelected && (
                      <div className="pl-2 sm:pl-4">
                        <label
                          htmlFor={`${question.id}-other`}
                          className="block text-xs font-bold text-[#111827] mb-1.5"
                        >
                          Tuliskan pilihan lainnya:
                        </label>
                        <input
                          id={`${question.id}-other`}
                          type="text"
                          value={otherText}
                          onChange={(e) => onChangeOther(e.target.value)}
                          placeholder="Tuliskan keterangan lainnya..."
                          maxLength={150}
                          enterKeyHint="next"
                          aria-invalid={errorMsg ? "true" : "false"}
                          className="pixel-input"
                        />
                      </div>
                    )}
                  </>
                );
              })()}
            </div>
          )}
        </fieldset>
      )}

      {question.type === "linear_scale" && (
        <fieldset className="space-y-3 pt-2">
          <legend className="visually-hidden">{question.question}</legend>
          <div className="grid grid-cols-5 gap-2 sm:gap-3">
            {[1, 2, 3, 4, 5].map((num) => {
              const isSelected = Number(value) === num;
              return (
                <label
                  key={num}
                  data-selected={isSelected ? "true" : "false"}
                  className="pixel-choice flex flex-col items-center justify-center text-center min-h-[64px] sm:min-h-[76px] p-2"
                >
                  <input
                    type="radio"
                    name={question.id}
                    value={num}
                    checked={isSelected}
                    onChange={() => onChangeText(String(num))}
                    className="visually-hidden"
                  />
                  <span className="font-pixel text-xl sm:text-2xl">{num}</span>
                </label>
              );
            })}
          </div>
          <div className="flex items-center justify-between gap-4 text-xs sm:text-sm font-bold text-[#4B5563]">
            <span>1 = {question.scaleMinLabel}</span>
            <span className="text-right">5 = {question.scaleMaxLabel}</span>
          </div>
        </fieldset>
      )}

      {question.type === "paragraph" && (
        <div className="space-y-2 pt-1">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor={question.id}
              className="block text-sm font-bold text-[#111827]"
            >
              Masukan Terbuka (Opsional)
            </label>
            <span className="text-xs font-medium text-[#4B5563]">
              {String(value || "").length} / 2000
            </span>
          </div>
          <textarea
            id={question.id}
            name={question.id}
            rows={5}
            maxLength={2000}
            value={typeof value === "string" ? value : ""}
            onChange={(e) => onChangeText(e.target.value)}
            placeholder={question.placeholder}
            aria-describedby={question.helperText ? `${question.id}-help` : undefined}
            className="pixel-input resize-y min-h-[132px]"
          />
        </div>
      )}
    </div>
  );
}

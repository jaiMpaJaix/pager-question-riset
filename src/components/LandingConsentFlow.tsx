"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  DEFAULT_LANDING_CONFIG,
  type LandingConfig,
} from "@/lib/survey-config";
import {
  clearDraft,
  loadDraft,
  saveDraft,
  type SurveyDraftState,
} from "@/lib/survey-storage";
import { PagerMascot } from "./PagerMascot";
import { PixelHorizonBanner } from "./PixelHorizonBanner";
import {
  PixelArrowRight,
  PixelCheck,
  PixelClock,
  PixelLogoMark,
  PixelShield,
} from "./PixelIcons";
import { PixelTransitionOverlay } from "./PixelTransitionOverlay";

interface LandingConsentFlowProps {
  landing?: LandingConfig;
}

export function LandingConsentFlow({
  landing = DEFAULT_LANDING_CONFIG,
}: LandingConsentFlowProps) {
  const router = useRouter();
  const [agreed, setAgreed] = useState(false);
  const [existingDraft, setExistingDraft] = useState<SurveyDraftState | null>(
    null
  );
  const [transitioning, setTransitioning] = useState(false);

  useEffect(() => {
    const draft = loadDraft();
    if (draft && Object.keys(draft.answers).length > 0) {
      setExistingDraft(draft);
      if (draft.consentAgreed) {
        setAgreed(true);
      }
    }
  }, []);

  const handleStartSurvey = (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreed || transitioning) return;

    const draft: SurveyDraftState = existingDraft
      ? { ...existingDraft, consentAgreed: true }
      : {
          consentAgreed: true,
          startedAt: Date.now(),
          currentStepIndex: 0,
          answers: {},
          otherTexts: {},
        };

    saveDraft(draft);
    setTransitioning(true);

    window.setTimeout(() => {
      router.push("/survey");
    }, 520);
  };

  const handleResetDraft = () => {
    clearDraft();
    setExistingDraft(null);
    setAgreed(false);
  };

  return (
    <div className="min-h-dvh flex flex-col">
      <PixelTransitionOverlay
        visible={transitioning}
        message="Menyiapkan survei..."
        sublabel="Memuat 19 pertanyaan riset PAGER untukmu."
      />

      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-20 bg-white border-b-2 border-[#111827]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 text-[#111827] no-underline"
          >
            <PixelLogoMark size={32} />
            <div className="flex flex-col leading-none">
              <span className="font-pixel text-base sm:text-lg tracking-tight">
                {landing.heroTitle}
              </span>
              <span className="text-[11px] font-semibold text-[#4B5563]">
                Price Aggregator
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-2 text-xs font-semibold text-[#4B5563]">
            <PixelShield size={14} className="text-[#15803D]" />
            <span>Survei Riset Anonim</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main id="main-content" className="flex-1 flex flex-col justify-between">
        <section className="max-w-5xl w-full mx-auto px-4 sm:px-6 pt-8 pb-10 sm:pt-12 sm:pb-14">
          {/* Top Hero Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Identity & Headline */}
            <div className="lg:col-span-7 space-y-5">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1.5 bg-[#FACC15] border-2 border-[#111827] shadow-[3px_3px_0px_#111827] px-3 py-1 text-xs font-pixel text-[#111827]">
                  <PixelClock size={14} />
                  {landing.estimatedTimeLabel}
                </span>
                <span className="inline-flex items-center gap-1.5 bg-white border-2 border-[#111827] shadow-[3px_3px_0px_#111827] px-3 py-1 text-xs font-pixel text-[#111827]">
                  <PixelShield size={14} />
                  {landing.privacyBadgeLabel}
                </span>
              </div>

              <h1 className="font-pixel text-4xl sm:text-5xl lg:text-[3.4rem] leading-[1.08] text-[#111827]">
                {landing.heroTitle}
              </h1>

              <p className="text-lg sm:text-xl font-bold text-[#111827] leading-snug max-w-2xl">
                {landing.heroSubtitle}
              </p>

              <p className="text-base text-[#4B5563] leading-relaxed max-w-xl whitespace-pre-line">
                {landing.heroDescription}
              </p>

              {/* Spec counter boxes */}
              <div className="grid grid-cols-3 gap-3 max-w-md pt-1">
                <div className="pixel-card p-3 text-center">
                  <div className="font-pixel text-xl sm:text-2xl text-[#2563EB]">
                    19
                  </div>
                  <div className="text-xs font-semibold text-[#4B5563] mt-0.5">
                    Pertanyaan
                  </div>
                </div>
                <div className="pixel-card p-3 text-center">
                  <div className="font-pixel text-xl sm:text-2xl text-[#111827]">
                    5
                  </div>
                  <div className="text-xs font-semibold text-[#4B5563] mt-0.5">
                    Bagian Singkat
                  </div>
                </div>
                <div className="pixel-card p-3 text-center">
                  <div className="font-pixel text-xl sm:text-2xl text-[#15803D]">
                    100%
                  </div>
                  <div className="text-xs font-semibold text-[#4B5563] mt-0.5">
                    Privasi Aman
                  </div>
                </div>
              </div>

              {/* Mascot Welcome */}
              <div className="pt-2">
                <PagerMascot
                  mood={agreed ? "happy" : "idle"}
                  size={84}
                  speech={
                    agreed
                      ? landing.mascotReadySpeech
                      : landing.mascotWelcomeSpeech
                  }
                />
              </div>
            </div>

            {/* Consent card: Bagian 0, Pertanyaan 1 */}
            <div className="lg:col-span-5">
              <div className="pixel-card-lg p-5 sm:p-6 bg-white relative">
                <div className="flex items-center justify-between gap-2 pb-4 mb-4 border-b-2 border-[#111827]">
                  <div className="flex items-center gap-2">
                    <span className="inline-block bg-[#2563EB] text-white font-pixel text-xs px-2.5 py-1 border-2 border-[#111827]">
                      01
                    </span>
                    <span className="font-pixel text-xs sm:text-sm text-[#111827]">
                      BAGIAN 0: PERSETUJUAN
                    </span>
                  </div>
                  <span className="text-xs font-bold text-[#B91C1C]">
                    Wajib
                  </span>
                </div>

                <h2 className="text-lg font-extrabold text-[#111827] leading-snug">
                  {landing.consentCardTitle}
                </h2>

                <p className="text-sm text-[#4B5563] leading-relaxed mt-2 whitespace-pre-line">
                  {landing.consentCardDescription}
                </p>

                {existingDraft && (
                  <div className="mt-4 p-3 bg-[#FEF9C3] border-2 border-[#111827] text-xs sm:text-sm text-[#111827] flex flex-col gap-2">
                    <p className="font-semibold">
                      Draf jawaban sebelumnya tersimpan otomatis di perangkat
                      ini ({Object.keys(existingDraft.answers).length} jawaban
                      terisi).
                    </p>
                    <div>
                      <button
                        type="button"
                        onClick={handleResetDraft}
                        className="underline font-bold text-[#1D4ED8] min-h-[36px] inline-flex items-center"
                      >
                        Hapus draf dan mulai dari awal
                      </button>
                    </div>
                  </div>
                )}

                <form onSubmit={handleStartSurvey} className="mt-5 space-y-5">
                  <label
                    htmlFor="consent-checkbox"
                    className={`flex items-start gap-3.5 p-3.5 border-2 border-[#111827] transition-colors ${
                      agreed
                        ? "bg-[#F0FDF4] shadow-[3px_3px_0px_#111827]"
                        : "bg-[#FAF6EE]"
                    }`}
                  >
                    <input
                      id="consent-checkbox"
                      name="consent_agreed"
                      type="checkbox"
                      checked={agreed}
                      onChange={(e) => setAgreed(e.target.checked)}
                      required
                      className="sr-only"
                    />
                    <span
                      aria-hidden="true"
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center border-2 border-[#111827] ${
                        agreed
                          ? "bg-[#22C55E] text-[#111827]"
                          : "bg-white text-transparent"
                      }`}
                    >
                      <PixelCheck size={14} />
                    </span>
                    <span className="text-sm font-medium text-[#111827] leading-relaxed">
                      {landing.consentStatement}
                    </span>
                  </label>

                  <button
                    type="submit"
                    disabled={!agreed || transitioning}
                    className="pixel-btn pixel-btn-primary w-full font-pixel text-sm sm:text-base py-3.5"
                  >
                    <span>
                      {existingDraft
                        ? "LANJUTKAN SURVEI"
                        : landing.startButtonLabel}
                    </span>
                    <PixelArrowRight size={16} />
                  </button>

                  {!agreed && (
                    <p className="text-xs text-[#4B5563] text-center">
                      Centang kotak persetujuan di atas untuk mengaktifkan
                      tombol mulai.
                    </p>
                  )}
                </form>
              </div>
            </div>
          </div>
        </section>

        <div>
          <PixelHorizonBanner />
          <footer className="bg-[#111827] text-white border-t-2 border-[#111827]">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs sm:text-sm">
              <p className="text-[#E5E7EB]">{landing.footerLeftText}</p>
              <p className="text-[#D1D5DB]">{landing.footerRightText}</p>
            </div>
          </footer>
        </div>
      </main>
    </div>
  );
}

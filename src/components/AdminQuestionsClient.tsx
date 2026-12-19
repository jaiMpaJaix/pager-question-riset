"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { AiContextConfig, SurveySiteConfig } from "@/lib/survey-config";
import type { SurveyQuestion } from "@/lib/survey-questions";
import { AdminShell } from "./AdminShell";
import { PagerMascot } from "./PagerMascot";
import { PixelCheck, PixelPlus, PixelTrash } from "./PixelIcons";
import { ToastNotification } from "./ToastRegion";

interface SettingsApiResponse {
  storageBackend: string;
  totalRespondents: number;
  config: SurveySiteConfig;
  error?: string;
}

const TYPE_LABELS: Record<SurveyQuestion["type"], string> = {
  consent_checkbox: "Persetujuan Wajib",
  short_text: "Teks Singkat",
  single_choice: "Pilihan Tunggal",
  multiple_choice: "Pilihan Ganda",
  linear_scale: "Skala 1-5",
  paragraph: "Paragraf Terbuka",
};

const SECTION_TABS = [
  { key: "ALL", label: "Semua (19)" },
  { key: "0", label: "Bagian 0" },
  { key: "1", label: "Bagian 1" },
  { key: "2", label: "Bagian 2" },
  { key: "3", label: "Bagian 3" },
  { key: "4", label: "Bagian 4" },
  { key: "5", label: "Bagian 5" },
  { key: "AI", label: "Pengantar AI" },
];

export function AdminQuestionsClient() {
  const [storageBackend, setStorageBackend] = useState<string | undefined>();
  const [totalRespondents, setTotalRespondents] = useState<number>(0);
  const [targetRespondents, setTargetRespondents] = useState<number>(50);
  const [questions, setQuestions] = useState<SurveyQuestion[]>([]);
  const [aiContext, setAiContext] = useState<AiContextConfig | null>(null);
  const [activeTab, setActiveTab] = useState<string>("ALL");
  const [expandedId, setExpandedId] = useState<string | null>("q2_initial");
  const [dirty, setDirty] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const resetDialogRef = useRef<HTMLDialogElement>(null);

  const loadConfig = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/settings", { cache: "no-store" });
      const json = (await res.json()) as SettingsApiResponse;
      if (!res.ok) {
        setError(json.error || "Gagal memuat daftar soal survei.");
        setLoading(false);
        return;
      }
      setStorageBackend(json.storageBackend);
      setTotalRespondents(json.totalRespondents);
      setTargetRespondents(json.config.targetRespondents);
      setQuestions(json.config.questions);
      setAiContext(json.config.aiContext);
      setDirty(false);
    } catch {
      setError("Koneksi terputus saat memuat daftar soal.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadConfig();
  }, [loadConfig]);

  const updateQuestion = (
    qId: string,
    updater: (prev: SurveyQuestion) => SurveyQuestion
  ) => {
    setSaveError(null);
    setDirty(true);
    setQuestions((prev) => prev.map((q) => (q.id === qId ? updater(q) : q)));
  };

  const updateOption = (qId: string, optIdx: number, nextValue: string) => {
    updateQuestion(qId, (q) => {
      const next = [...(q.options || [])];
      next[optIdx] = nextValue;
      return { ...q, options: next };
    });
  };

  const addOption = (qId: string) => {
    updateQuestion(qId, (q) => ({
      ...q,
      options: [...(q.options || []), "Pilihan baru"],
    }));
  };

  const removeOption = (qId: string, optIdx: number) => {
    updateQuestion(qId, (q) => {
      const current = q.options || [];
      if (current.length <= 2) return q;
      return {
        ...q,
        options: current.filter((_, idx) => idx !== optIdx),
      };
    });
  };

  const updateAiField = <K extends keyof AiContextConfig>(
    key: K,
    value: AiContextConfig[K]
  ) => {
    setSaveError(null);
    setDirty(true);
    setAiContext((prev) => (prev ? { ...prev, [key]: value } : prev));
  };

  const updateAiPoint = (
    idx: number,
    field: "title" | "description",
    value: string
  ) => {
    setSaveError(null);
    setDirty(true);
    setAiContext((prev) => {
      if (!prev) return prev;
      const nextPoints = prev.points.map((pt, i) =>
        i === idx ? { ...pt, [field]: value } : pt
      );
      return { ...prev, points: nextPoints };
    });
  };

  const visibleQuestions = useMemo(() => {
    if (activeTab === "ALL") return questions;
    if (activeTab === "AI") return [];
    const secIdx = Number(activeTab);
    return questions.filter((q) => q.sectionIndex === secIdx);
  }, [activeTab, questions]);

  const handleSaveAll = async () => {
    if (!aiContext) return;
    setSaveError(null);

    // Client-side sanity check for non-empty question & option strings
    for (const q of questions) {
      if (q.question.trim().length < 3) {
        setSaveError(`Pertanyaan Q${q.number} tidak boleh kosong.`);
        setExpandedId(q.id);
        return;
      }
      if (
        (q.type === "single_choice" || q.type === "multiple_choice") &&
        (!q.options || q.options.some((opt) => !opt.trim()))
      ) {
        setSaveError(
          `Ada pilihan jawaban kosong pada Q${q.number}. Lengkapi atau hapus pilihan tersebut.`
        );
        setExpandedId(q.id);
        return;
      }
    }

    setSaving(true);
    try {
      const cleanedQuestions = questions.map((q) => ({
        ...q,
        question: q.question.trim(),
        helperText: q.helperText?.trim() || undefined,
        placeholder: q.placeholder?.trim() || undefined,
        mascotSpeech: q.mascotSpeech?.trim() || undefined,
        options: q.options?.map((o) => o.trim()),
        maxSelect: q.maxSelect ?? null,
      }));

      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questions: cleanedQuestions,
          aiContext,
        }),
      });
      const json = (await res.json()) as {
        config?: SurveySiteConfig;
        error?: string;
      };

      if (!res.ok || !json.config) {
        setSaveError(json.error || "Gagal menyimpan perubahan soal.");
        setSaving(false);
        return;
      }

      setQuestions(json.config.questions);
      setAiContext(json.config.aiContext);
      setDirty(false);
      setToastMsg(
        "Seluruh perubahan soal dan pengantar AI berhasil disimpan ke survei aktif."
      );
    } catch {
      setSaveError("Gagal terhubung ke server saat menyimpan soal.");
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmReset = async () => {
    setResetting(true);
    try {
      const res = await fetch("/api/admin/settings/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scope: "questions" }),
      });
      const json = (await res.json()) as {
        config?: SurveySiteConfig;
        error?: string;
      };
      if (!res.ok || !json.config) {
        setToastMsg(json.error || "Gagal mereset daftar soal.");
        setResetting(false);
        return;
      }
      setQuestions(json.config.questions);
      setAiContext(json.config.aiContext);
      setDirty(false);
      resetDialogRef.current?.close();
      setToastMsg("Seluruh 19 soal dikembalikan ke teks default PRD.");
    } catch {
      setToastMsg("Koneksi gagal saat mereset daftar soal.");
    } finally {
      setResetting(false);
    }
  };

  return (
    <AdminShell
      title="Kelola Soal Survei (19)"
      subtitle="Benahi teks pertanyaan, opsi pilihan, batas pilih maksimal, dan kartu pengantar Agen AI"
      storageBackend={storageBackend}
      totalRespondents={totalRespondents}
      targetRespondents={targetRespondents}
    >
      <ToastNotification
        message={toastMsg}
        onDismiss={() => setToastMsg(null)}
      />

      {loading && (
        <div className="pixel-card p-6 bg-white flex items-center gap-4">
          <PagerMascot mood="thinking" size={56} compact />
          <p className="font-pixel text-sm text-[#111827]">
            Memuat 19 pertanyaan survei...
          </p>
        </div>
      )}

      {!loading && error && (
        <div
          role="alert"
          className="pixel-card p-6 bg-[#FEF2F2] border-[#B91C1C] space-y-3"
        >
          <p className="font-pixel text-sm text-[#B91C1C]">{error}</p>
          <button
            type="button"
            onClick={() => void loadConfig()}
            className="pixel-btn pixel-btn-primary text-sm"
          >
            Muat Ulang
          </button>
        </div>
      )}

      {!loading && !error && aiContext && (
        <div className="space-y-5">
          {/* Action & Filter Toolbar */}
          <section className="pixel-card p-4 bg-white space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 flex-wrap">
                {dirty ? (
                  <span className="bg-[#FACC15] border-2 border-[#111827] px-2.5 py-1 font-pixel text-[11px] text-[#111827]">
                    BELUM DISIMPAN
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 bg-[#F0FDF4] border-2 border-[#111827] px-2.5 py-1 font-pixel text-[11px] text-[#15803D]">
                    <PixelCheck size={12} />
                    TERSINKRON
                  </span>
                )}
                <Link
                  href="/survey"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-bold text-[#1D4ED8] underline underline-offset-4 px-1"
                >
                  Uji Tampilan Survei
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => resetDialogRef.current?.showModal()}
                  className="pixel-btn pixel-btn-white text-xs min-h-[44px] px-3"
                >
                  Reset ke Default PRD
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void handleSaveAll()}
                  className="pixel-btn pixel-btn-primary font-pixel text-xs min-h-[44px] px-4"
                >
                  {saving ? "MENYIMPAN..." : "SIMPAN SEMUA SOAL"}
                </button>
              </div>
            </div>

            {/* Section Filter Tabs */}
            <div
              role="tablist"
              aria-label="Filter bagian soal"
              className="flex flex-wrap gap-2 pt-2 border-t-2 border-[#E5DFD3]"
            >
              {SECTION_TABS.map((tab) => {
                const active = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTab(tab.key)}
                    className={`min-h-[40px] px-3 border-2 border-[#111827] text-xs font-bold transition-colors ${
                      active
                        ? "bg-[#2563EB] text-white shadow-[2px_2px_0px_#111827]"
                        : "bg-[#FAF6EE] text-[#111827] hover:bg-[#FEF9C3]"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </section>

          {saveError && (
            <div
              role="alert"
              className="p-4 bg-[#FEF2F2] border-2 border-[#B91C1C] text-sm font-semibold text-[#B91C1C]"
            >
              {saveError}
            </div>
          )}

          {/* AI Context Intro Card Editor (shown on ALL or AI tab) */}
          {(activeTab === "AI" || activeTab === "3") && (
            <section className="pixel-card p-5 bg-white space-y-4">
              <div className="flex items-center justify-between gap-2 pb-3 border-b-2 border-[#111827]">
                <h2 className="font-pixel text-sm text-[#111827]">
                  KARTU PENGANTAR AGEN AI (SEBELUM Q11)
                </h2>
                <span className="bg-[#2563EB] text-white font-pixel text-[11px] px-2 py-0.5 border border-[#111827]">
                  LAYAR TRANSISI
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label
                    htmlFor="ai-badge"
                    className="block text-xs font-bold text-[#111827]"
                  >
                    Label Header
                  </label>
                  <input
                    id="ai-badge"
                    type="text"
                    value={aiContext.badgeLabel}
                    onChange={(e) =>
                      updateAiField("badgeLabel", e.target.value)
                    }
                    className="pixel-input"
                  />
                </div>
                <div className="space-y-1">
                  <label
                    htmlFor="ai-continue"
                    className="block text-xs font-bold text-[#111827]"
                  >
                    Teks Tombol Lanjut
                  </label>
                  <input
                    id="ai-continue"
                    type="text"
                    value={aiContext.continueButtonLabel}
                    onChange={(e) =>
                      updateAiField("continueButtonLabel", e.target.value)
                    }
                    className="pixel-input"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="ai-title"
                  className="block text-xs font-bold text-[#111827]"
                >
                  Judul Layar Pengantar
                </label>
                <input
                  id="ai-title"
                  type="text"
                  value={aiContext.title}
                  onChange={(e) => updateAiField("title", e.target.value)}
                  className="pixel-input"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="ai-desc"
                  className="block text-xs font-bold text-[#111827]"
                >
                  Deskripsi Pengantar
                </label>
                <textarea
                  id="ai-desc"
                  rows={2}
                  value={aiContext.description}
                  onChange={(e) => updateAiField("description", e.target.value)}
                  className="pixel-input resize-y"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="ai-mascot-speech"
                  className="block text-xs font-bold text-[#111827]"
                >
                  Ucapan Maskot PAGER
                </label>
                <input
                  id="ai-mascot-speech"
                  type="text"
                  value={aiContext.mascotSpeech}
                  onChange={(e) =>
                    updateAiField("mascotSpeech", e.target.value)
                  }
                  className="pixel-input"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
                {aiContext.points.map((pt, idx) => (
                  <div
                    key={idx}
                    className="p-3 bg-[#FAF6EE] border-2 border-[#111827] space-y-2"
                  >
                    <div className="font-pixel text-[11px] text-[#4B5563]">
                      POIN {idx + 1}
                    </div>
                    <input
                      type="text"
                      aria-label={`Judul poin AI ${idx + 1}`}
                      value={pt.title}
                      onChange={(e) =>
                        updateAiPoint(idx, "title", e.target.value)
                      }
                      className="pixel-input text-sm font-bold min-h-[42px] py-1.5"
                    />
                    <textarea
                      rows={3}
                      aria-label={`Deskripsi poin AI ${idx + 1}`}
                      value={pt.description}
                      onChange={(e) =>
                        updateAiPoint(idx, "description", e.target.value)
                      }
                      className="pixel-input text-xs resize-y"
                    />
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Question Cards List */}
          <div className="space-y-3">
            {visibleQuestions.map((q) => {
              const isOpen = expandedId === q.id;
              return (
                <article
                  key={q.id}
                  className="pixel-card bg-white overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setExpandedId(isOpen ? null : q.id)}
                    className={`w-full text-left px-4 sm:px-5 py-4 flex items-start justify-between gap-3 transition-colors ${
                      isOpen
                        ? "bg-[#EFF6FF] border-b-2 border-[#111827]"
                        : "bg-white hover:bg-[#FAF6EE]"
                    }`}
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="bg-[#2563EB] text-white font-pixel text-xs px-2 py-0.5 border border-[#111827]">
                          Q{String(q.number).padStart(2, "0")}
                        </span>
                        <span className="text-xs font-bold text-[#4B5563]">
                          {q.sectionCode}: {q.sectionTitle}
                        </span>
                        <span className="text-[11px] font-bold bg-[#FAF6EE] border border-[#111827] px-2 py-0.5 text-[#111827]">
                          {TYPE_LABELS[q.type]}
                        </span>
                        {q.maxSelect && (
                          <span className="text-[11px] font-bold bg-[#FEF9C3] border border-[#111827] px-2 py-0.5 text-[#111827]">
                            Maks {q.maxSelect}
                          </span>
                        )}
                      </div>
                      <p className="text-sm sm:text-base font-bold text-[#111827] leading-snug">
                        {q.question}
                      </p>
                    </div>
                    <span className="font-pixel text-xs text-[#1D4ED8] shrink-0 pt-1">
                      {isOpen ? "TUTUP" : "EDIT"}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="p-4 sm:p-5 space-y-4 bg-white">
                      {q.number === 1 && (
                        <p className="text-xs font-semibold bg-[#FEF9C3] border-2 border-[#111827] p-3 text-[#111827]">
                          Catatan: Teks isi pernyataan persetujuan Q1 juga bisa
                          diedit di menu{" "}
                          <Link
                            href="/admin/settings"
                            className="underline text-[#1D4ED8]"
                          >
                            Halaman Utama &amp; Target
                          </Link>
                          .
                        </p>
                      )}

                      <div className="space-y-1.5">
                        <label
                          htmlFor={`${q.id}-question`}
                          className="block text-xs font-bold text-[#111827]"
                        >
                          Teks Pertanyaan
                        </label>
                        <textarea
                          id={`${q.id}-question`}
                          rows={2}
                          value={q.question}
                          onChange={(e) =>
                            updateQuestion(q.id, (prev) => ({
                              ...prev,
                              question: e.target.value,
                            }))
                          }
                          className="pixel-input resize-y"
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label
                            htmlFor={`${q.id}-helper`}
                            className="block text-xs font-bold text-[#111827]"
                          >
                            Teks Bantuan / Keterangan (Opsional)
                          </label>
                          <input
                            id={`${q.id}-helper`}
                            type="text"
                            value={q.helperText || ""}
                            onChange={(e) =>
                              updateQuestion(q.id, (prev) => ({
                                ...prev,
                                helperText: e.target.value,
                              }))
                            }
                            placeholder="Kosongkan jika tidak perlu keterangan tambahan"
                            className="pixel-input"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label
                            htmlFor={`${q.id}-mascot`}
                            className="block text-xs font-bold text-[#111827]"
                          >
                            Ucapan Balon Maskot (Opsional)
                          </label>
                          <input
                            id={`${q.id}-mascot`}
                            type="text"
                            value={q.mascotSpeech || ""}
                            onChange={(e) =>
                              updateQuestion(q.id, (prev) => ({
                                ...prev,
                                mascotSpeech: e.target.value,
                              }))
                            }
                            placeholder="Kosongkan untuk mengikuti ucapan default bagian"
                            className="pixel-input"
                          />
                        </div>
                      </div>

                      {/* Placeholder editor for text & paragraph */}
                      {(q.type === "short_text" || q.type === "paragraph") && (
                        <div className="space-y-1.5">
                          <label
                            htmlFor={`${q.id}-placeholder`}
                            className="block text-xs font-bold text-[#111827]"
                          >
                            Placeholder Kolom Isian
                          </label>
                          <input
                            id={`${q.id}-placeholder`}
                            type="text"
                            value={q.placeholder || ""}
                            onChange={(e) =>
                              updateQuestion(q.id, (prev) => ({
                                ...prev,
                                placeholder: e.target.value,
                              }))
                            }
                            className="pixel-input"
                          />
                        </div>
                      )}

                      {/* Scale labels editor */}
                      {q.type === "linear_scale" && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="space-y-1.5">
                            <label
                              htmlFor={`${q.id}-min-label`}
                              className="block text-xs font-bold text-[#111827]"
                            >
                              Label Skala 1 (Terendah)
                            </label>
                            <input
                              id={`${q.id}-min-label`}
                              type="text"
                              value={q.scaleMinLabel || ""}
                              onChange={(e) =>
                                updateQuestion(q.id, (prev) => ({
                                  ...prev,
                                  scaleMinLabel: e.target.value,
                                }))
                              }
                              className="pixel-input"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <label
                              htmlFor={`${q.id}-max-label`}
                              className="block text-xs font-bold text-[#111827]"
                            >
                              Label Skala 5 (Tertinggi)
                            </label>
                            <input
                              id={`${q.id}-max-label`}
                              type="text"
                              value={q.scaleMaxLabel || ""}
                              onChange={(e) =>
                                updateQuestion(q.id, (prev) => ({
                                  ...prev,
                                  scaleMaxLabel: e.target.value,
                                }))
                              }
                              className="pixel-input"
                            />
                          </div>
                        </div>
                      )}

                      {/* Choice Options Editor */}
                      {(q.type === "single_choice" ||
                        q.type === "multiple_choice") && (
                        <div className="space-y-3 pt-2 border-t-2 border-[#E5DFD3]">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-pixel text-[#111827]">
                              PILIHAN JAWABAN ({(q.options || []).length})
                            </span>
                            <button
                              type="button"
                              onClick={() => addOption(q.id)}
                              className="inline-flex items-center gap-1.5 min-h-[38px] px-3 border-2 border-[#111827] bg-[#FACC15] shadow-[2px_2px_0px_#111827] text-xs font-bold text-[#111827]"
                            >
                              <PixelPlus size={13} />
                              <span>Tambah Pilihan</span>
                            </button>
                          </div>

                          <div className="space-y-2">
                            {(q.options || []).map((opt, optIdx) => (
                              <div
                                key={optIdx}
                                className="flex items-center gap-2"
                              >
                                <span className="font-pixel text-xs w-7 h-10 bg-[#FAF6EE] border-2 border-[#111827] flex items-center justify-center shrink-0">
                                  {optIdx + 1}
                                </span>
                                <input
                                  type="text"
                                  aria-label={`Pilihan ${optIdx + 1} untuk Q${q.number}`}
                                  value={opt}
                                  onChange={(e) =>
                                    updateOption(q.id, optIdx, e.target.value)
                                  }
                                  className="pixel-input min-h-[44px] py-2 text-sm"
                                />
                                <button
                                  type="button"
                                  disabled={(q.options || []).length <= 2}
                                  onClick={() => removeOption(q.id, optIdx)}
                                  aria-label={`Hapus pilihan ${optIdx + 1}`}
                                  className="w-11 h-11 shrink-0 border-2 border-[#111827] bg-white hover:bg-[#FEF2F2] text-[#B91C1C] disabled:opacity-40 flex items-center justify-center"
                                >
                                  <PixelTrash size={14} />
                                </button>
                              </div>
                            ))}
                          </div>

                          <div className="flex flex-wrap items-center gap-5 pt-2">
                            <label className="inline-flex items-center gap-2.5 text-sm font-semibold text-[#111827] min-h-[40px]">
                              <input
                                type="checkbox"
                                checked={Boolean(q.allowOther)}
                                onChange={(e) =>
                                  updateQuestion(q.id, (prev) => ({
                                    ...prev,
                                    allowOther: e.target.checked,
                                  }))
                                }
                                className="w-4 h-4 accent-[#2563EB]"
                              />
                              <span>Izinkan opsi &ldquo;Lainnya&rdquo;</span>
                            </label>

                            {q.type === "multiple_choice" && (
                              <div className="inline-flex items-center gap-2">
                                <label
                                  htmlFor={`${q.id}-max-select`}
                                  className="text-xs font-bold text-[#111827]"
                                >
                                  Maksimal Pilihan:
                                </label>
                                <input
                                  id={`${q.id}-max-select`}
                                  type="text"
                                  inputMode="numeric"
                                  placeholder="Bebas"
                                  value={q.maxSelect ? String(q.maxSelect) : ""}
                                  onChange={(e) => {
                                    const raw = e.target.value.trim();
                                    const num = raw ? Number(raw) : undefined;
                                    updateQuestion(q.id, (prev) => ({
                                      ...prev,
                                      maxSelect:
                                        num && Number.isInteger(num) && num >= 1 && num <= 10
                                          ? num
                                          : undefined,
                                    }));
                                  }}
                                  className="pixel-input w-24 min-h-[40px] py-1 text-sm text-center"
                                />
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Required Toggle (locked for Q1) */}
                      {q.number !== 1 && (
                        <div className="pt-2 border-t-2 border-[#E5DFD3]">
                          <label className="inline-flex items-center gap-2.5 text-sm font-semibold text-[#111827] min-h-[40px]">
                            <input
                              type="checkbox"
                              checked={q.required}
                              onChange={(e) =>
                                updateQuestion(q.id, (prev) => ({
                                  ...prev,
                                  required: e.target.checked,
                                }))
                              }
                              className="w-4 h-4 accent-[#2563EB]"
                            />
                            <span>Pertanyaan wajib diisi</span>
                          </label>
                        </div>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>

          {/* Bottom Sticky Save Strip */}
          <div className="flex justify-end pt-2">
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSaveAll()}
              className="pixel-btn pixel-btn-primary font-pixel text-sm px-6"
            >
              {saving ? "MENYIMPAN..." : "SIMPAN SEMUA SOAL"}
            </button>
          </div>
        </div>
      )}

      {/* Native <dialog> Reset Questions Confirmation */}
      <dialog
        ref={resetDialogRef}
        aria-labelledby="reset-questions-title"
        className="pixel-dialog max-w-md"
        onClick={(e) => {
          if (e.target === resetDialogRef.current) {
            resetDialogRef.current?.close();
          }
        }}
      >
        <div className="p-6 space-y-4">
          <h1
            id="reset-questions-title"
            className="font-pixel text-base text-[#111827]"
          >
            Reset Semua Soal ke Default?
          </h1>
          <p className="text-sm text-[#4B5563] leading-relaxed">
            Seluruh 19 pertanyaan dan kartu pengantar Agen AI akan dikembalikan
            ke spesifikasi PRD awal. Data jawaban responden yang sudah masuk
            tidak terpengaruh.
          </p>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              autoFocus
              disabled={resetting}
              onClick={() => resetDialogRef.current?.close()}
              className="pixel-btn pixel-btn-white text-sm"
            >
              Batal
            </button>
            <button
              type="button"
              disabled={resetting}
              onClick={() => void handleConfirmReset()}
              className="pixel-btn pixel-btn-yellow text-sm"
            >
              {resetting ? "Mereset..." : "Ya, Reset Soal"}
            </button>
          </div>
        </div>
      </dialog>
    </AdminShell>
  );
}

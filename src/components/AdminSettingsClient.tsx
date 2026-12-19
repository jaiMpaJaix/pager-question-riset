"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { LandingConfig, SurveySiteConfig } from "@/lib/survey-config";
import { AdminShell } from "./AdminShell";
import { PagerMascot } from "./PagerMascot";
import { ToastNotification } from "./ToastRegion";

interface SettingsApiResponse {
  storageBackend: string;
  totalRespondents: number;
  config: SurveySiteConfig;
  error?: string;
}

const TARGET_PRESETS = [50, 100, 150, 250, 500];

export function AdminSettingsClient() {
  const [storageBackend, setStorageBackend] = useState<string | undefined>();
  const [totalRespondents, setTotalRespondents] = useState<number>(0);
  const [targetInput, setTargetInput] = useState<string>("50");
  const [landing, setLanding] = useState<LandingConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const resetDialogRef = useRef<HTMLDialogElement>(null);

  const loadSettings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/settings", { cache: "no-store" });
      const json = (await res.json()) as SettingsApiResponse;
      if (!res.ok) {
        setError(json.error || "Gagal memuat pengaturan halaman utama.");
        setLoading(false);
        return;
      }
      setStorageBackend(json.storageBackend);
      setTotalRespondents(json.totalRespondents);
      setTargetInput(String(json.config.targetRespondents));
      setLanding(json.config.landing);
    } catch {
      setError("Koneksi terputus saat memuat pengaturan.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSettings();
  }, [loadSettings]);

  const updateLandingField = <K extends keyof LandingConfig>(
    key: K,
    value: LandingConfig[K]
  ) => {
    setFormError(null);
    setLanding((prev) => (prev ? { ...prev, [key]: value } : prev));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!landing) return;

    const targetNum = Number(targetInput);
    if (!Number.isInteger(targetNum) || targetNum < 1 || targetNum > 100000) {
      setFormError("Target total responden harus angka bulat antara 1 sampai 100.000.");
      return;
    }

    setSaving(true);
    setFormError(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetRespondents: targetNum,
          landing,
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        config?: SurveySiteConfig;
        error?: string;
      };
      if (!res.ok || !json.config) {
        setFormError(json.error || "Gagal menyimpan perubahan pengaturan.");
        setSaving(false);
        return;
      }

      setTargetInput(String(json.config.targetRespondents));
      setLanding(json.config.landing);
      setToastMsg(
        "Target responden dan pesan halaman utama berhasil diperbarui."
      );
    } catch {
      setFormError("Gagal terhubung ke server saat menyimpan pengaturan.");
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
        body: JSON.stringify({ scope: "landing" }),
      });
      const json = (await res.json()) as {
        config?: SurveySiteConfig;
        error?: string;
      };
      if (!res.ok || !json.config) {
        setToastMsg(json.error || "Gagal mereset pesan halaman utama.");
        setResetting(false);
        return;
      }
      setLanding(json.config.landing);
      resetDialogRef.current?.close();
      setToastMsg("Pesan halaman utama dikembalikan ke teks default.");
    } catch {
      setToastMsg("Koneksi gagal saat mereset pengaturan.");
    } finally {
      setResetting(false);
    }
  };

  const currentTargetNumber = Math.max(1, Number(targetInput) || 50);

  return (
    <AdminShell
      title="Halaman Utama & Target"
      subtitle="Atur target total responden serta ubah pesan pembuka di halaman utama survei"
      storageBackend={storageBackend}
      totalRespondents={totalRespondents}
      targetRespondents={currentTargetNumber}
    >
      <ToastNotification
        message={toastMsg}
        onDismiss={() => setToastMsg(null)}
      />

      {loading && (
        <div className="pixel-card p-6 bg-white flex items-center gap-4">
          <PagerMascot mood="thinking" size={56} compact />
          <p className="font-pixel text-sm text-[#111827]">
            Memuat pengaturan survei...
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
            onClick={() => void loadSettings()}
            className="pixel-btn pixel-btn-primary text-sm"
          >
            Muat Ulang
          </button>
        </div>
      )}

      {!loading && !error && landing && (
        <form onSubmit={handleSave} className="space-y-6">
          {/* Card 1: Edit Target Total Responden */}
          <section className="pixel-card p-5 sm:p-6 bg-white space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b-2 border-[#111827]">
              <div>
                <h2 className="font-pixel text-sm sm:text-base text-[#111827]">
                  1. TARGET TOTAL RESPONDEN
                </h2>
                <p className="text-xs text-[#4B5563] mt-0.5">
                  Naikkan angka target kapan saja apabila jumlah responden
                  melampaui perkiraan awal.
                </p>
              </div>
              <span className="font-pixel text-xs bg-[#FAF6EE] border-2 border-[#111827] px-3 py-1 text-[#2563EB]">
                Terkumpul: {totalRespondents}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
              <div className="md:col-span-5 space-y-1.5">
                <label
                  htmlFor="settings-target-respondents"
                  className="block text-sm font-bold text-[#111827]"
                >
                  Target Jumlah Responden
                </label>
                <input
                  id="settings-target-respondents"
                  type="text"
                  inputMode="numeric"
                  required
                  value={targetInput}
                  onChange={(e) => {
                    setFormError(null);
                    setTargetInput(e.target.value);
                  }}
                  className="pixel-input font-pixel text-base"
                />
              </div>

              <div className="md:col-span-7 space-y-1.5">
                <span className="block text-xs font-bold text-[#4B5563]">
                  Pilihan Cepat Target
                </span>
                <div className="flex flex-wrap gap-2">
                  {TARGET_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        setFormError(null);
                        setTargetInput(String(preset));
                      }}
                      className={`min-h-[44px] px-3.5 border-2 border-[#111827] font-pixel text-xs ${
                        Number(targetInput) === preset
                          ? "bg-[#FACC15] text-[#111827] shadow-[2px_2px_0px_#111827]"
                          : "bg-white text-[#111827] hover:bg-[#FAF6EE]"
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Card 2: Edit Pesan Halaman Utama */}
          <section className="pixel-card p-5 sm:p-6 bg-white space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b-2 border-[#111827]">
              <div>
                <h2 className="font-pixel text-sm sm:text-base text-[#111827]">
                  2. PESAN HALAMAN UTAMA (/)
                </h2>
                <p className="text-xs text-[#4B5563] mt-0.5">
                  Perubahan langsung tampil di halaman pembuka responden setelah
                  disimpan.
                </p>
              </div>
              <Link
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className="pixel-btn pixel-btn-white text-xs min-h-[44px] px-3"
              >
                Pratinjau Halaman Utama
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="hero-title"
                  className="block text-sm font-bold text-[#111827]"
                >
                  Judul Utama (Hero)
                </label>
                <input
                  id="hero-title"
                  type="text"
                  required
                  maxLength={80}
                  value={landing.heroTitle}
                  onChange={(e) =>
                    updateLandingField("heroTitle", e.target.value)
                  }
                  className="pixel-input"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="start-button-label"
                  className="block text-sm font-bold text-[#111827]"
                >
                  Teks Tombol Mulai Survei
                </label>
                <input
                  id="start-button-label"
                  type="text"
                  required
                  maxLength={40}
                  value={landing.startButtonLabel}
                  onChange={(e) =>
                    updateLandingField("startButtonLabel", e.target.value)
                  }
                  className="pixel-input"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="estimated-time"
                  className="block text-sm font-bold text-[#111827]"
                >
                  Label Estimasi Waktu
                </label>
                <input
                  id="estimated-time"
                  type="text"
                  required
                  maxLength={40}
                  value={landing.estimatedTimeLabel}
                  onChange={(e) =>
                    updateLandingField("estimatedTimeLabel", e.target.value)
                  }
                  className="pixel-input"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="privacy-badge"
                  className="block text-sm font-bold text-[#111827]"
                >
                  Label Badge Privasi
                </label>
                <input
                  id="privacy-badge"
                  type="text"
                  required
                  maxLength={40}
                  value={landing.privacyBadgeLabel}
                  onChange={(e) =>
                    updateLandingField("privacyBadgeLabel", e.target.value)
                  }
                  className="pixel-input"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="hero-subtitle"
                className="block text-sm font-bold text-[#111827]"
              >
                Subjudul Utama
              </label>
              <input
                id="hero-subtitle"
                type="text"
                required
                maxLength={220}
                value={landing.heroSubtitle}
                onChange={(e) =>
                  updateLandingField("heroSubtitle", e.target.value)
                }
                className="pixel-input"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="hero-description"
                className="block text-sm font-bold text-[#111827]"
              >
                Pesan / Deskripsi Pembuka
              </label>
              <textarea
                id="hero-description"
                rows={3}
                required
                maxLength={800}
                value={landing.heroDescription}
                onChange={(e) =>
                  updateLandingField("heroDescription", e.target.value)
                }
                className="pixel-input resize-y"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="mascot-welcome"
                  className="block text-sm font-bold text-[#111827]"
                >
                  Pesan Maskot (Sebelum Centang Persetujuan)
                </label>
                <textarea
                  id="mascot-welcome"
                  rows={2}
                  required
                  maxLength={300}
                  value={landing.mascotWelcomeSpeech}
                  onChange={(e) =>
                    updateLandingField("mascotWelcomeSpeech", e.target.value)
                  }
                  className="pixel-input resize-y"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="mascot-ready"
                  className="block text-sm font-bold text-[#111827]"
                >
                  Pesan Maskot (Setelah Centang Persetujuan)
                </label>
                <textarea
                  id="mascot-ready"
                  rows={2}
                  required
                  maxLength={300}
                  value={landing.mascotReadySpeech}
                  onChange={(e) =>
                    updateLandingField("mascotReadySpeech", e.target.value)
                  }
                  className="pixel-input resize-y"
                />
              </div>
            </div>

            {/* Consent Card Section */}
            <div className="pt-3 border-t-2 border-[#E5DFD3] space-y-4">
              <h3 className="font-pixel text-xs text-[#111827]">
                KARTU PERSETUJUAN (BAGIAN 0)
              </h3>

              <div className="space-y-1.5">
                <label
                  htmlFor="consent-title"
                  className="block text-sm font-bold text-[#111827]"
                >
                  Judul Kartu Persetujuan
                </label>
                <input
                  id="consent-title"
                  type="text"
                  required
                  maxLength={120}
                  value={landing.consentCardTitle}
                  onChange={(e) =>
                    updateLandingField("consentCardTitle", e.target.value)
                  }
                  className="pixel-input"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="consent-desc"
                  className="block text-sm font-bold text-[#111827]"
                >
                  Deskripsi Kartu Persetujuan
                </label>
                <textarea
                  id="consent-desc"
                  rows={3}
                  required
                  maxLength={600}
                  value={landing.consentCardDescription}
                  onChange={(e) =>
                    updateLandingField("consentCardDescription", e.target.value)
                  }
                  className="pixel-input resize-y"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="consent-statement"
                  className="block text-sm font-bold text-[#111827]"
                >
                  Teks Kotak Centang Persetujuan Wajib (Q1)
                </label>
                <textarea
                  id="consent-statement"
                  rows={3}
                  required
                  maxLength={600}
                  value={landing.consentStatement}
                  onChange={(e) =>
                    updateLandingField("consentStatement", e.target.value)
                  }
                  className="pixel-input resize-y"
                />
              </div>
            </div>

            {/* Footer Copy */}
            <div className="pt-3 border-t-2 border-[#E5DFD3] grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="footer-left"
                  className="block text-sm font-bold text-[#111827]"
                >
                  Catatan Footer Kiri
                </label>
                <input
                  id="footer-left"
                  type="text"
                  required
                  maxLength={200}
                  value={landing.footerLeftText}
                  onChange={(e) =>
                    updateLandingField("footerLeftText", e.target.value)
                  }
                  className="pixel-input"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="footer-right"
                  className="block text-sm font-bold text-[#111827]"
                >
                  Catatan Footer Kanan
                </label>
                <input
                  id="footer-right"
                  type="text"
                  required
                  maxLength={200}
                  value={landing.footerRightText}
                  onChange={(e) =>
                    updateLandingField("footerRightText", e.target.value)
                  }
                  className="pixel-input"
                />
              </div>
            </div>
          </section>

          {formError && (
            <div
              role="alert"
              className="p-4 bg-[#FEF2F2] border-2 border-[#B91C1C] text-sm font-semibold text-[#B91C1C]"
            >
              {formError}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={() => resetDialogRef.current?.showModal()}
              className="pixel-btn pixel-btn-white text-sm"
            >
              Kembalikan Teks Default
            </button>

            <button
              type="submit"
              disabled={saving}
              className="pixel-btn pixel-btn-primary font-pixel text-sm px-6"
            >
              {saving ? "MENYIMPAN..." : "SIMPAN PENGATURAN"}
            </button>
          </div>
        </form>
      )}

      {/* Native <dialog> Reset Confirmation */}
      <dialog
        ref={resetDialogRef}
        aria-labelledby="reset-landing-title"
        className="pixel-dialog max-w-md"
        onClick={(e) => {
          if (e.target === resetDialogRef.current) {
            resetDialogRef.current?.close();
          }
        }}
      >
        <div className="p-6 space-y-4">
          <h1
            id="reset-landing-title"
            className="font-pixel text-base text-[#111827]"
          >
            Kembalikan Teks Halaman Utama?
          </h1>
          <p className="text-sm text-[#4B5563] leading-relaxed">
            Seluruh pesan di halaman pembuka akan dikembalikan ke teks bawaan
            PRD PAGER. Target responden dan daftar soal tidak diubah.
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
              {resetting ? "Mereset..." : "Ya, Reset Teks"}
            </button>
          </div>
        </div>
      </dialog>
    </AdminShell>
  );
}

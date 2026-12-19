"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { AdminStatsPayload, DistributionItem } from "@/lib/analytics";
import { AdminShell } from "./AdminShell";
import { PagerMascot } from "./PagerMascot";
import { PixelCopy, PixelEdit, PixelUsers } from "./PixelIcons";
import { ToastNotification } from "./ToastRegion";

const CHART_COLORS = [
  "#2563EB",
  "#FACC15",
  "#22C55E",
  "#EF4444",
  "#111827",
  "#0EA5E9",
];

function formatDurationShort(seconds: number): string {
  if (seconds <= 0) return "0 dtk";
  if (seconds < 60) return `${seconds} dtk`;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}m ${s}d`;
}

function truncateLabel(label: string, maxLen = 34): string {
  if (label.length <= maxLen) return label;
  return `${label.slice(0, maxLen - 1)}...`;
}

export function AdminOverviewClient() {
  const [stats, setStats] = useState<AdminStatsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [editingTarget, setEditingTarget] = useState(false);
  const [targetInput, setTargetInput] = useState("");
  const [savingTarget, setSavingTarget] = useState(false);
  const [targetError, setTargetError] = useState<string | null>(null);

  const fetchStats = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/stats", { cache: "no-store" });
      const data = (await res.json()) as AdminStatsPayload & { error?: string };
      if (!res.ok) {
        setError(data.error || "Gagal memuat data statistik riset.");
        setLoading(false);
        return;
      }
      setStats(data);
    } catch {
      setError("Tidak dapat terhubung ke server untuk memuat statistik.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchStats();
  }, [fetchStats]);

  const handleCopySurveyUrl = async () => {
    const url = window.location.origin;
    try {
      await navigator.clipboard.writeText(url);
      setToastMsg("Tautan survei berhasil disalin.");
    } catch {
      setToastMsg(`Salin tautan secara manual: ${url}`);
    }
  };

  const handleOpenTargetEditor = () => {
    setTargetInput(String(stats?.targetRespondents ?? 50));
    setTargetError(null);
    setEditingTarget(true);
  };

  const handleSaveTarget = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(targetInput);
    if (!Number.isInteger(parsed) || parsed < 1 || parsed > 100000) {
      setTargetError("Masukkan angka bulat antara 1 sampai 100.000.");
      return;
    }

    setSavingTarget(true);
    setTargetError(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetRespondents: parsed }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setTargetError(json.error || "Gagal menyimpan target responden.");
        setSavingTarget(false);
        return;
      }

      setStats((prev) =>
        prev ? { ...prev, targetRespondents: parsed } : prev
      );
      setEditingTarget(false);
      setToastMsg(`Target total responden diubah menjadi ${parsed}.`);
    } catch {
      setTargetError("Koneksi gagal saat menyimpan target responden.");
    } finally {
      setSavingTarget(false);
    }
  };

  const handleCopyRespondentNames = async () => {
    if (!stats || stats.respondentNames.length === 0) return;
    const text = stats.respondentNames
      .map((entry, idx) => `${idx + 1}. ${entry.initial}`)
      .join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setToastMsg(
        `${stats.respondentNames.length} nama pengisi berhasil disalin dalam 1 kolom.`
      );
    } catch {
      setToastMsg("Gagal menyalin otomatis. Salin langsung dari daftar.");
    }
  };

  return (
    <AdminShell
      title="Ringkasan & Grafik"
      subtitle="Agregasi real-time hasil survei riset pasar PAGER"
      storageBackend={stats?.storageBackend}
      totalRespondents={stats?.totalRespondents}
      targetRespondents={stats?.targetRespondents}
    >
      <ToastNotification
        message={toastMsg}
        onDismiss={() => setToastMsg(null)}
      />

      {loading && (
        <div className="pixel-card p-8 flex items-center gap-4">
          <PagerMascot mood="thinking" size={64} compact />
          <div>
            <p className="font-pixel text-sm text-[#111827]">
              Memuat statistik survei...
            </p>
            <p className="text-sm text-[#4B5563] mt-1">
              Menghitung KPI, distribusi segmen, dan skor skala linier.
            </p>
          </div>
        </div>
      )}

      {!loading && error && (
        <div
          role="alert"
          className="pixel-card p-6 bg-[#FEF2F2] border-[#B91C1C] space-y-4"
        >
          <h2 className="font-pixel text-base text-[#B91C1C]">
            Gagal Memuat Data Riset
          </h2>
          <p className="text-sm text-[#111827]">{error}</p>
          <button
            type="button"
            onClick={() => void fetchStats()}
            className="pixel-btn pixel-btn-primary text-sm"
          >
            Muat Ulang Data
          </button>
        </div>
      )}

      {!loading && !error && stats && (
        <div className="space-y-6">
          {/* Welcome Banner inspired by Tech League Dashboard */}
          <section className="pixel-card-lg p-5 sm:p-6 bg-white flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
            <div className="space-y-1.5">
              <h2 className="font-pixel text-2xl sm:text-3xl text-[#111827]">
                Halo, Tim PAGER.
              </h2>
              <p className="text-sm sm:text-base text-[#4B5563]">
                Pantau validasi masalah, kebutuhan Agen AI, dan kesediaan
                membayar responden secara langsung dari satu layar.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleCopySurveyUrl}
                  className="pixel-btn pixel-btn-yellow text-xs sm:text-sm min-h-[44px]"
                >
                  <PixelCopy size={15} />
                  <span>Salin Tautan Survei</span>
                </button>
                <Link
                  href="/admin/responses"
                  className="pixel-btn pixel-btn-white text-xs sm:text-sm min-h-[44px]"
                >
                  Lihat Tabel Responden
                </Link>
                <Link
                  href="/admin/settings"
                  className="pixel-btn pixel-btn-white text-xs sm:text-sm min-h-[44px]"
                >
                  Edit Halaman Utama
                </Link>
                <Link
                  href="/admin/questions"
                  className="pixel-btn pixel-btn-white text-xs sm:text-sm min-h-[44px]"
                >
                  Edit Soal (19)
                </Link>
              </div>
            </div>
            <div className="shrink-0">
              <PagerMascot
                mood={stats.totalRespondents > 0 ? "happy" : "idle"}
                size={84}
                compact
              />
            </div>
          </section>

          {/* Honest Empty State + Inline Target Editor when 0 respondents */}
          {stats.totalRespondents === 0 ? (
            <div className="space-y-5">
              <section className="pixel-card p-5 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-pixel text-[#4B5563]">
                    TARGET TOTAL RESPONDEN SAAT INI
                  </div>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="font-pixel text-2xl text-[#2563EB]">
                      0 / {stats.targetRespondents}
                    </span>
                    <span className="text-xs font-semibold text-[#4B5563]">
                      responden
                    </span>
                  </div>
                </div>

                {editingTarget ? (
                  <form
                    onSubmit={handleSaveTarget}
                    className="flex flex-wrap items-center gap-2"
                  >
                    <label htmlFor="empty-target-input" className="visually-hidden">
                      Target responden baru
                    </label>
                    <input
                      id="empty-target-input"
                      type="text"
                      inputMode="numeric"
                      value={targetInput}
                      onChange={(e) => setTargetInput(e.target.value)}
                      className="pixel-input w-28 min-h-[44px] py-1.5 text-sm font-bold"
                    />
                    <button
                      type="submit"
                      disabled={savingTarget}
                      className="pixel-btn pixel-btn-primary text-xs min-h-[44px] px-3"
                    >
                      {savingTarget ? "Menyimpan..." : "Simpan"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingTarget(false)}
                      className="pixel-btn pixel-btn-white text-xs min-h-[44px] px-3"
                    >
                      Batal
                    </button>
                    {targetError && (
                      <p className="w-full text-xs font-semibold text-[#B91C1C]">
                        {targetError}
                      </p>
                    )}
                  </form>
                ) : (
                  <button
                    type="button"
                    onClick={handleOpenTargetEditor}
                    className="pixel-btn pixel-btn-white text-xs min-h-[44px] px-3.5"
                  >
                    <PixelEdit size={14} />
                    <span>Edit Target Respon</span>
                  </button>
                )}
              </section>

              <section className="pixel-card p-6 sm:p-8 bg-white text-center space-y-4">
                <h3 className="font-pixel text-lg text-[#111827]">
                  Belum Ada Responden Tercatat
                </h3>
                <p className="text-sm sm:text-base text-[#4B5563] max-w-lg mx-auto">
                  Grafik, angka KPI, dan daftar satu kolom nama pengisi akan
                  terisi otomatis begitu responden pertama mengirimkan jawaban
                  survei.
                </p>
                <div className="flex flex-wrap justify-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={handleCopySurveyUrl}
                    className="pixel-btn pixel-btn-primary text-sm"
                  >
                    Salin Tautan Survei
                  </button>
                  <Link href="/" className="pixel-btn pixel-btn-white text-sm">
                    Buka Formulir Survei
                  </Link>
                </div>
              </section>
            </div>
          ) : (
            <>
              {/* 4 KPI Cards */}
              <section
                aria-label="Indikator kinerja utama riset"
                className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
              >
                <article className="pixel-card p-5 bg-white flex flex-col justify-between gap-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-xs font-pixel text-[#4B5563]">
                      TOTAL RESPONDEN
                    </div>
                    {!editingTarget && (
                      <button
                        type="button"
                        onClick={handleOpenTargetEditor}
                        className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-bold border-2 border-[#111827] bg-[#FAF6EE] hover:bg-[#FEF9C3] text-[#111827]"
                      >
                        <PixelEdit size={12} />
                        <span>Edit Target</span>
                      </button>
                    )}
                  </div>

                  {editingTarget ? (
                    <form onSubmit={handleSaveTarget} className="space-y-2">
                      <label
                        htmlFor="kpi-target-input"
                        className="block text-xs font-bold text-[#111827]"
                      >
                        Ubah Target Responden
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          id="kpi-target-input"
                          type="text"
                          inputMode="numeric"
                          value={targetInput}
                          onChange={(e) => setTargetInput(e.target.value)}
                          className="pixel-input min-h-[44px] py-1.5 text-sm font-bold"
                        />
                      </div>
                      {targetError && (
                        <p className="text-xs font-semibold text-[#B91C1C]">
                          {targetError}
                        </p>
                      )}
                      <div className="flex items-center gap-2">
                        <button
                          type="submit"
                          disabled={savingTarget}
                          className="pixel-btn pixel-btn-primary text-xs min-h-[44px] px-3 flex-1"
                        >
                          {savingTarget ? "Menyimpan..." : "Simpan"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingTarget(false)}
                          className="pixel-btn pixel-btn-white text-xs min-h-[44px] px-3"
                        >
                          Batal
                        </button>
                      </div>
                    </form>
                  ) : (
                    <>
                      <div className="flex items-baseline gap-2 flex-wrap">
                        <span className="font-pixel text-3xl text-[#2563EB]">
                          {stats.totalRespondents}
                        </span>
                        <span className="text-sm font-bold text-[#4B5563]">
                          / {stats.targetRespondents} target
                        </span>
                      </div>
                      <div className="space-y-1.5">
                        <div className="w-full h-3 bg-[#FAF6EE] border-2 border-[#111827]">
                          <div
                            className="h-full bg-[#22C55E]"
                            style={{
                              width: `${Math.min(
                                100,
                                Math.round(
                                  (stats.totalRespondents /
                                    stats.targetRespondents) *
                                    100
                                )
                              )}%`,
                            }}
                          />
                        </div>
                        <p className="text-xs font-semibold text-[#4B5563]">
                          {stats.totalRespondents > stats.targetRespondents
                            ? `Melampaui target (+${
                                stats.totalRespondents - stats.targetRespondents
                              } responden)`
                            : `${Math.round(
                                (stats.totalRespondents /
                                  stats.targetRespondents) *
                                  100
                              )}% dari target tercapai`}
                        </p>
                      </div>
                    </>
                  )}
                </article>

                <article className="pixel-card p-5 bg-white flex flex-col justify-between gap-3">
                  <div className="text-xs font-pixel text-[#4B5563]">
                    RATA-RATA DURASI
                  </div>
                  <div className="font-pixel text-3xl text-[#111827]">
                    {formatDurationShort(stats.avgDurationSeconds)}
                  </div>
                  <p className="text-xs font-medium text-[#4B5563]">
                    Membantu deteksi jawaban tergesa-gesa
                  </p>
                </article>

                <article className="pixel-card p-5 bg-white flex flex-col justify-between gap-3">
                  <div className="text-xs font-pixel text-[#4B5563]">
                    MINAT ADOPSI TINGGI
                  </div>
                  <div className="font-pixel text-3xl text-[#15803D]">
                    {stats.highAdoptionPercent}%
                  </div>
                  <p className="text-xs font-medium text-[#4B5563]">
                    {stats.highAdoptionCount} dari {stats.totalRespondents} pilih
                    skor 4 atau 5 (Q18)
                  </p>
                </article>

                <article className="pixel-card p-5 bg-white flex flex-col justify-between gap-3">
                  <div className="text-xs font-pixel text-[#4B5563]">
                    KESEDIAAN BAYAR (WTP)
                  </div>
                  <div className="font-pixel text-3xl text-[#111827]">
                    {stats.wtpPercent}%
                  </div>
                  <p className="text-xs font-medium text-[#4B5563]">
                    {stats.wtpCount} dari {stats.totalRespondents} bersedia di
                    atas Rp0 (Q16)
                  </p>
                </article>
              </section>

              {/* Single-Column Respondent Names Directory */}
              <section className="pixel-card bg-white overflow-hidden">
                <div className="px-5 py-4 bg-[#FAF6EE] border-b-2 border-[#111827] flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="w-8 h-8 bg-[#2563EB] text-white border-2 border-[#111827] flex items-center justify-center">
                      <PixelUsers size={16} />
                    </span>
                    <div>
                      <h3 className="font-pixel text-xs sm:text-sm text-[#111827]">
                        DAFTAR NAMA / INISIAL PENGISI ({stats.respondentNames.length})
                      </h3>
                      <p className="text-xs text-[#4B5563]">
                        Seluruh nama atau inisial pengisi terdata rapi dalam satu
                        kolom
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void handleCopyRespondentNames()}
                      className="pixel-btn pixel-btn-yellow text-xs min-h-[44px] px-3"
                    >
                      <PixelCopy size={14} />
                      <span>Salin Kolom Nama</span>
                    </button>
                    <Link
                      href="/admin/responses"
                      className="pixel-btn pixel-btn-white text-xs min-h-[44px] px-3"
                    >
                      Detail Lengkap
                    </Link>
                  </div>
                </div>

                <ol className="divide-y-2 divide-[#E5DFD3] max-h-[340px] overflow-y-auto">
                  {stats.respondentNames.map((entry, idx) => (
                    <li
                      key={entry.id}
                      className="px-5 py-3 flex items-center justify-between gap-4 hover:bg-[#FAF6EE]/80"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="font-pixel text-xs bg-[#111827] text-white px-2 py-0.5 shrink-0">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <span className="font-bold text-sm sm:text-base text-[#111827] truncate">
                          {entry.initial}
                        </span>
                      </div>
                      <div className="flex items-center gap-2.5 shrink-0 text-xs">
                        <span className="hidden sm:inline-block text-[#4B5563] font-medium max-w-[200px] truncate">
                          {entry.status}
                        </span>
                        <span className="font-pixel text-[11px] bg-[#FAF6EE] border border-[#111827] px-2 py-0.5 text-[#111827]">
                          Minat {entry.adoptionScore}/5
                        </span>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>

              {/* Linear Scale Averages (Q6, Q10, Q18) */}
              <section className="pixel-card p-5 sm:p-6 bg-white space-y-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-[#111827] pb-3">
                  <h3 className="font-pixel text-sm sm:text-base text-[#111827]">
                    RATA-RATA SKOR SKALA LINIER (1 SAMPAI 5)
                  </h3>
                  <span className="text-xs font-bold text-[#4B5563]">
                    Q6, Q10, dan Q18
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <ScaleMeterCard
                    code="Q06"
                    title="Frekuensi Membandingkan Harga"
                    score={stats.scaleAverages.q6CompareFreq}
                    barColor="#2563EB"
                  />
                  <ScaleMeterCard
                    code="Q10"
                    title="Frekuensi Menyesal Setelah Beli"
                    score={stats.scaleAverages.q10RegretFreq}
                    barColor="#FACC15"
                  />
                  <ScaleMeterCard
                    code="Q18"
                    title="Kemungkinan Mencoba PAGER"
                    score={stats.scaleAverages.q18AdoptionScore}
                    barColor="#22C55E"
                  />
                </div>
              </section>

              {/* Donut Charts Row: Q3 Age, Q4 Status, Q15 Business Model */}
              <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                <DonutChartCard
                  code="Q03"
                  title="Rentang Usia Responden"
                  items={stats.distributions.q3AgeRange}
                />
                <DonutChartCard
                  code="Q04"
                  title="Segmen Aktivitas Utama"
                  items={stats.distributions.q4Status}
                />
                <DonutChartCard
                  code="Q15"
                  title="Model Layanan Paling Nyaman"
                  items={stats.distributions.q15BusinessModel}
                />
              </section>

              {/* Horizontal Bar Charts: Q8, Q11, Q12, Q16 */}
              <section className="grid grid-cols-1 xl:grid-cols-2 gap-5">
                <HorizontalBarCard
                  code="Q08"
                  title="Kendala Terbesar Saat Membandingkan Harga"
                  subtitle="Responden boleh memilih hingga 3 kendala"
                  items={stats.distributions.q8PainPoints}
                  color="#EF4444"
                />
                <HorizontalBarCard
                  code="Q11"
                  title="Tugas Otomatis Agen AI Paling Dibutuhkan"
                  subtitle="Responden boleh memilih hingga 3 fitur"
                  items={stats.distributions.q11AiTasks}
                  color="#2563EB"
                />
                <HorizontalBarCard
                  code="Q12"
                  title="Tingkat Kendali Human-in-the-Loop"
                  subtitle="Sejauh mana pengguna ingin memberi persetujuan"
                  items={stats.distributions.q12HitlLevel}
                  color="#FACC15"
                />
                <HorizontalBarCard
                  code="Q16"
                  title="Biaya Langganan Wajar per Bulan (WTP)"
                  subtitle="Kesediaan membayar untuk fitur premium Agen AI"
                  items={stats.distributions.q16WtpPrice}
                  color="#22C55E"
                />
              </section>
            </>
          )}
        </div>
      )}
    </AdminShell>
  );
}

function ScaleMeterCard({
  code,
  title,
  score,
  barColor,
}: {
  code: string;
  title: string;
  score: number;
  barColor: string;
}) {
  const pct = Math.min(100, Math.max(0, (score / 5) * 100));
  return (
    <div className="p-4 bg-[#FAF6EE] border-2 border-[#111827] space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="bg-[#111827] text-white font-pixel text-[11px] px-2 py-0.5">
          {code}
        </span>
        <span className="font-pixel text-lg text-[#111827]">
          {score.toFixed(2)} <span className="text-xs text-[#4B5563]">/ 5</span>
        </span>
      </div>
      <p className="text-sm font-bold text-[#111827] leading-snug">{title}</p>
      <div className="w-full h-3 bg-white border-2 border-[#111827]">
        <div
          className="h-full"
          style={{ width: `${pct}%`, backgroundColor: barColor }}
        />
      </div>
    </div>
  );
}

function DonutChartCard({
  code,
  title,
  items,
}: {
  code: string;
  title: string;
  items: DistributionItem[];
}) {
  return (
    <article className="pixel-card p-5 bg-white flex flex-col gap-4">
      <div className="flex items-center gap-2 border-b-2 border-[#E5DFD3] pb-3">
        <span className="bg-[#2563EB] text-white font-pixel text-[11px] px-2 py-0.5 border border-[#111827]">
          {code}
        </span>
        <h3 className="text-sm font-extrabold text-[#111827] leading-snug">
          {title}
        </h3>
      </div>

      <div className="h-[200px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={items}
              dataKey="count"
              nameKey="label"
              cx="50%"
              cy="50%"
              innerRadius={44}
              outerRadius={76}
              stroke="#111827"
              strokeWidth={2}
            >
              {items.map((item, idx) => (
                <Cell
                  key={item.label}
                  fill={CHART_COLORS[idx % CHART_COLORS.length]}
                />
              ))}
            </Pie>
            <Tooltip
              formatter={(value: number) => [`${value} responden`, "Jumlah"]}
              contentStyle={{
                border: "2px solid #111827",
                boxShadow: "3px 3px 0px #111827",
                borderRadius: "2px",
                fontSize: "12px",
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <ul className="space-y-1.5 text-xs">
        {items.map((item, idx) => (
          <li
            key={item.label}
            className="flex items-start justify-between gap-2"
          >
            <div className="flex items-start gap-2 min-w-0">
              <span
                aria-hidden="true"
                className="w-3 h-3 mt-0.5 shrink-0 border border-[#111827]"
                style={{
                  backgroundColor: CHART_COLORS[idx % CHART_COLORS.length],
                }}
              />
              <span className="text-[#111827] font-medium leading-snug break-words">
                {item.label}
              </span>
            </div>
            <span className="font-bold text-[#111827] shrink-0">
              {item.count} ({item.percentage}%)
            </span>
          </li>
        ))}
      </ul>
    </article>
  );
}

function HorizontalBarCard({
  code,
  title,
  subtitle,
  items,
  color,
}: {
  code: string;
  title: string;
  subtitle: string;
  items: DistributionItem[];
  color: string;
}) {
  const chartData = items.map((item) => ({
    ...item,
    shortLabel: truncateLabel(item.label, 30),
  }));
  const chartHeight = Math.max(220, chartData.length * 46);

  return (
    <article className="pixel-card p-5 bg-white flex flex-col gap-3">
      <div className="border-b-2 border-[#E5DFD3] pb-3">
        <div className="flex items-center gap-2">
          <span className="bg-[#111827] text-white font-pixel text-[11px] px-2 py-0.5">
            {code}
          </span>
          <h3 className="text-sm sm:text-base font-extrabold text-[#111827]">
            {title}
          </h3>
        </div>
        <p className="text-xs text-[#4B5563] mt-1">{subtitle}</p>
      </div>

      <div style={{ height: chartHeight }} className="w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            layout="vertical"
            margin={{ top: 4, right: 20, left: 4, bottom: 4 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#E5DFD3" />
            <XAxis
              type="number"
              allowDecimals={false}
              tick={{ fill: "#111827", fontSize: 12 }}
              stroke="#111827"
            />
            <YAxis
              type="category"
              dataKey="shortLabel"
              width={165}
              tick={{ fill: "#111827", fontSize: 11 }}
              stroke="#111827"
            />
            <Tooltip
              formatter={(value: number, _name, entry) => {
                const payload = entry.payload as DistributionItem;
                return [
                  `${value} responden (${payload.percentage}%)`,
                  payload.label,
                ];
              }}
              contentStyle={{
                border: "2px solid #111827",
                boxShadow: "3px 3px 0px #111827",
                borderRadius: "2px",
                fontSize: "12px",
                maxWidth: "320px",
                whiteSpace: "normal",
              }}
            />
            <Bar
              dataKey="count"
              fill={color}
              stroke="#111827"
              strokeWidth={2}
              radius={[0, 2, 2, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </article>
  );
}

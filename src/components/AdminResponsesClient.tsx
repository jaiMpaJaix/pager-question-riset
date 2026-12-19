"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import type { SurveyResponseRecord } from "@/lib/validation";
import { AdminShell } from "./AdminShell";
import { PagerMascot } from "./PagerMascot";
import {
  PixelClose,
  PixelCopy,
  PixelEye,
  PixelSearch,
  PixelTrash,
} from "./PixelIcons";
import { ToastNotification } from "./ToastRegion";

interface ResponsesApiPayload {
  storageBackend: string;
  targetRespondents?: number;
  total: number;
  filteredTotal: number;
  segments: string[];
  responses: SurveyResponseRecord[];
  error?: string;
}

function formatDateId(iso: string): string {
  try {
    return new Intl.DateTimeFormat("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds} dtk`;
  const mins = Math.floor(seconds / 60);
  const rem = seconds % 60;
  return `${mins}m ${rem}d`;
}

export function AdminResponsesClient() {
  const [data, setData] = useState<ResponsesApiPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [segment, setSegment] = useState("ALL");
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [selectedRecord, setSelectedRecord] =
    useState<SurveyResponseRecord | null>(null);
  const [deleteTarget, setDeleteTarget] =
    useState<SurveyResponseRecord | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const detailDialogRef = useRef<HTMLDialogElement>(null);
  const deleteDialogRef = useRef<HTMLDialogElement>(null);

  const fetchResponses = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (segment !== "ALL") params.set("segment", segment);
      if (appliedSearch.trim()) params.set("search", appliedSearch.trim());
      const query = params.toString();
      const res = await fetch(
        `/api/admin/responses${query ? `?${query}` : ""}`,
        { cache: "no-store" }
      );
      const json = (await res.json()) as ResponsesApiPayload;
      if (!res.ok) {
        setError(json.error || "Gagal memuat daftar responden.");
        setLoading(false);
        return;
      }
      setData(json);
    } catch {
      setError("Gagal terhubung ke server saat memuat daftar responden.");
    } finally {
      setLoading(false);
    }
  }, [segment, appliedSearch]);

  useEffect(() => {
    void fetchResponses();
  }, [fetchResponses]);

  const openDetailModal = (record: SurveyResponseRecord) => {
    setSelectedRecord(record);
    const dialog = detailDialogRef.current;
    if (dialog && !dialog.open) {
      dialog.showModal();
    }
  };

  const closeDetailModal = () => {
    detailDialogRef.current?.close();
    setSelectedRecord(null);
  };

  const openDeleteModal = (record: SurveyResponseRecord) => {
    setDeleteTarget(record);
    const dialog = deleteDialogRef.current;
    if (dialog && !dialog.open) {
      dialog.showModal();
    }
  };

  const closeDeleteModal = () => {
    deleteDialogRef.current?.close();
    setDeleteTarget(null);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(
        `/api/admin/responses/${encodeURIComponent(deleteTarget.id)}`,
        { method: "DELETE" }
      );
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setToastMsg(json.error || "Gagal menghapus data responden.");
        setDeleting(false);
        return;
      }
      const deletedInitial = deleteTarget.q2_initial;
      closeDeleteModal();
      setDeleting(false);
      setToastMsg(`Data responden "${deletedInitial}" berhasil dihapus.`);
      await fetchResponses();
    } catch {
      setDeleting(false);
      setToastMsg("Koneksi gagal saat menghapus data.");
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAppliedSearch(searchInput);
  };

  const handleResetFilters = () => {
    setSegment("ALL");
    setSearchInput("");
    setAppliedSearch("");
  };

  const handleCopyNamesColumn = async () => {
    if (!data || data.responses.length === 0) return;
    const text = data.responses
      .map((row, idx) => `${idx + 1}. ${row.q2_initial}`)
      .join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setToastMsg(
        `${data.responses.length} nama pengisi berhasil disalin dalam 1 kolom.`
      );
    } catch {
      setToastMsg("Gagal menyalin otomatis. Salin langsung dari tabel.");
    }
  };

  return (
    <AdminShell
      title="Data Responden"
      subtitle="Telusuri, filter, inspeksi detail 19 jawaban, atau hapus data uji coba"
      storageBackend={data?.storageBackend}
      totalRespondents={data?.total}
      targetRespondents={data?.targetRespondents}
    >
      <ToastNotification
        message={toastMsg}
        onDismiss={() => setToastMsg(null)}
      />

      <div className="space-y-5">
        {/* Search & Segment Filter Bar */}
        <section className="pixel-card p-4 sm:p-5 bg-white">
          <search>
            <form
              onSubmit={handleSearchSubmit}
              className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
            >
              <div className="md:col-span-5 space-y-1">
                <label
                  htmlFor="search-responses"
                  className="block text-xs font-bold text-[#111827]"
                >
                  Cari Inisial, WTP, atau Kata Kunci
                </label>
                <div className="relative">
                  <input
                    id="search-responses"
                    type="search"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder="Ketik inisial, kendala, atau saran..."
                    enterKeyHint="search"
                    className="pixel-input pr-10"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#4B5563]"
                  >
                    <PixelSearch size={16} />
                  </span>
                </div>
              </div>

              <div className="md:col-span-4 space-y-1">
                <label
                  htmlFor="segment-filter"
                  className="block text-xs font-bold text-[#111827]"
                >
                  Filter Segmen (Q4)
                </label>
                <select
                  id="segment-filter"
                  value={segment}
                  onChange={(e) => setSegment(e.target.value)}
                  className="pixel-input"
                >
                  <option value="ALL">Semua Segmen</option>
                  {(data?.segments || []).map((seg) => (
                    <option key={seg} value={seg}>
                      {seg}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-3 flex gap-2">
                <button
                  type="submit"
                  className="pixel-btn pixel-btn-primary text-xs sm:text-sm flex-1"
                >
                  Cari
                </button>
                {(segment !== "ALL" || appliedSearch) && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="pixel-btn pixel-btn-white text-xs sm:text-sm"
                  >
                    Reset
                  </button>
                )}
              </div>
            </form>
          </search>
        </section>

        {/* Loading State */}
        {loading && (
          <div className="pixel-card p-6 flex items-center gap-4 bg-white">
            <PagerMascot mood="thinking" size={56} compact />
            <p className="font-pixel text-sm text-[#111827]">
              Memuat tabel responden...
            </p>
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div
            role="alert"
            className="pixel-card p-6 bg-[#FEF2F2] border-[#B91C1C] space-y-3"
          >
            <p className="font-pixel text-sm text-[#B91C1C]">{error}</p>
            <button
              type="button"
              onClick={() => void fetchResponses()}
              className="pixel-btn pixel-btn-primary text-sm"
            >
              Coba Lagi
            </button>
          </div>
        )}

        {/* Data / Empty States */}
        {!loading && !error && data && (
          <>
            {data.total === 0 ? (
              <div className="pixel-card p-8 bg-white text-center space-y-3">
                <h2 className="font-pixel text-base text-[#111827]">
                  Belum Ada Data Responden
                </h2>
                <p className="text-sm text-[#4B5563]">
                  Begitu responden menyelesaikan survei, seluruh baris jawaban
                  akan tampil secara real-time di tabel ini.
                </p>
              </div>
            ) : data.responses.length === 0 ? (
              <div className="pixel-card p-8 bg-white text-center space-y-4">
                <h2 className="font-pixel text-base text-[#111827]">
                  Tidak Ada Hasil yang Cocok
                </h2>
                <p className="text-sm text-[#4B5563]">
                  Tidak ditemukan responden untuk filter segmen atau kata kunci
                  yang dipilih.
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="pixel-btn pixel-btn-yellow text-sm"
                >
                  Tampilkan Semua Responden ({data.total})
                </button>
              </div>
            ) : (
              <div className="pixel-card bg-white overflow-hidden">
                <div className="px-4 py-3 border-b-2 border-[#111827] bg-[#FAF6EE] flex flex-wrap items-center justify-between gap-2">
                  <h2
                    id="responses-table-caption"
                    className="font-pixel text-xs sm:text-sm text-[#111827]"
                  >
                    MENAMPILKAN {data.filteredTotal} DARI {data.total} RESPONDEN
                  </h2>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => void handleCopyNamesColumn()}
                      className="inline-flex items-center gap-1.5 min-h-[38px] px-3 border-2 border-[#111827] bg-[#FACC15] shadow-[2px_2px_0px_#111827] text-xs font-bold text-[#111827]"
                    >
                      <PixelCopy size={13} />
                      <span>Salin Kolom Nama</span>
                    </button>
                    <span className="text-xs font-semibold text-[#4B5563]">
                      Diurutkan dari terbaru
                    </span>
                  </div>
                </div>

                <div
                  tabIndex={0}
                  role="region"
                  aria-labelledby="responses-table-caption"
                  className="pager-table-wrap p-3 sm:p-0"
                >
                  <table className="pager-table text-xs sm:text-sm">
                    <thead className="bg-[#111827] text-white">
                      <tr>
                        <th className="text-left font-pixel text-[11px] px-3 py-3 w-12">
                          NO
                        </th>
                        <th className="text-left font-pixel text-[11px] px-3 py-3">
                          NAMA / INISIAL (Q2)
                        </th>
                        <th className="text-left font-pixel text-[11px] px-3 py-3">
                          WAKTU
                        </th>
                        <th className="text-left font-pixel text-[11px] px-3 py-3">
                          SEGMEN (Q4)
                        </th>
                        <th className="text-left font-pixel text-[11px] px-3 py-3">
                          DURASI
                        </th>
                        <th className="text-left font-pixel text-[11px] px-3 py-3">
                          MINAT
                        </th>
                        <th className="text-left font-pixel text-[11px] px-3 py-3">
                          WTP (Q16)
                        </th>
                        <th className="text-right font-pixel text-[11px] px-3 py-3">
                          AKSI
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y-2 divide-[#E5DFD3]">
                      {data.responses.map((row, idx) => (
                        <tr
                          key={row.id}
                          className="hover:bg-[#FAF6EE]/80 transition-colors"
                        >
                          <td
                            data-label="No"
                            className="px-3 py-3 font-pixel text-xs text-[#4B5563]"
                          >
                            {idx + 1}
                          </td>
                          <th
                            scope="row"
                            data-label="Nama / Inisial (Q2)"
                            className="px-3 py-3 text-left font-extrabold text-[#111827] bg-[#FAF6EE]/40"
                          >
                            <div>{row.q2_initial}</div>
                            <div className="font-mono text-[11px] font-normal text-[#4B5563]">
                              #{row.id.slice(0, 8)}
                            </div>
                          </th>
                          <td
                            data-label="Waktu Masuk"
                            className="px-3 py-3 text-[#4B5563] whitespace-nowrap"
                          >
                            {formatDateId(row.created_at)}
                          </td>
                          <td
                            data-label="Segmen (Q4)"
                            className="px-3 py-3 text-[#111827] font-medium"
                          >
                            {row.q4_status}
                          </td>
                          <td
                            data-label="Durasi"
                            className="px-3 py-3 whitespace-nowrap font-semibold text-[#111827]"
                          >
                            {formatDuration(row.duration_seconds)}
                          </td>
                          <td data-label="Minat (Q18)" className="px-3 py-3 whitespace-nowrap">
                            <span
                              className={`inline-block font-pixel text-xs px-2 py-0.5 border-2 border-[#111827] ${
                                row.q18_adoption_score >= 4
                                  ? "bg-[#22C55E] text-[#111827]"
                                  : row.q18_adoption_score === 3
                                    ? "bg-[#FACC15] text-[#111827]"
                                    : "bg-[#FAF6EE] text-[#111827]"
                              }`}
                            >
                              {row.q18_adoption_score}/5
                            </span>
                          </td>
                          <td
                            data-label="WTP (Q16)"
                            className="px-3 py-3 text-[#111827] font-medium"
                          >
                            {row.q16_wtp_price}
                          </td>
                          <td data-label="Aksi" className="px-3 py-3 whitespace-nowrap">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => openDetailModal(row)}
                                className="inline-flex items-center gap-1 min-h-[44px] px-2.5 border-2 border-[#111827] bg-white hover:bg-[#EFF6FF] shadow-[2px_2px_0px_#111827] text-xs font-bold text-[#111827]"
                              >
                                <PixelEye size={14} />
                                <span>Detail</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => openDeleteModal(row)}
                                aria-label={`Hapus data responden ${row.q2_initial}`}
                                className="inline-flex items-center gap-1 min-h-[44px] px-2.5 border-2 border-[#111827] bg-[#DC2626] hover:bg-[#B91C1C] shadow-[2px_2px_0px_#111827] text-xs font-bold text-white"
                              >
                                <PixelTrash size={14} />
                                <span>Hapus</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Native <dialog> Modal: Full 19-Question Response Inspector */}
      <dialog
        ref={detailDialogRef}
        aria-labelledby="detail-dialog-title"
        className="pixel-dialog"
        onClick={(e) => {
          if (e.target === detailDialogRef.current) {
            closeDetailModal();
          }
        }}
      >
        {selectedRecord && (
          <div className="flex flex-col max-h-[86dvh]">
            <div className="px-5 py-4 bg-[#2563EB] text-white border-b-2 border-[#111827] flex items-center justify-between gap-3">
              <div>
                <h1
                  id="detail-dialog-title"
                  className="font-pixel text-base sm:text-lg"
                >
                  DETAIL RESPONDEN: {selectedRecord.q2_initial}
                </h1>
                <p className="text-xs text-white mt-0.5">
                  ID #{selectedRecord.id.slice(0, 8)} |{" "}
                  {formatDateId(selectedRecord.created_at)} | Durasi{" "}
                  {formatDuration(selectedRecord.duration_seconds)}
                </p>
              </div>
              <button
                type="button"
                onClick={closeDetailModal}
                autoFocus
                aria-label="Tutup detail responden"
                className="w-10 h-10 bg-white text-[#111827] border-2 border-[#111827] flex items-center justify-center shrink-0"
              >
                <PixelClose size={16} />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4 text-sm">
              <DetailGroup title="Bagian 0 & 1: Persetujuan dan Profil">
                <DetailRow
                  q="Q1 Persetujuan Anonim"
                  val={selectedRecord.consent_agreed ? "Disetujui" : "Tidak"}
                />
                <DetailRow q="Q2 Inisial / Panggilan" val={selectedRecord.q2_initial} />
                <DetailRow q="Q3 Rentang Usia" val={selectedRecord.q3_age_range} />
                <DetailRow q="Q4 Status / Aktivitas" val={selectedRecord.q4_status} />
                <DetailRow
                  q="Q5 Frekuensi Belanja Online"
                  val={selectedRecord.q5_shopping_freq}
                />
              </DetailGroup>

              <DetailGroup title="Bagian 2: Masalah & Kebiasaan Banding Harga">
                <DetailRow
                  q="Q6 Frekuensi Banding Harga"
                  val={`${selectedRecord.q6_compare_freq} / 5`}
                />
                <DetailRow
                  q="Q7 Rata-rata Waktu Banding"
                  val={selectedRecord.q7_compare_time}
                />
                <DetailRow
                  q="Q8 Kendala Terbesar (Maks 3)"
                  val={selectedRecord.q8_pain_points}
                />
                <DetailRow
                  q="Q9 Cara / Alat Saat Ini"
                  val={selectedRecord.q9_current_tools}
                />
                <DetailRow
                  q="Q10 Frekuensi Menyesal Harga"
                  val={`${selectedRecord.q10_regret_freq} / 5`}
                />
              </DetailGroup>

              <DetailGroup title="Bagian 3: Agen AI & Human-in-the-Loop">
                <DetailRow
                  q="Q11 Tugas Otomatis Favorit (Maks 3)"
                  val={selectedRecord.q11_ai_tasks}
                />
                <DetailRow
                  q="Q12 Kendali Human-in-the-Loop"
                  val={selectedRecord.q12_hitl_level}
                />
                <DetailRow
                  q="Q13 Kekhawatiran Privasi"
                  val={selectedRecord.q13_privacy_concerns}
                />
                <DetailRow
                  q="Q14 Jaminan Kepercayaan"
                  val={selectedRecord.q14_trust_guarantee}
                />
              </DetailGroup>

              <DetailGroup title="Bagian 4 & 5: Bisnis, WTP, Adopsi & Masukan">
                <DetailRow
                  q="Q15 Model Layanan"
                  val={selectedRecord.q15_business_model}
                />
                <DetailRow
                  q="Q16 Harga Langganan Wajar (WTP)"
                  val={selectedRecord.q16_wtp_price}
                />
                <DetailRow
                  q="Q17 Nominal Belanja Bulanan"
                  val={selectedRecord.q17_monthly_spend}
                />
                <DetailRow
                  q="Q18 Skor Minat Mencoba PAGER"
                  val={`${selectedRecord.q18_adoption_score} / 5`}
                />
                <DetailRow
                  q="Q19 Masukan Terbuka"
                  val={selectedRecord.q19_open_feedback || "(Tidak diisi)"}
                />
              </DetailGroup>
            </div>

            <div className="px-5 py-3.5 border-t-2 border-[#111827] bg-[#FAF6EE] flex justify-end">
              <button
                type="button"
                onClick={closeDetailModal}
                className="pixel-btn pixel-btn-white text-sm"
              >
                Tutup
              </button>
            </div>
          </div>
        )}
      </dialog>

      {/* Native <dialog> Modal: Safe Destructive Delete Confirmation */}
      <dialog
        ref={deleteDialogRef}
        aria-labelledby="delete-dialog-title"
        className="pixel-dialog max-w-md"
        onClick={(e) => {
          if (e.target === deleteDialogRef.current) {
            closeDeleteModal();
          }
        }}
      >
        {deleteTarget && (
          <div className="p-6 space-y-4">
            <h1
              id="delete-dialog-title"
              className="font-pixel text-base sm:text-lg text-[#B91C1C]"
            >
              Hapus Data Responden?
            </h1>
            <p className="text-sm text-[#111827] leading-relaxed">
              Anda akan menghapus jawaban milik{" "}
              <span className="font-bold">{deleteTarget.q2_initial}</span> (ID #
              {deleteTarget.id.slice(0, 8)}) secara permanen. Tindakan ini tidak
              dapat dibatalkan.
            </p>
            <div className="flex flex-wrap justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={closeDeleteModal}
                autoFocus
                disabled={deleting}
                className="pixel-btn pixel-btn-white text-sm"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => void confirmDelete()}
                disabled={deleting}
                className="pixel-btn pixel-btn-danger text-sm"
              >
                {deleting ? "Menghapus..." : "Ya, Hapus Permanen"}
              </button>
            </div>
          </div>
        )}
      </dialog>
    </AdminShell>
  );
}

function DetailGroup({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="border-2 border-[#111827] bg-[#FAF6EE]">
      <h2 className="px-3.5 py-2 bg-[#111827] text-white font-pixel text-xs">
        {title}
      </h2>
      <dl className="divide-y divide-[#E5DFD3] bg-white">{children}</dl>
    </section>
  );
}

function DetailRow({ q, val }: { q: string; val: string | string[] }) {
  return (
    <div className="px-3.5 py-2.5 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-3">
      <dt className="sm:col-span-5 font-bold text-[#4B5563] text-xs sm:text-sm">
        {q}
      </dt>
      <dd className="sm:col-span-7 text-[#111827] font-medium">
        {Array.isArray(val) ? (
          <ul className="list-disc pl-4 space-y-1">
            {val.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        ) : (
          val
        )}
      </dd>
    </div>
  );
}

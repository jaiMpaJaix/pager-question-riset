"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import type { SurveyResponseRecord } from "@/lib/validation";
import { AdminShell } from "./AdminShell";
import { PagerMascot } from "./PagerMascot";
import { PixelCopy, PixelQuote, PixelSearch } from "./PixelIcons";
import { ToastNotification } from "./ToastRegion";

interface ResponsesApiPayload {
  storageBackend: string;
  targetRespondents?: number;
  total: number;
  responses: SurveyResponseRecord[];
  error?: string;
}

export function AdminFeedbackClient() {
  const [data, setData] = useState<ResponsesApiPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const fetchFeedback = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/responses", { cache: "no-store" });
      const json = (await res.json()) as ResponsesApiPayload;
      if (!res.ok) {
        setError(json.error || "Gagal memuat masukan kualitatif.");
        setLoading(false);
        return;
      }
      setData(json);
    } catch {
      setError("Koneksi gagal saat memuat masukan kualitatif.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchFeedback();
  }, [fetchFeedback]);

  const feedbackItems = useMemo(() => {
    const allWithText = (data?.responses || []).filter(
      (r) => r.q19_open_feedback && r.q19_open_feedback.trim().length > 0
    );
    const term = query.trim().toLowerCase();
    if (!term) return allWithText;
    return allWithText.filter((r) =>
      [r.q19_open_feedback || "", r.q2_initial, r.q4_status]
        .join(" ")
        .toLowerCase()
        .includes(term)
    );
  }, [data, query]);

  const handleCopyQuote = async (record: SurveyResponseRecord) => {
    const quoteText = `"${record.q19_open_feedback}" (${record.q2_initial}, ${record.q4_status}, Skor Minat ${record.q18_adoption_score}/5)`;
    try {
      await navigator.clipboard.writeText(quoteText);
      setToastMsg("Kutipan responden disalin untuk bahan proposal.");
    } catch {
      setToastMsg("Gagal menyalin otomatis. Salin teks dari kartu.");
    }
  };

  return (
    <AdminShell
      title="Masukan Kualitatif (Q19)"
      subtitle="Kartu kutipan terbuka dari responden siap dipilih untuk Proposal Bisnis"
      storageBackend={data?.storageBackend}
      totalRespondents={data?.total}
      targetRespondents={data?.targetRespondents}
    >
      <ToastNotification
        message={toastMsg}
        onDismiss={() => setToastMsg(null)}
      />

      <div className="space-y-5">
        {/* Search Input */}
        <section className="pixel-card p-4 bg-white">
          <search>
            <label
              htmlFor="search-feedback"
              className="block text-xs font-bold text-[#111827] mb-1.5"
            >
              Filter Kutipan Berdasarkan Kata Kunci atau Segmen
            </label>
            <div className="relative">
              <input
                id="search-feedback"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Contoh: ongkir, Shopee, voucher, mahasiswa..."
                className="pixel-input pr-10"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#4B5563]"
              >
                <PixelSearch size={16} />
              </span>
            </div>
          </search>
        </section>

        {loading && (
          <div className="pixel-card p-6 flex items-center gap-4 bg-white">
            <PagerMascot mood="thinking" size={56} compact />
            <p className="font-pixel text-sm text-[#111827]">
              Memuat masukan kualitatif...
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
              onClick={() => void fetchFeedback()}
              className="pixel-btn pixel-btn-primary text-sm"
            >
              Muat Ulang
            </button>
          </div>
        )}

        {!loading && !error && data && (
          <>
            {feedbackItems.length === 0 ? (
              <div className="pixel-card p-8 bg-white text-center space-y-3">
                <h2 className="font-pixel text-base text-[#111827]">
                  {query.trim()
                    ? "Tidak Ada Kutipan yang Cocok"
                    : "Belum Ada Masukan Terbuka (Q19)"}
                </h2>
                <p className="text-sm text-[#4B5563]">
                  {query.trim()
                    ? "Coba ganti atau hapus kata kunci pencarian."
                    : "Pertanyaan 19 bersifat opsional. Jawaban terbuka yang ditulis responden akan muncul sebagai kartu kutipan di sini."}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {feedbackItems.map((item) => (
                  <article
                    key={item.id}
                    className="pixel-card p-5 bg-white flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 bg-[#FACC15] border-2 border-[#111827] px-2.5 py-0.5 font-pixel text-[11px] text-[#111827]">
                          <PixelQuote size={12} />
                          KUTIPAN Q19
                        </span>
                        <span className="font-pixel text-xs text-[#15803D]">
                          Minat {item.q18_adoption_score}/5
                        </span>
                      </div>

                      <blockquote className="text-base font-medium text-[#111827] leading-relaxed">
                        &ldquo;{item.q19_open_feedback}&rdquo;
                      </blockquote>
                    </div>

                    <footer className="pt-3 border-t-2 border-[#E5DFD3] flex flex-wrap items-center justify-between gap-3">
                      <div className="text-xs">
                        <div className="font-bold text-[#111827]">
                          {item.q2_initial} ({item.q3_age_range})
                        </div>
                        <div className="text-[#4B5563]">
                          {item.q4_status} | WTP: {item.q16_wtp_price}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => void handleCopyQuote(item)}
                        className="inline-flex items-center gap-1.5 min-h-[44px] px-3 border-2 border-[#111827] bg-[#FAF6EE] hover:bg-[#EFF6FF] shadow-[2px_2px_0px_#111827] text-xs font-bold text-[#111827]"
                      >
                        <PixelCopy size={14} />
                        <span>Salin Kutipan</span>
                      </button>
                    </footer>
                  </article>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </AdminShell>
  );
}

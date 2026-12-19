"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { loadCompletion, type CompletionSummary } from "@/lib/survey-storage";
import { PagerMascot } from "./PagerMascot";
import { PixelConfetti } from "./PixelConfetti";
import {
  PixelCheck,
  PixelCopy,
  PixelLogoMark,
  PixelShield,
} from "./PixelIcons";
import { ToastNotification } from "./ToastRegion";

export function ThankYouView() {
  const [summary, setSummary] = useState<CompletionSummary | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    setSummary(loadCompletion());
  }, []);

  const handleCopyShareLink = async () => {
    const shareUrl = window.location.origin;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setToastMsg("Tautan survei berhasil disalin ke clipboard.");
    } catch {
      const input = document.createElement("input");
      input.value = shareUrl;
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      document.body.removeChild(input);
      setToastMsg("Tautan survei berhasil disalin ke clipboard.");
    }
  };

  const formatDuration = (sec: number) => {
    if (sec < 60) return `${sec} detik`;
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    return `${mins} menit ${rem} detik`;
  };

  return (
    <div className="min-h-dvh flex flex-col">
      <PixelConfetti />
      <ToastNotification
        message={toastMsg}
        onDismiss={() => setToastMsg(null)}
      />

      <header className="bg-white border-b-2 border-[#111827]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <PixelLogoMark size={30} />
            <span className="font-pixel text-base text-[#111827]">PAGER</span>
          </Link>
          <Link
            href="/"
            className="text-sm font-bold text-[#1D4ED8] underline underline-offset-4"
          >
            Beranda Survei
          </Link>
        </div>
      </header>

      <main
        id="main-content"
        className="flex-1 flex items-center justify-center px-4 py-10"
      >
        <div className="pixel-card-lg max-w-xl w-full p-6 sm:p-8 bg-white text-center space-y-6">
          {/* Mascot Celebration */}
          <div className="flex justify-center">
            <PagerMascot mood="celebrate" size={104} compact />
          </div>

          {/* Achievement Badge */}
          <div className="inline-flex items-center gap-2 bg-[#FACC15] border-2 border-[#111827] shadow-[4px_4px_0px_#111827] px-4 py-2">
            <span className="w-6 h-6 bg-[#22C55E] border-2 border-[#111827] text-[#111827] flex items-center justify-center">
              <PixelCheck size={14} />
            </span>
            <span className="font-pixel text-xs sm:text-sm text-[#111827]">
              SMART SHOPPER CONTRIBUTOR
            </span>
          </div>

          <div className="space-y-2">
            <h1 className="font-pixel text-2xl sm:text-3xl text-[#111827]">
              TERIMA KASIH{summary?.initial ? `, ${summary.initial}` : ""}!
            </h1>
            <p className="text-base text-[#4B5563] leading-relaxed">
              Seluruh 19 jawabanmu telah tersimpan dengan aman dan anonim. Data
              ini membantu tim PAGER merancang asisten pembanding harga yang
              akurat, transparan, dan sesuai kebutuhan pembeli.
            </p>
          </div>

          {summary && (
            <div className="grid grid-cols-2 gap-3 text-left bg-[#FAF6EE] border-2 border-[#111827] p-4">
              <div>
                <div className="text-xs font-bold text-[#4B5563]">
                  DURASI PENGISIAN
                </div>
                <div className="font-pixel text-sm text-[#111827] mt-1">
                  {formatDuration(summary.durationSeconds)}
                </div>
              </div>
              <div>
                <div className="text-xs font-bold text-[#4B5563]">
                  STATUS DATA
                </div>
                <div className="inline-flex items-center gap-1.5 font-pixel text-sm text-[#15803D] mt-1">
                  <PixelShield size={14} />
                  <span>TERSIMPAN</span>
                </div>
              </div>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="button"
              onClick={handleCopyShareLink}
              className="pixel-btn pixel-btn-primary font-pixel text-xs sm:text-sm flex-1"
            >
              <PixelCopy size={16} />
              <span>BAGIKAN SURVEI INI</span>
            </button>
            <Link
              href="/"
              className="pixel-btn pixel-btn-white text-sm font-bold"
            >
              Kembali ke Beranda
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}

"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { PagerMascot } from "@/components/PagerMascot";
import {
  PixelArrowLeft,
  PixelEye,
  PixelLock,
  PixelLogoMark,
} from "@/components/PixelIcons";

export function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/admin";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as { error?: string };

      if (!res.ok) {
        setError(data.error || "Email atau kata sandi admin tidak valid.");
        setLoading(false);
        return;
      }

      const safeNext = nextPath.startsWith("/admin") ? nextPath : "/admin";
      router.push(safeNext);
      router.refresh();
    } catch {
      setError("Gagal terhubung ke server. Periksa koneksi lalu coba lagi.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-dvh flex flex-col">
      <header className="bg-white border-b-2 border-[#111827]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <PixelLogoMark size={30} />
            <span className="font-pixel text-base text-[#111827]">PAGER</span>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1D4ED8] underline underline-offset-4"
          >
            <PixelArrowLeft size={14} />
            <span>Kembali ke Survei</span>
          </Link>
        </div>
      </header>

      <main
        id="main-content"
        className="flex-1 flex items-center justify-center px-4 py-10"
      >
        <div className="max-w-md w-full space-y-5">
          <PagerMascot
            mood={error ? "thinking" : "idle"}
            size={68}
            speech={
              error
                ? "Kredensial belum cocok. Cek kembali email dan kata sandi adminmu."
                : "Area khusus tim riset PAGER untuk memantau data responden dan ekspor proposal."
            }
            compact
          />

          <div className="pixel-card-lg p-6 sm:p-7 bg-white">
            <div className="flex items-center gap-2 pb-4 mb-5 border-b-2 border-[#111827]">
              <span className="w-8 h-8 bg-[#111827] text-[#FACC15] flex items-center justify-center">
                <PixelLock size={16} />
              </span>
              <div>
                <h1 className="font-pixel text-lg text-[#111827]">
                  LOGIN ADMIN
                </h1>
                <p className="text-xs text-[#4B5563]">
                  Dashboard Analisis Riset PAGER
                </p>
              </div>
            </div>

            <form
              method="post"
              onSubmit={handleSubmit}
              className="space-y-4"
              aria-label="Form login admin"
            >
              <div className="space-y-1.5">
                <label
                  htmlFor="admin-email"
                  className="block text-sm font-bold text-[#111827]"
                >
                  Email Admin
                </label>
                <input
                  id="admin-email"
                  name="email"
                  type="email"
                  autoComplete="username"
                  spellCheck={false}
                  enterKeyHint="next"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="email@domain.com"
                  aria-invalid={error ? "true" : "false"}
                  className="pixel-input"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="admin-password"
                    className="block text-sm font-bold text-[#111827]"
                  >
                    Kata Sandi
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-pressed={showPassword}
                    aria-label={
                      showPassword
                        ? "Sembunyikan kata sandi"
                        : "Tampilkan kata sandi"
                    }
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#1D4ED8] min-h-[32px] px-1"
                  >
                    <PixelEye size={14} />
                    <span>{showPassword ? "Sembunyikan" : "Tampilkan"}</span>
                  </button>
                </div>
                <input
                  id="admin-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  enterKeyHint="done"
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="Masukkan kata sandi admin"
                  aria-invalid={error ? "true" : "false"}
                  className="pixel-input"
                />
              </div>

              {error && (
                <div
                  role="alert"
                  className="p-3 bg-[#FEF2F2] border-2 border-[#B91C1C] text-sm font-semibold text-[#B91C1C]"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="pixel-btn pixel-btn-primary w-full font-pixel text-sm mt-2"
              >
                {loading ? "MEMVERIFIKASI..." : "MASUK DASHBOARD"}
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}

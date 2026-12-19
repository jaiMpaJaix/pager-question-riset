"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  PixelChart,
  PixelClose,
  PixelDownload,
  PixelEdit,
  PixelLogoMark,
  PixelLogout,
  PixelMenu,
  PixelQuote,
  PixelSliders,
  PixelTable,
} from "./PixelIcons";

interface AdminShellProps {
  title: string;
  subtitle: string;
  storageBackend?: string;
  totalRespondents?: number;
  targetRespondents?: number;
  children: React.ReactNode;
}

const NAV_ITEMS = [
  {
    href: "/admin",
    label: "Ringkasan & Grafik",
    icon: PixelChart,
  },
  {
    href: "/admin/responses",
    label: "Data Responden",
    icon: PixelTable,
  },
  {
    href: "/admin/feedback",
    label: "Masukan Kualitatif",
    icon: PixelQuote,
  },
];

const MANAGE_ITEMS = [
  {
    href: "/admin/settings",
    label: "Halaman Utama & Target",
    icon: PixelSliders,
  },
  {
    href: "/admin/questions",
    label: "Kelola Soal (19)",
    icon: PixelEdit,
  },
];

export function AdminShell({
  title,
  subtitle,
  storageBackend,
  totalRespondents,
  targetRespondents = 50,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const drawerRef = useRef<HTMLDialogElement>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const openDrawer = () => {
    const dialog = drawerRef.current;
    if (!dialog) return;
    if (!dialog.open) {
      dialog.showModal();
      setDrawerOpen(true);
    }
  };

  const closeDrawer = () => {
    const dialog = drawerRef.current;
    if (dialog?.open) {
      dialog.close();
    }
    setDrawerOpen(false);
  };

  useEffect(() => {
    const dialog = drawerRef.current;
    if (!dialog) return;
    const onClose = () => setDrawerOpen(false);
    dialog.addEventListener("close", onClose);
    return () => dialog.removeEventListener("close", onClose);
  }, []);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/admin/logout", { method: "POST" });
    } finally {
      router.push("/admin/login");
      router.refresh();
    }
  };

  const renderSidebarBody = (onNavigate?: () => void) => (
    <div className="flex flex-col h-full bg-white text-[#111827]">
      {/* Brand Header */}
      <div className="p-4 border-b-2 border-[#111827] flex items-center justify-between gap-2">
        <Link
          href="/admin"
          onClick={onNavigate}
          className="inline-flex items-center gap-2.5"
        >
          <PixelLogoMark size={30} />
          <div className="leading-none">
            <div className="font-pixel text-sm text-[#111827]">PAGER</div>
            <div className="text-[11px] font-bold text-[#4B5563] mt-0.5">
              ADMIN RISET
            </div>
          </div>
        </Link>
        {onNavigate && (
          <button
            type="button"
            onClick={onNavigate}
            aria-label="Tutup menu navigasi"
            className="w-10 h-10 border-2 border-[#111827] bg-[#FAF6EE] flex items-center justify-center"
          >
            <PixelClose size={16} />
          </button>
        )}
      </div>

      {/* Retro Status Ticket inspired by Tech League Sidebar */}
      <div className="p-4 border-b-2 border-[#111827]">
        <div className="pixel-card-dashed p-3 bg-[#FAF6EE] space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-pixel text-[11px] text-[#111827]">
              STATUS BASIS DATA
            </span>
            <span
              className={`inline-block w-2.5 h-2.5 border border-[#111827] ${
                storageBackend === "supabase"
                  ? "bg-[#22C55E]"
                  : "bg-[#FACC15]"
              }`}
              aria-hidden="true"
            />
          </div>

          <p className="text-xs font-bold text-[#111827]">
            {storageBackend === "supabase"
              ? "Supabase PostgreSQL"
              : storageBackend === "local-dev"
                ? "Penyimpanan Lokal Dev"
                : "Menunggu Konfigurasi"}
          </p>

          {typeof totalRespondents === "number" && (
            <div className="pt-1 border-t border-[#111827]/20 flex items-baseline justify-between gap-2">
              <span className="text-[11px] font-semibold text-[#4B5563]">
                Responden Masuk
              </span>
              <span
                className={`font-pixel text-xs ${
                  totalRespondents > targetRespondents
                    ? "text-[#15803D]"
                    : "text-[#2563EB]"
                }`}
              >
                {totalRespondents} / {targetRespondents}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Grouped Navigation */}
      <nav
        aria-label="Navigasi panel admin"
        className="flex-1 overflow-y-auto p-4 space-y-6"
      >
        <div className="space-y-1.5">
          <p className="px-2 text-[11px] font-pixel text-[#4B5563]">
            DASHBOARD
          </p>
          <ul className="space-y-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center gap-3 px-3 py-2.5 min-h-[44px] text-sm font-bold border-2 transition-colors ${
                      active
                        ? "bg-[#EFF6FF] border-[#111827] shadow-[3px_3px_0px_#111827] text-[#1D4ED8]"
                        : "border-transparent text-[#111827] hover:bg-[#FAF6EE] hover:border-[#111827]"
                    }`}
                  >
                    <Icon size={17} />
                    <span>{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="space-y-1.5">
          <p className="px-2 text-[11px] font-pixel text-[#4B5563]">
            KELOLA SURVEI
          </p>
          <ul className="space-y-1.5">
            {MANAGE_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center gap-3 px-3 py-2.5 min-h-[44px] text-sm font-bold border-2 transition-colors ${
                      active
                        ? "bg-[#FEF9C3] border-[#111827] shadow-[3px_3px_0px_#111827] text-[#111827]"
                        : "border-transparent text-[#111827] hover:bg-[#FAF6EE] hover:border-[#111827]"
                    }`}
                  >
                    <Icon size={17} />
                    <span>{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="space-y-1.5">
          <p className="px-2 text-[11px] font-pixel text-[#4B5563]">
            EKSPOR PROPOSAL
          </p>
          <div className="space-y-2">
            <a
              href="/api/admin/export?format=csv"
              download
              className="flex items-center gap-3 px-3 py-2.5 min-h-[44px] text-sm font-bold border-2 border-[#111827] bg-white hover:bg-[#FEF9C3] shadow-[2px_2px_0px_#111827]"
            >
              <PixelDownload size={16} />
              <span>Download CSV</span>
            </a>
            <a
              href="/api/admin/export?format=xlsx"
              download
              className="flex items-center gap-3 px-3 py-2.5 min-h-[44px] text-sm font-bold border-2 border-[#111827] bg-white hover:bg-[#F0FDF4] shadow-[2px_2px_0px_#111827]"
            >
              <PixelDownload size={16} />
              <span>Download Excel (.xlsx)</span>
            </a>
          </div>
        </div>

        <div className="space-y-1.5">
          <p className="px-2 text-[11px] font-pixel text-[#4B5563]">
            HALAMAN PUBLIK
          </p>
          <Link
            href="/"
            onClick={onNavigate}
            className="flex items-center justify-between px-3 py-2.5 min-h-[44px] text-sm font-bold border-2 border-transparent text-[#111827] hover:bg-[#FAF6EE] hover:border-[#111827]"
          >
            <span>Lihat Halaman Survei</span>
            <span className="font-pixel text-xs text-[#2563EB]">/</span>
          </Link>
        </div>
      </nav>

      {/* Footer Admin Sign-Out */}
      <div className="p-4 border-t-2 border-[#111827] bg-[#FAF6EE]">
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="pixel-btn pixel-btn-white w-full text-sm justify-center"
        >
          <PixelLogout size={16} />
          <span>{loggingOut ? "Keluar..." : "Keluar Admin"}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh flex flex-col lg:flex-row">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block lg:w-[272px] lg:shrink-0 border-r-2 border-[#111827] bg-white lg:sticky lg:top-0 lg:h-dvh">
        {renderSidebarBody()}
      </aside>

      {/* Mobile Native Modal Drawer */}
      <dialog
        ref={drawerRef}
        aria-label="Menu navigasi admin"
        className="pixel-drawer lg:hidden"
        onClick={(e) => {
          if (e.target === drawerRef.current) {
            closeDrawer();
          }
        }}
      >
        <div className="w-[min(290px,84vw)] h-full border-r-2 border-[#111827] bg-white">
          {renderSidebarBody(closeDrawer)}
        </div>
      </dialog>

      {/* Main Content Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar (Mobile menu + Global export controls) */}
        <header className="sticky top-0 z-20 bg-white border-b-2 border-[#111827]">
          <div className="px-4 sm:px-6 lg:px-8 py-2.5 sm:py-0 sm:min-h-16 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={openDrawer}
              aria-expanded={drawerOpen}
              aria-label="Buka menu navigasi"
              className="lg:hidden order-1 inline-flex items-center gap-2 min-h-[44px] px-3 border-2 border-[#111827] bg-[#FAF6EE] shadow-[2px_2px_0px_#111827] text-xs font-pixel text-[#111827] shrink-0"
            >
              <PixelMenu size={16} />
              <span>MENU</span>
            </button>

            <div className="basis-full sm:basis-auto sm:flex-1 min-w-0 order-3 sm:order-2 pt-1.5 sm:pt-0 border-t sm:border-t-0 border-[#E5DFD3]">
              <h1 className="font-pixel text-sm sm:text-base lg:text-lg text-[#111827] leading-snug">
                {title}
              </h1>
              <p className="text-xs text-[#4B5563] leading-snug">{subtitle}</p>
            </div>

            <div className="flex items-center gap-2 shrink-0 order-2 sm:order-3">
              <a
                href="/api/admin/export?format=csv"
                download
                className="pixel-btn pixel-btn-white text-xs min-h-[44px] px-3 py-1.5"
              >
                <PixelDownload size={14} />
                <span className="hidden sm:inline">Download CSV</span>
                <span className="sm:hidden">CSV</span>
              </a>
              <a
                href="/api/admin/export?format=xlsx"
                download
                className="pixel-btn pixel-btn-primary text-xs min-h-[44px] px-3 py-1.5"
              >
                <PixelDownload size={14} />
                <span className="hidden sm:inline">Excel (.xlsx)</span>
                <span className="sm:hidden">XLSX</span>
              </a>
            </div>
          </div>
        </header>

        <main
          id="main-content"
          className="flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:py-8 max-w-6xl w-full mx-auto"
        >
          {children}
        </main>
      </div>
    </div>
  );
}

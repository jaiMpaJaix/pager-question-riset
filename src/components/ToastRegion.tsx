"use client";

import React, { useEffect, useRef } from "react";
import { PixelClose } from "./PixelIcons";

interface ToastProps {
  message: string | null;
  onDismiss: () => void;
}

export function ToastNotification({ message, onDismiss }: ToastProps) {
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = popoverRef.current;
    if (!el) return;

    if (message) {
      if ("showPopover" in el) {
        try {
          if (!el.matches(":popover-open")) {
            el.showPopover();
          }
        } catch {
          // Fallback when popover API is unavailable
        }
      }
      const timer = window.setTimeout(() => {
        onDismiss();
      }, 4200);
      return () => window.clearTimeout(timer);
    } else if ("hidePopover" in el) {
      try {
        if (el.matches(":popover-open")) {
          el.hidePopover();
        }
      } catch {
        // Ignore if already hidden
      }
    }
  }, [message, onDismiss]);

  return (
    <div role="region" aria-label="Notifikasi">
      <div className="visually-hidden" aria-live="polite" aria-atomic="true">
        {message || ""}
      </div>
      <div
        ref={popoverRef}
        {...({ popover: "manual" } as Record<string, string>)}
        className={`pixel-toast ${message ? "block fixed bottom-4 right-4 z-50" : "hidden"}`}
      >
        {message && (
          <div className="flex items-center justify-between gap-3 px-4 py-3">
            <span className="text-sm font-semibold text-white">{message}</span>
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Tutup notifikasi"
              className="inline-flex items-center justify-center w-8 h-8 border-2 border-white bg-[#2563EB] text-white shrink-0"
            >
              <PixelClose size={14} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

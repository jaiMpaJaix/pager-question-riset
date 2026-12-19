"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { MascotMood } from "@/lib/survey-questions";

interface PagerMascotProps {
  mood?: MascotMood;
  size?: number;
  speech?: string;
  compact?: boolean;
  className?: string;
}

export function PagerMascot({
  mood = "idle",
  size = 84,
  speech,
  compact = false,
  className = "",
}: PagerMascotProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      className={`flex items-start gap-3 ${compact ? "items-center" : ""} ${className}`}
    >
      <motion.div
        key={mood}
        initial={prefersReducedMotion ? false : { y: 4, scale: 0.96 }}
        animate={
          prefersReducedMotion
            ? { y: 0, scale: 1 }
            : mood === "celebrate"
              ? { y: [0, -6, 0, -4, 0], scale: 1 }
              : { y: [0, -4, 0], scale: 1 }
        }
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="shrink-0"
      >
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          shapeRendering="crispEdges"
          role="img"
          aria-label={`Maskot PAGER Bot dalam ekspresi ${mood}`}
        >
          {/* Antenna */}
          <rect x="11" y="1" width="2" height="2" fill="#FACC15" />
          <rect x="10" y="1" width="1" height="2" fill="#111827" />
          <rect x="13" y="1" width="1" height="2" fill="#111827" />
          <rect x="11" y="3" width="2" height="2" fill="#111827" />

          {/* Celebrate corner pixels */}
          {mood === "celebrate" && (
            <>
              <rect x="2" y="2" width="2" height="2" fill="#FACC15" />
              <rect x="20" y="2" width="2" height="2" fill="#22C55E" />
              <rect x="1" y="7" width="2" height="2" fill="#EF4444" />
              <rect x="21" y="7" width="2" height="2" fill="#2563EB" />
            </>
          )}

          {/* Head shell */}
          <rect x="5" y="5" width="14" height="11" fill="#111827" />
          <rect x="6" y="6" width="12" height="9" fill="#2563EB" />
          <rect x="7" y="7" width="10" height="7" fill="#FFFFFF" />

          {/* Side ears / headphone blocks */}
          <rect x="3" y="8" width="2" height="5" fill="#111827" />
          <rect x="4" y="9" width="1" height="3" fill="#FACC15" />
          <rect x="19" y="8" width="2" height="5" fill="#111827" />
          <rect x="19" y="9" width="1" height="3" fill="#FACC15" />

          {/* Eyes & mouth per mood */}
          {mood === "idle" && (
            <>
              <rect x="8" y="9" width="2" height="2" fill="#111827" />
              <rect x="14" y="9" width="2" height="2" fill="#111827" />
              <rect x="10" y="12" width="4" height="1" fill="#111827" />
            </>
          )}

          {mood === "thinking" && (
            <>
              <rect x="9" y="9" width="2" height="2" fill="#111827" />
              <rect x="15" y="9" width="2" height="2" fill="#111827" />
              <rect x="11" y="12" width="3" height="1" fill="#111827" />
              <rect x="18" y="3" width="2" height="2" fill="#2563EB" />
              <rect x="21" y="1" width="2" height="2" fill="#FACC15" />
            </>
          )}

          {mood === "happy" && (
            <>
              <rect x="8" y="9" width="1" height="1" fill="#111827" />
              <rect x="9" y="8" width="1" height="1" fill="#111827" />
              <rect x="10" y="9" width="1" height="1" fill="#111827" />
              <rect x="13" y="9" width="1" height="1" fill="#111827" />
              <rect x="14" y="8" width="1" height="1" fill="#111827" />
              <rect x="15" y="9" width="1" height="1" fill="#111827" />
              <rect x="9" y="11" width="1" height="1" fill="#22C55E" />
              <rect x="10" y="12" width="4" height="1" fill="#111827" />
              <rect x="14" y="11" width="1" height="1" fill="#22C55E" />
            </>
          )}

          {mood === "celebrate" && (
            <>
              <rect x="8" y="8" width="2" height="2" fill="#2563EB" />
              <rect x="14" y="8" width="2" height="2" fill="#2563EB" />
              <rect x="9" y="11" width="6" height="2" fill="#22C55E" />
              <rect x="10" y="11" width="4" height="1" fill="#111827" />
            </>
          )}

          {/* Body / Price-tag chest */}
          <rect x="6" y="16" width="12" height="5" fill="#111827" />
          <rect x="7" y="17" width="10" height="3" fill="#FFFFFF" />
          <rect x="8" y="18" width="3" height="1" fill="#22C55E" />
          <rect x="12" y="18" width="4" height="1" fill="#FACC15" />

          {/* Arms (raised on celebrate) */}
          {mood === "celebrate" ? (
            <>
              <rect x="3" y="13" width="2" height="4" fill="#111827" />
              <rect x="19" y="13" width="2" height="4" fill="#111827" />
            </>
          ) : (
            <>
              <rect x="4" y="17" width="2" height="3" fill="#111827" />
              <rect x="18" y="17" width="2" height="3" fill="#111827" />
            </>
          )}

          {/* Feet */}
          <rect x="7" y="21" width="3" height="2" fill="#111827" />
          <rect x="14" y="21" width="3" height="2" fill="#111827" />
        </svg>
      </motion.div>

      {speech && (
        <div
          className="relative flex-1 bg-white border-2 border-[#111827] shadow-[3px_3px_0px_#111827] px-3.5 py-2.5 text-sm leading-snug text-[#111827]"
          aria-live="polite"
        >
          <span
            aria-hidden="true"
            className="hidden sm:block absolute -left-[9px] top-4 w-2 h-2 bg-white border-l-2 border-b-2 border-[#111827] rotate-45"
          />
          <p className="font-medium">{speech}</p>
        </div>
      )}
    </div>
  );
}

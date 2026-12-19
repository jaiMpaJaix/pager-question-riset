"use client";

import React from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { PagerMascot } from "./PagerMascot";

interface PixelTransitionOverlayProps {
  visible: boolean;
  message: string;
  sublabel?: string;
}

const MOSAIC_COLORS = [
  "#2563EB",
  "#FACC15",
  "#22C55E",
  "#EF4444",
  "#111827",
  "#FFFFFF",
];

// Deterministic staggered pixel blocks matching the Tech League reference wipe
const PIXEL_TILES = Array.from({ length: 48 }, (_, idx) => ({
  id: idx,
  color: MOSAIC_COLORS[(idx * 5 + (idx % 3)) % MOSAIC_COLORS.length],
  delay: ((idx % 8) + Math.floor(idx / 8)) * 0.018,
}));

export function PixelTransitionOverlay({
  visible,
  message,
  sublabel,
}: PixelTransitionOverlayProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="status"
          aria-live="assertive"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.08 : 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#FAF6EE]"
        >
          {/* Colorful mosaic wipe layer */}
          {!prefersReducedMotion && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 grid grid-cols-8 grid-rows-6 opacity-90"
            >
              {PIXEL_TILES.map((tile) => (
                <motion.div
                  key={tile.id}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: [0, 1.05, 1, 0], opacity: [0, 1, 1, 0] }}
                  transition={{
                    duration: 0.55,
                    delay: tile.delay,
                    times: [0, 0.35, 0.65, 1],
                    ease: "easeInOut",
                  }}
                  style={{ backgroundColor: tile.color }}
                />
              ))}
            </div>
          )}

          {/* Crisp cream-grid status box inspired by video 00:09 */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.2, delay: prefersReducedMotion ? 0 : 0.18 }}
            className="relative z-10 pixel-card-lg px-6 py-5 mx-4 max-w-md w-full bg-white flex items-center gap-4"
          >
            <PagerMascot mood="thinking" size={64} compact />
            <div className="min-w-0">
              <p className="font-pixel text-sm sm:text-base text-[#111827]">
                {message}
              </p>
              {sublabel && (
                <p className="text-sm text-[#4B5563] mt-1">{sublabel}</p>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

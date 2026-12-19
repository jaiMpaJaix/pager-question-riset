"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";

const COLORS = ["#2563EB", "#FACC15", "#22C55E", "#EF4444", "#111827"];

const PARTICLES = Array.from({ length: 34 }, (_, idx) => ({
  id: idx,
  left: `${(idx * 29 + 5) % 94}%`,
  size: idx % 3 === 0 ? 12 : 8,
  color: COLORS[idx % COLORS.length],
  delay: (idx % 9) * 0.09,
  driftX: ((idx % 5) - 2) * 28,
}));

export function PixelConfetti() {
  const prefersReducedMotion = useReducedMotion();
  if (prefersReducedMotion) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
    >
      {PARTICLES.map((p) => (
        <motion.div
          key={p.id}
          initial={{ y: -24, x: 0, opacity: 1, rotate: 0 }}
          animate={{ y: "92vh", x: p.driftX, opacity: [1, 1, 0], rotate: 180 }}
          transition={{
            duration: 2.1,
            delay: p.delay,
            ease: "easeIn",
          }}
          style={{
            position: "absolute",
            top: 0,
            left: p.left,
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
            border: "1px solid #111827",
          }}
        />
      ))}
    </div>
  );
}

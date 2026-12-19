import React from "react";

interface IconProps {
  className?: string;
  size?: number;
}

/**
 * Custom pixel-art SVG emblems & UI icons crafted for PAGER's
 * Retro-Pixel Neo-Brutalist visual language.
 */
export function PixelLogoMark({ className = "", size = 32 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={className}
    >
      {/* Outer pixel frame */}
      <rect x="2" y="1" width="12" height="14" fill="#111827" />
      <rect x="3" y="2" width="10" height="12" fill="#FFFFFF" />
      {/* Colored top bar inspired by retro-pixel reference */}
      <rect x="3" y="2" width="4" height="3" fill="#2563EB" />
      <rect x="7" y="2" width="3" height="3" fill="#FACC15" />
      <rect x="10" y="2" width="3" height="3" fill="#22C55E" />
      {/* Bold pixel 'P' */}
      <rect x="5" y="6" width="2" height="7" fill="#111827" />
      <rect x="7" y="6" width="4" height="2" fill="#111827" />
      <rect x="9" y="8" width="2" height="2" fill="#2563EB" />
      <rect x="7" y="9" width="2" height="2" fill="#111827" />
      {/* Corner red pixel accent */}
      <rect x="10" y="11" width="2" height="2" fill="#EF4444" />
    </svg>
  );
}

export function PixelArrowRight({ className = "", size = 16 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={className}
    >
      <rect x="2" y="7" width="10" height="2" />
      <rect x="8" y="3" width="2" height="2" />
      <rect x="10" y="5" width="2" height="2" />
      <rect x="12" y="7" width="2" height="2" />
      <rect x="10" y="9" width="2" height="2" />
      <rect x="8" y="11" width="2" height="2" />
    </svg>
  );
}

export function PixelArrowLeft({ className = "", size = 16 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={className}
    >
      <rect x="4" y="7" width="10" height="2" />
      <rect x="6" y="3" width="2" height="2" />
      <rect x="4" y="5" width="2" height="2" />
      <rect x="2" y="7" width="2" height="2" />
      <rect x="4" y="9" width="2" height="2" />
      <rect x="6" y="11" width="2" height="2" />
    </svg>
  );
}

export function PixelCheck({ className = "", size = 16 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={className}
    >
      <rect x="2" y="8" width="2" height="2" />
      <rect x="4" y="10" width="2" height="2" />
      <rect x="6" y="10" width="2" height="2" />
      <rect x="8" y="8" width="2" height="2" />
      <rect x="10" y="6" width="2" height="2" />
      <rect x="12" y="4" width="2" height="2" />
    </svg>
  );
}

export function PixelClock({ className = "", size = 16 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={className}
    >
      <rect x="5" y="1" width="6" height="2" />
      <rect x="3" y="3" width="2" height="2" />
      <rect x="11" y="3" width="2" height="2" />
      <rect x="1" y="5" width="2" height="6" />
      <rect x="13" y="5" width="2" height="6" />
      <rect x="3" y="11" width="2" height="2" />
      <rect x="11" y="11" width="2" height="2" />
      <rect x="5" y="13" width="6" height="2" />
      <rect x="7" y="4" width="2" height="5" />
      <rect x="9" y="7" width="3" height="2" />
    </svg>
  );
}

export function PixelShield({ className = "", size = 16 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={className}
    >
      <rect x="3" y="1" width="10" height="2" />
      <rect x="2" y="3" width="2" height="6" />
      <rect x="12" y="3" width="2" height="6" />
      <rect x="4" y="9" width="2" height="3" />
      <rect x="10" y="9" width="2" height="3" />
      <rect x="6" y="12" width="4" height="2" />
      <rect x="7" y="5" width="2" height="4" />
      <rect x="6" y="6" width="4" height="2" />
    </svg>
  );
}

export function PixelTag({ className = "", size = 18 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={className}
    >
      <rect x="2" y="2" width="6" height="2" />
      <rect x="2" y="4" width="2" height="4" />
      <rect x="8" y="4" width="2" height="2" />
      <rect x="10" y="6" width="2" height="2" />
      <rect x="12" y="8" width="2" height="2" />
      <rect x="10" y="10" width="2" height="2" />
      <rect x="8" y="12" width="2" height="2" />
      <rect x="6" y="10" width="2" height="2" />
      <rect x="4" y="8" width="2" height="2" />
      <rect x="5" y="5" width="2" height="2" />
    </svg>
  );
}

export function PixelBell({ className = "", size = 18 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={className}
    >
      <rect x="7" y="1" width="2" height="2" />
      <rect x="5" y="3" width="6" height="2" />
      <rect x="4" y="5" width="8" height="5" />
      <rect x="2" y="10" width="12" height="2" />
      <rect x="6" y="13" width="4" height="2" />
    </svg>
  );
}

export function PixelHand({ className = "", size = 18 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={className}
    >
      <rect x="6" y="1" width="2" height="7" />
      <rect x="9" y="2" width="2" height="6" />
      <rect x="12" y="4" width="2" height="6" />
      <rect x="3" y="4" width="2" height="6" />
      <rect x="4" y="8" width="9" height="5" />
      <rect x="5" y="13" width="7" height="2" />
    </svg>
  );
}

export function PixelChart({ className = "", size = 18 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={className}
    >
      <rect x="2" y="13" width="12" height="2" />
      <rect x="3" y="8" width="2" height="5" />
      <rect x="7" y="5" width="2" height="8" />
      <rect x="11" y="2" width="2" height="11" />
    </svg>
  );
}

export function PixelTable({ className = "", size = 18 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={className}
    >
      <rect x="1" y="2" width="14" height="3" />
      <rect x="1" y="7" width="4" height="2" />
      <rect x="7" y="7" width="8" height="2" />
      <rect x="1" y="11" width="4" height="2" />
      <rect x="7" y="11" width="8" height="2" />
    </svg>
  );
}

export function PixelQuote({ className = "", size = 18 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={className}
    >
      <rect x="2" y="3" width="5" height="5" />
      <rect x="5" y="8" width="2" height="4" />
      <rect x="9" y="3" width="5" height="5" />
      <rect x="12" y="8" width="2" height="4" />
    </svg>
  );
}

export function PixelDownload({ className = "", size = 16 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={className}
    >
      <rect x="7" y="2" width="2" height="7" />
      <rect x="5" y="7" width="6" height="2" />
      <rect x="6" y="9" width="4" height="2" />
      <rect x="2" y="12" width="12" height="2" />
    </svg>
  );
}

export function PixelTrash({ className = "", size = 16 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={className}
    >
      <rect x="5" y="1" width="6" height="2" />
      <rect x="2" y="3" width="12" height="2" />
      <rect x="4" y="5" width="2" height="9" />
      <rect x="10" y="5" width="2" height="9" />
      <rect x="7" y="6" width="2" height="6" />
      <rect x="4" y="13" width="8" height="2" />
    </svg>
  );
}

export function PixelEye({ className = "", size = 16 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={className}
    >
      <rect x="4" y="4" width="8" height="2" />
      <rect x="2" y="6" width="2" height="4" />
      <rect x="12" y="6" width="2" height="4" />
      <rect x="4" y="10" width="8" height="2" />
      <rect x="7" y="7" width="2" height="2" />
    </svg>
  );
}

export function PixelCopy({ className = "", size = 16 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={className}
    >
      <rect x="2" y="2" width="8" height="2" />
      <rect x="2" y="4" width="2" height="8" />
      <rect x="6" y="6" width="8" height="2" />
      <rect x="6" y="8" width="2" height="6" />
      <rect x="12" y="8" width="2" height="6" />
      <rect x="6" y="12" width="8" height="2" />
    </svg>
  );
}

export function PixelMenu({ className = "", size = 18 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={className}
    >
      <rect x="2" y="3" width="12" height="2" />
      <rect x="2" y="7" width="12" height="2" />
      <rect x="2" y="11" width="12" height="2" />
    </svg>
  );
}

export function PixelClose({ className = "", size = 16 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={className}
    >
      <rect x="3" y="3" width="2" height="2" />
      <rect x="5" y="5" width="2" height="2" />
      <rect x="7" y="7" width="2" height="2" />
      <rect x="9" y="9" width="2" height="2" />
      <rect x="11" y="11" width="2" height="2" />
      <rect x="11" y="3" width="2" height="2" />
      <rect x="9" y="5" width="2" height="2" />
      <rect x="5" y="9" width="2" height="2" />
      <rect x="3" y="11" width="2" height="2" />
    </svg>
  );
}

export function PixelLogout({ className = "", size = 16 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={className}
    >
      <rect x="2" y="2" width="6" height="2" />
      <rect x="2" y="4" width="2" height="8" />
      <rect x="2" y="12" width="6" height="2" />
      <rect x="7" y="7" width="7" height="2" />
      <rect x="11" y="5" width="2" height="2" />
      <rect x="11" y="9" width="2" height="2" />
    </svg>
  );
}

export function PixelSearch({ className = "", size = 16 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={className}
    >
      <rect x="4" y="2" width="5" height="2" />
      <rect x="2" y="4" width="2" height="5" />
      <rect x="9" y="4" width="2" height="5" />
      <rect x="4" y="9" width="5" height="2" />
      <rect x="10" y="10" width="2" height="2" />
      <rect x="12" y="12" width="2" height="2" />
    </svg>
  );
}

export function PixelLock({ className = "", size = 16 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={className}
    >
      <rect x="5" y="2" width="6" height="2" />
      <rect x="4" y="4" width="2" height="3" />
      <rect x="10" y="4" width="2" height="3" />
      <rect x="2" y="7" width="12" height="7" />
      <rect x="7" y="9" width="2" height="3" fill="#FFFFFF" />
    </svg>
  );
}

export function PixelEdit({ className = "", size = 16 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={className}
    >
      <rect x="10" y="2" width="2" height="2" />
      <rect x="12" y="4" width="2" height="2" />
      <rect x="8" y="4" width="2" height="2" />
      <rect x="10" y="6" width="2" height="2" />
      <rect x="6" y="6" width="2" height="2" />
      <rect x="8" y="8" width="2" height="2" />
      <rect x="4" y="8" width="2" height="2" />
      <rect x="6" y="10" width="2" height="2" />
      <rect x="2" y="10" width="2" height="4" />
      <rect x="4" y="12" width="2" height="2" />
    </svg>
  );
}

export function PixelSliders({ className = "", size = 16 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={className}
    >
      <rect x="2" y="3" width="12" height="2" />
      <rect x="5" y="2" width="3" height="4" />
      <rect x="2" y="7" width="12" height="2" />
      <rect x="9" y="6" width="3" height="4" />
      <rect x="2" y="11" width="12" height="2" />
      <rect x="4" y="10" width="3" height="4" />
    </svg>
  );
}

export function PixelUsers({ className = "", size = 16 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={className}
    >
      <rect x="5" y="2" width="4" height="4" />
      <rect x="3" y="7" width="8" height="2" />
      <rect x="2" y="9" width="10" height="5" />
      <rect x="11" y="4" width="3" height="3" />
      <rect x="12" y="8" width="3" height="5" />
    </svg>
  );
}

export function PixelPlus({ className = "", size = 16 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={className}
    >
      <rect x="7" y="2" width="2" height="12" />
      <rect x="2" y="7" width="12" height="2" />
    </svg>
  );
}

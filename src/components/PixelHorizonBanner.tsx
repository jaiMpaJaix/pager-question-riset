import React from "react";

/**
 * Original pixel-art marketplace horizon illustration at the foot of the hero,
 * referencing the arcade ground-stage composition in the Tech League video.
 */
export function PixelHorizonBanner() {
  return (
    <div className="w-full border-t-2 border-[#111827] bg-[#FAF6EE] overflow-hidden">
      <svg
        viewBox="0 0 960 176"
        width={960}
        height={176}
        fill="none"
        shapeRendering="crispEdges"
        className="w-full h-auto block"
        role="img"
        aria-label="Ilustrasi piksel arena perbandingan harga PAGER"
      >
        {/* Warm sunrise sky strip */}
        <rect x="0" y="0" width="960" height="120" fill="#FAF6EE" />
        <rect x="0" y="84" width="960" height="20" fill="#FEF3C7" />
        <rect x="0" y="104" width="960" height="18" fill="#DBEAFE" />

        {/* Pixel clouds */}
        <rect x="72" y="22" width="44" height="10" fill="#FFFFFF" />
        <rect x="82" y="14" width="24" height="8" fill="#FFFFFF" />
        <rect x="72" y="32" width="44" height="2" fill="#E5DFD3" />

        <rect x="780" y="28" width="54" height="10" fill="#FFFFFF" />
        <rect x="794" y="20" width="26" height="8" fill="#FFFFFF" />
        <rect x="780" y="38" width="54" height="2" fill="#E5DFD3" />

        {/* Distant pixel hills */}
        <polygon points="180,122 330,44 480,122" fill="#CBD5E1" />
        <polygon points="460,122 615,38 770,122" fill="#94A3B8" />
        <polygon points="330,44 375,68 285,68" fill="#E2E8F0" />

        {/* Left marketplace stall (Shop A - Red awning) */}
        <rect x="96" y="72" width="84" height="50" fill="#111827" />
        <rect x="98" y="74" width="80" height="46" fill="#FFFFFF" />
        <rect x="92" y="64" width="92" height="14" fill="#111827" />
        <rect x="94" y="66" width="18" height="10" fill="#EF4444" />
        <rect x="112" y="66" width="18" height="10" fill="#FFFFFF" />
        <rect x="130" y="66" width="18" height="10" fill="#EF4444" />
        <rect x="148" y="66" width="18" height="10" fill="#FFFFFF" />
        <rect x="166" y="66" width="16" height="10" fill="#EF4444" />
        <rect x="108" y="88" width="24" height="18" fill="#DBEAFE" />
        <rect x="144" y="88" width="24" height="32" fill="#FACC15" />

        {/* Right marketplace stall (Shop B - Green awning) */}
        <rect x="772" y="72" width="84" height="50" fill="#111827" />
        <rect x="774" y="74" width="80" height="46" fill="#FFFFFF" />
        <rect x="768" y="64" width="92" height="14" fill="#111827" />
        <rect x="770" y="66" width="18" height="10" fill="#22C55E" />
        <rect x="788" y="66" width="18" height="10" fill="#FFFFFF" />
        <rect x="806" y="66" width="18" height="10" fill="#22C55E" />
        <rect x="824" y="66" width="18" height="10" fill="#FFFFFF" />
        <rect x="842" y="66" width="16" height="10" fill="#22C55E" />
        <rect x="786" y="88" width="24" height="32" fill="#2563EB" />
        <rect x="822" y="88" width="24" height="18" fill="#FEF9C3" />

        {/* Center PAGER pixel podium & floating price tag badges */}
        <rect x="406" y="54" width="148" height="68" fill="#111827" />
        <rect x="408" y="56" width="144" height="64" fill="#FFFFFF" />
        <rect x="408" y="56" width="144" height="12" fill="#2563EB" />
        <rect x="420" y="78" width="32" height="16" fill="#FACC15" />
        <rect x="464" y="78" width="32" height="16" fill="#22C55E" />
        <rect x="508" y="78" width="32" height="16" fill="#DBEAFE" />
        <rect x="420" y="102" width="120" height="8" fill="#E5DFD3" />

        {/* Pixel trees */}
        <rect x="242" y="102" width="8" height="20" fill="#111827" />
        <rect x="230" y="82" width="32" height="22" fill="#22C55E" />
        <rect x="236" y="74" width="20" height="10" fill="#15803D" />

        <rect x="706" y="102" width="8" height="20" fill="#111827" />
        <rect x="694" y="82" width="32" height="22" fill="#22C55E" />
        <rect x="700" y="74" width="20" height="10" fill="#15803D" />

        {/* Arcade stage floor */}
        <rect x="0" y="122" width="960" height="6" fill="#111827" />
        <rect x="0" y="128" width="960" height="16" fill="#2563EB" />
        <rect x="0" y="144" width="960" height="4" fill="#111827" />
        <rect x="0" y="148" width="960" height="28" fill="#1E3A8A" />
        {/* Floor pixel accents */}
        <rect x="48" y="132" width="36" height="6" fill="#60A5FA" />
        <rect x="280" y="132" width="54" height="6" fill="#60A5FA" />
        <rect x="620" y="132" width="54" height="6" fill="#60A5FA" />
        <rect x="860" y="132" width="44" height="6" fill="#60A5FA" />
      </svg>
    </div>
  );
}

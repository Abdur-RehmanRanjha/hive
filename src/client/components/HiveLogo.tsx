import React from "react";

export function HiveLogo({ size = 64 }: { size?: number }) {
  // hand-drawn hex-cell bee mark — intentionally not an AI-looking gradient
  const s = size;
  return (
    <svg width={s} height={s} viewBox="0 0 64 64" aria-label="Hive logo" role="img">
      <defs>
        <pattern id="hc" x="0" y="0" width="12" height="14" patternUnits="userSpaceOnUse">
          <polygon points="6,1 11,4 11,10 6,13 1,10 1,4" fill="none" stroke="#ffd60a" strokeWidth="1" />
        </pattern>
      </defs>
      <circle cx="32" cy="32" r="30" fill="#1a1a2e" />
      <circle cx="32" cy="32" r="28" fill="url(#hc)" />
      <g transform="translate(16,20)">
        <ellipse cx="16" cy="12" rx="14" ry="9" fill="#ffd60a" />
        <path d="M2 12 Q 16 -4 30 12" fill="none" stroke="#1a1a2e" strokeWidth="2" />
        <path d="M2 12 Q 16 28 30 12" fill="none" stroke="#1a1a2e" strokeWidth="2" />
        <rect x="8" y="7" width="3" height="10" fill="#1a1a2e" />
        <rect x="14" y="7" width="3" height="10" fill="#1a1a2e" />
        <rect x="20" y="7" width="3" height="10" fill="#1a1a2e" />
        <ellipse cx="6" cy="6" rx="5" ry="3" fill="#e5e7eb" opacity="0.8" />
        <ellipse cx="26" cy="6" rx="5" ry="3" fill="#e5e7eb" opacity="0.8" />
      </g>
    </svg>
  );
}

"use client";

import React from "react";

export function DeveloperAvatarIllustration({ className = "" }: { className?: string }) {
  return (
    <div
      className={`relative w-full h-full flex items-center justify-center select-none overflow-hidden ${className}`}
    >
      <svg
        viewBox="0 0 200 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full max-w-[140px] max-h-[140px] drop-shadow-md"
      >
        {/* Background Dark Frame */}
        <rect width="200" height="200" rx="20" fill="#121214" />
        <rect
          x="1"
          y="1"
          width="198"
          height="198"
          rx="19"
          stroke="#26262b"
          strokeWidth="1.5"
        />

        {/* Isometric Grid subtle hint */}
        <path
          d="M20 50L180 50M20 100L180 100M20 150L180 150"
          stroke="#202025"
          strokeWidth="0.8"
          strokeDasharray="4 4"
        />

        {/* Developer Avatar Group */}
        <g id="avatar" transform="translate(10, 10)">
          {/* Torso / Jacket */}
          <path
            d="M40 160C40 135 60 120 90 120C120 120 140 135 140 160L140 180L40 180Z"
            fill="#27272A"
          />
          {/* Jacket Shading */}
          <path
            d="M90 120C120 120 140 135 140 160L140 180L100 180L90 130Z"
            fill="#1E1E22"
          />
          {/* Inner Shirt / Collar */}
          <path
            d="M75 120L90 145L105 120Z"
            fill="#3B82F6"
            stroke="#2563EB"
            strokeWidth="1"
          />
          <path
            d="M82 120L90 135L98 120Z"
            fill="#60A5FA"
          />

          {/* Neck */}
          <rect x="80" y="98" width="20" height="24" rx="4" fill="#FBBF24" opacity="0.9" />
          <path d="M80 106L100 114L100 122L80 114Z" fill="#D97706" opacity="0.3" />

          {/* Head Base */}
          <rect
            x="64"
            y="48"
            width="52"
            height="58"
            rx="16"
            fill="#FDE68A"
          />
          {/* Jaw / Face shadow */}
          <path
            d="M64 80C64 96 76 106 90 106C104 106 116 96 116 80L116 70L64 70Z"
            fill="#FCD34D"
          />

          {/* Ears */}
          <circle cx="62" cy="74" r="6" fill="#FCD34D" />
          <circle cx="118" cy="74" r="6" fill="#FBBF24" />

          {/* Auburn / Red Hair Layers */}
          {/* Back hair */}
          <path
            d="M56 46C56 30 72 20 90 20C108 20 124 30 124 46L124 78C124 82 120 84 116 80L116 52C116 40 104 32 90 32C76 32 64 40 64 52L64 80C60 84 56 82 56 78Z"
            fill="#B91C1C"
          />
          {/* Top hair volume */}
          <path
            d="M60 42C60 26 74 16 90 16C108 16 122 26 122 42C122 45 110 38 90 38C70 38 60 45 60 42Z"
            fill="#DC2626"
          />
          {/* Front hair fringe / bangs (faceted isometric locks) */}
          <path
            d="M62 44C70 42 78 36 86 42C92 36 102 38 114 46L112 56C102 48 94 48 88 52C82 48 74 48 64 56Z"
            fill="#EF4444"
          />
          <path
            d="M60 48L68 58L64 64Z"
            fill="#DC2626"
          />
          <path
            d="M120 48L112 58L116 64Z"
            fill="#991B1B"
          />

          {/* Eyebrows */}
          <path d="M72 63C75 62 80 62 83 64" stroke="#991B1B" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M97 64C100 62 105 62 108 63" stroke="#7F1D1D" strokeWidth="2.5" strokeLinecap="round" />

          {/* Modern Minimal Glasses */}
          <rect
            x="68"
            y="66"
            width="18"
            height="14"
            rx="4"
            fill="#1E293B"
            fillOpacity="0.4"
            stroke="#0F172A"
            strokeWidth="2"
          />
          <rect
            x="94"
            y="66"
            width="18"
            height="14"
            rx="4"
            fill="#1E293B"
            fillOpacity="0.4"
            stroke="#0F172A"
            strokeWidth="2"
          />
          <path d="M86 72L94 72" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />
          <path d="M64 71L68 71" stroke="#0F172A" strokeWidth="1.5" />
          <path d="M112 71L116 71" stroke="#0F172A" strokeWidth="1.5" />

          {/* Eyes behind lenses */}
          <circle cx="77" cy="73" r="2.5" fill="#0F172A" />
          <circle cx="78" cy="72" r="0.8" fill="#FFFFFF" />
          <circle cx="103" cy="73" r="2.5" fill="#0F172A" />
          <circle cx="104" cy="72" r="0.8" fill="#FFFFFF" />

          {/* Nose */}
          <path d="M90 76L88 83L92 83" stroke="#D97706" strokeWidth="1.2" strokeLinecap="round" />

          {/* Smile */}
          <path
            d="M84 90C87 92 93 92 96 90"
            stroke="#B45309"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </g>
      </svg>
    </div>
  );
}


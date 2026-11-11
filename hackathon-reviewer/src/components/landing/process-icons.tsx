import React from "react";

/**
 * Bespoke Duotone Icons with Filled Colors & Translucent Glass Styling
 * Crafted for the Autonomous Hackathon Reviewer Process Section
 */

export function DuoVfsFolderIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Back tab plate with soft translucent fill */}
      <path
        d="M 2 4 C 2 3 3 2 4 2 L 7.5 2 C 8.2 2 8.8 2.4 9.2 3 L 10.5 4.8 C 10.8 5.2 11.2 5.5 11.8 5.5 L 16 5.5 C 17 5.5 18 6.5 18 7.5 L 18 15 C 18 16 17 17 16 17 L 4 17 C 3 17 2 16 2 15 Z"
        fill="#1E66F5"
        fillOpacity="0.22"
        stroke="#1E66F5"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      {/* Front folder flap with richer saturated fill */}
      <path
        d="M 2 8 L 18 8 L 17 15 C 17 16 16.2 16.5 15.2 16.5 L 4.8 16.5 C 3.8 16.5 3 16 3 15 Z"
        fill="#1E66F5"
        fillOpacity="0.38"
        stroke="#1E66F5"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      {/* Git branch node glyph on front */}
      <path
        d="M 7 11.5 L 7 13.5 M 10 11 C 10 11.8 8.8 12.5 7 12.5"
        stroke="white"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <circle cx="7" cy="11.5" r="1.2" fill="white" />
      <circle cx="7" cy="13.5" r="1.2" fill="white" />
      <circle cx="10" cy="11" r="1.2" fill="white" />
    </svg>
  );
}

export function DuoGroqLpuIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Micro-pins around silicon package */}
      <path
        d="M 6 1.5 L 6 3.5 M 10 1.5 L 10 3.5 M 14 1.5 L 14 3.5 M 6 16.5 L 6 18.5 M 10 16.5 L 10 18.5 M 14 16.5 L 14 18.5 M 1.5 6 L 3.5 6 M 1.5 10 L 3.5 10 M 1.5 14 L 3.5 14 M 16.5 6 L 18.5 6 M 16.5 10 L 18.5 10 M 16.5 14 L 18.5 14"
        stroke="#F59E0B"
        strokeWidth="1"
        strokeLinecap="round"
        opacity="0.85"
      />
      {/* Outer Ceramic Carrier with rich soft amber fill */}
      <rect
        x="3.5"
        y="3.5"
        width="13"
        height="13"
        rx="3.5"
        fill="#F59E0B"
        fillOpacity="0.22"
        stroke="#F59E0B"
        strokeWidth="1.25"
      />
      {/* Orientation Notch */}
      <polygon points="3.5,6.5 6.5,3.5 3.5,3.5" fill="#F59E0B" fillOpacity="0.4" />
      {/* Inner Silicon Die with saturated fill */}
      <rect
        x="6"
        y="6"
        width="8"
        height="8"
        rx="2"
        fill="#F59E0B"
        fillOpacity="0.45"
        stroke="#F59E0B"
        strokeWidth="1"
      />
      {/* Central Tensor Core status pip */}
      <circle cx="10" cy="10" r="1.5" fill="#E5484D" />
    </svg>
  );
}

export function DuoLineProofsIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Code Document Base with soft rose fill */}
      <path
        d="M 3 3.5 C 3 2.7 3.7 2 4.5 2 L 11.5 2 L 16 6.5 L 16 16.5 C 16 17.3 15.3 18 14.5 18 L 4.5 18 C 3.7 18 3 17.3 3 16.5 Z"
        fill="#E5484D"
        fillOpacity="0.18"
        stroke="#E5484D"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      {/* Dog-ear corner fold */}
      <path
        d="M 11.5 2 L 11.5 6.5 L 16 6.5 Z"
        fill="#E5484D"
        fillOpacity="0.38"
        stroke="#E5484D"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      {/* Code syntax lines */}
      <line x1="5.5" y1="7" x2="9" y2="7" stroke="#E5484D" strokeWidth="1.2" strokeLinecap="round" opacity="0.65" />
      <line x1="5.5" y1="9.5" x2="13.5" y2="9.5" stroke="#E5484D" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="5.5" y1="12" x2="11" y2="12" stroke="#E5484D" strokeWidth="1.2" strokeLinecap="round" opacity="0.65" />
      {/* Verification Shield Badge on bottom-right with high contrast white checkmark */}
      <g transform="translate(10.5, 10.5)">
        <circle cx="4" cy="4" r="3.75" fill="#E5484D" stroke="white" strokeWidth="1" />
        <path
          d="M 2.6 4 L 3.5 4.9 L 5.4 3"
          stroke="white"
          strokeWidth="1.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}

export function DuoDurablePipelineIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Step 1 Node (Top-left) */}
      <circle cx="5" cy="6" r="3" fill="#10B981" fillOpacity="0.25" stroke="#10B981" strokeWidth="1.25" />
      <circle cx="5" cy="6" r="1.2" fill="#10B981" />

      {/* Step 2 Node (Center) with saturated emerald fill */}
      <rect
        x="8.5"
        y="11.5"
        width="7"
        height="6"
        rx="2"
        fill="#10B981"
        fillOpacity="0.45"
        stroke="#10B981"
        strokeWidth="1.25"
      />

      {/* Connecting Directed Trace */}
      <path
        d="M 7.5 7.5 C 9.5 9 10.5 10 11.5 11.5"
        stroke="#10B981"
        strokeWidth="1.25"
        strokeLinecap="round"
        fill="none"
      />

      {/* Step 3 Node (Top-right) */}
      <circle cx="15" cy="5" r="3" fill="#10B981" fillOpacity="0.25" stroke="#10B981" strokeWidth="1.25" />
      <circle cx="15" cy="5" r="1.2" fill="#10B981" />

      {/* Connecting line to top-right */}
      <path
        d="M 13.5 11.5 C 14 9.5 14.5 8 14.8 7.5"
        stroke="#10B981"
        strokeWidth="1.25"
        strokeLinecap="round"
        fill="none"
      />

      {/* Circular retry arrow arc */}
      <path
        d="M 3.5 13 A 3 3 0 0 1 6.5 10.5"
        stroke="#10B981"
        strokeWidth="1.1"
        strokeLinecap="round"
        fill="none"
      />
      <polygon points="5.5,10 7,10.5 6,11.8" fill="#10B981" />
    </svg>
  );
}


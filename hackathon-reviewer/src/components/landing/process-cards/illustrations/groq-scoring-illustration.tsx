import React from "react";

export function GroqScoringIllustration({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 400 240"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`w-full h-full select-none ${className}`}
      aria-label="Groq LPU Rubric Scoring Illustration"
    >
      {/* ==================================================================== */}
      {/* 1. Boundary Grid & Outer Perimeter                                   */}
      {/* ==================================================================== */}
      <rect
        x="36"
        y="16"
        width="328"
        height="208"
        rx="8"
        className="stroke-neutral-300/80 dark:stroke-neutral-800/90"
        strokeWidth="1"
        strokeDasharray="3 3"
      />

      {/* Top Header Label */}
      <text
        x="350"
        y="30"
        textAnchor="end"
        className="fill-neutral-400 dark:fill-neutral-600 font-mono text-[8px] font-semibold tracking-widest"
      >
        GROQ LPU™ PARALLEL EVAL
      </text>

      {/* ==================================================================== */}
      {/* 2. Top Tier: 6 Criteria Icon Nodes (Inputs)                         */}
      {/* ==================================================================== */}

      {/* Node 1: Architecture (Grid / Modularity) */}
      <g transform="translate(59, 36)">
        <rect
          x="0"
          y="0"
          width="22"
          height="20"
          rx="4"
          className="fill-white dark:fill-neutral-900 stroke-neutral-300 dark:stroke-neutral-700"
          strokeWidth="1"
        />
        <rect x="4.5" y="5" width="5" height="4" rx="1" className="stroke-neutral-600 dark:stroke-neutral-400 fill-none" strokeWidth="0.75" />
        <rect x="12.5" y="5" width="5" height="4" rx="1" className="stroke-neutral-600 dark:stroke-neutral-400 fill-none" strokeWidth="0.75" />
        <rect x="8.5" y="11" width="5" height="4" rx="1" className="stroke-neutral-600 dark:stroke-neutral-400 fill-none" strokeWidth="0.75" />
      </g>
      <circle cx="70" cy="56" r="1.5" className="fill-neutral-400 dark:fill-neutral-600" />

      {/* Node 2: Security (Shield - Active in Red) */}
      <g transform="translate(111, 36)">
        <rect
          x="0"
          y="0"
          width="22"
          height="20"
          rx="4"
          className="fill-red-50/30 dark:fill-red-950/20 stroke-[#E5484D]"
          strokeWidth="1.25"
        />
        <path
          d="M 11 4 L 16 6 L 16 10 C 16 13 11 15.5 11 15.5 C 11 15.5 6 13 6 10 L 6 6 Z"
          stroke="#E5484D"
          strokeWidth="1"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </g>
      <circle cx="122" cy="56" r="1.75" fill="#E5484D" />

      {/* Node 3: Performance (Lightning) */}
      <g transform="translate(163, 36)">
        <rect
          x="0"
          y="0"
          width="22"
          height="20"
          rx="4"
          className="fill-white dark:fill-neutral-900 stroke-neutral-300 dark:stroke-neutral-700"
          strokeWidth="1"
        />
        <path
          d="M 12 4 L 8 10 L 12 10 L 10 16 L 15 9 L 11 9 Z"
          className="stroke-neutral-600 dark:stroke-neutral-400 fill-none"
          strokeWidth="1"
          strokeLinejoin="round"
        />
      </g>
      <circle cx="174" cy="56" r="1.5" className="fill-neutral-400 dark:fill-neutral-600" />

      {/* Node 4: Testing (Checkmark Circle) */}
      <g transform="translate(215, 36)">
        <rect
          x="0"
          y="0"
          width="22"
          height="20"
          rx="4"
          className="fill-white dark:fill-neutral-900 stroke-neutral-300 dark:stroke-neutral-700"
          strokeWidth="1"
        />
        <circle cx="11" cy="10" r="5" className="stroke-neutral-600 dark:stroke-neutral-400 fill-none" strokeWidth="1" />
        <path d="M 8.5 10 L 10 11.5 L 13.5 8.5" className="stroke-neutral-600 dark:stroke-neutral-400" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </g>
      <circle cx="226" cy="56" r="1.5" className="fill-neutral-400 dark:fill-neutral-600" />

      {/* Node 5: Specification (Target Crosshair) */}
      <g transform="translate(267, 36)">
        <rect
          x="0"
          y="0"
          width="22"
          height="20"
          rx="4"
          className="fill-white dark:fill-neutral-900 stroke-neutral-300 dark:stroke-neutral-700"
          strokeWidth="1"
        />
        <circle cx="11" cy="10" r="5" className="stroke-neutral-600 dark:stroke-neutral-400 fill-none" strokeWidth="1" />
        <circle cx="11" cy="10" r="1.5" className="fill-neutral-600 dark:fill-neutral-400" />
      </g>
      <circle cx="278" cy="56" r="1.5" className="fill-neutral-400 dark:fill-neutral-600" />

      {/* Node 6: Code Hygiene (AST Brackets { }) */}
      <g transform="translate(319, 36)">
        <rect
          x="0"
          y="0"
          width="22"
          height="20"
          rx="4"
          className="fill-white dark:fill-neutral-900 stroke-neutral-300 dark:stroke-neutral-700"
          strokeWidth="1"
        />
        <text
          x="11"
          y="13.5"
          textAnchor="middle"
          className="fill-neutral-600 dark:fill-neutral-400 font-mono text-[9px] font-semibold"
        >
          {"{}"}
        </text>
      </g>
      <circle cx="330" cy="56" r="1.5" className="fill-neutral-400 dark:fill-neutral-600" />

      {/* ==================================================================== */}
      {/* 3. Symmetrical Input Rays Converging into LPU                        */}
      {/* ==================================================================== */}
      <path
        d="M 70 56 L 70 70 L 175 92"
        className="stroke-neutral-300 dark:stroke-neutral-700"
        strokeWidth="1"
        fill="none"
      />
      <path
        d="M 122 56 L 122 74 L 185 92"
        stroke="#E5484D"
        strokeWidth="1.25"
        fill="none"
      />
      <path
        d="M 174 56 L 174 78 L 195 92"
        className="stroke-neutral-300 dark:stroke-neutral-700"
        strokeWidth="1"
        fill="none"
      />
      <path
        d="M 226 56 L 226 78 L 205 92"
        className="stroke-neutral-300 dark:stroke-neutral-700"
        strokeWidth="1"
        fill="none"
      />
      <path
        d="M 278 56 L 278 74 L 215 92"
        className="stroke-neutral-300 dark:stroke-neutral-700"
        strokeWidth="1"
        fill="none"
      />
      <path
        d="M 330 56 L 330 70 L 225 92"
        className="stroke-neutral-300 dark:stroke-neutral-700"
        strokeWidth="1"
        fill="none"
      />

      {/* Top Pin Terminals on LPU Package */}
      {[175, 185, 195, 205, 215, 225].map((px, idx) => (
        <circle
          key={px}
          cx={px}
          cy={92}
          r={idx === 1 ? 1.75 : 1.5}
          className={idx === 1 ? "fill-[#E5484D]" : "fill-neutral-400 dark:fill-neutral-600"}
        />
      ))}

      {/* ==================================================================== */}
      {/* 4. Center Tier: Groq LPU™ Silicon Chip                              */}
      {/* ==================================================================== */}
      {/* Outer Ceramic Carrier */}
      <rect
        x="167"
        y="92"
        width="66"
        height="48"
        rx="7"
        className="fill-white dark:fill-neutral-900 stroke-neutral-700 dark:stroke-neutral-300"
        strokeWidth="1.25"
      />
      {/* Orientation Notch */}
      <polygon
        points="167,99 174,92 167,92"
        className="fill-neutral-300 dark:fill-neutral-700"
      />

      {/* Inner Silicon Die */}
      <rect
        x="176"
        y="98"
        width="48"
        height="36"
        rx="3.5"
        className="fill-neutral-50 dark:fill-neutral-950 stroke-neutral-300 dark:stroke-neutral-700"
        strokeWidth="1"
      />

      {/* LPU Core Typography */}
      <text
        x="200"
        y="114"
        textAnchor="middle"
        className="fill-neutral-900 dark:fill-neutral-100 font-mono text-[9px] font-black tracking-widest"
      >
        LPU
      </text>

      {/* Active Low-Latency Status Dot */}
      <circle
        cx="200"
        cy="121"
        r="2"
        fill="#E5484D"
      />

      {/* Ultra-low Latency Tag */}
      <text
        x="200"
        y="130"
        textAnchor="middle"
        className="fill-[#E5484D] font-mono text-[7px] font-bold"
      >
        &lt; 8ms
      </text>

      {/* ==================================================================== */}
      {/* 5. Symmetrical Output Rays Emerging from LPU                         */}
      {/* ==================================================================== */}
      {/* Bottom Pin Terminals on LPU Package */}
      {[175, 185, 195, 205, 215, 225].map((px, idx) => (
        <circle
          key={px}
          cx={px}
          cy={140}
          r={idx === 1 ? 1.75 : 1.5}
          className={idx === 1 ? "fill-[#E5484D]" : "fill-neutral-400 dark:fill-neutral-600"}
        />
      ))}

      <path
        d="M 175 140 L 70 162 L 70 174"
        className="stroke-neutral-300 dark:stroke-neutral-700"
        strokeWidth="1"
        fill="none"
      />
      <path
        d="M 185 140 L 122 158 L 122 174"
        stroke="#E5484D"
        strokeWidth="1.25"
        fill="none"
      />
      <path
        d="M 195 140 L 174 154 L 174 174"
        className="stroke-neutral-300 dark:stroke-neutral-700"
        strokeWidth="1"
        fill="none"
      />
      <path
        d="M 205 140 L 226 154 L 226 174"
        className="stroke-neutral-300 dark:stroke-neutral-700"
        strokeWidth="1"
        fill="none"
      />
      <path
        d="M 215 140 L 278 158 L 278 174"
        className="stroke-neutral-300 dark:stroke-neutral-700"
        strokeWidth="1"
        fill="none"
      />
      <path
        d="M 225 140 L 330 162 L 330 174"
        className="stroke-neutral-300 dark:stroke-neutral-700"
        strokeWidth="1"
        fill="none"
      />

      {/* ==================================================================== */}
      {/* 6. Bottom Tier: 6 Calibrated Parallel Score Meters                   */}
      {/* ==================================================================== */}
      {[
        { x: 70, score: "98", active: false },
        { x: 122, score: "96", active: true },
        { x: 174, score: "94", active: false },
        { x: 226, score: "90", active: false },
        { x: 278, score: "95", active: false },
        { x: 330, score: "92", active: false },
      ].map((col) => (
        <g key={col.x}>
          {/* Vertical Meter Track */}
          <line
            x1={col.x}
            y1="174"
            x2={col.x}
            y2="190"
            className={col.active ? "stroke-[#E5484D]" : "stroke-neutral-300 dark:stroke-neutral-700"}
            strokeWidth={col.active ? "1.5" : "1"}
            strokeLinecap="round"
          />
          {/* Terminal Pip Dot */}
          <circle
            cx={col.x}
            cy="174"
            r={col.active ? 2 : 1.5}
            className={col.active ? "fill-[#E5484D]" : "fill-neutral-400 dark:fill-neutral-600"}
          />
          {/* Score Typography */}
          <text
            x={col.x}
            y="202"
            textAnchor="middle"
            className={`font-mono text-[8.5px] ${
              col.active ? "fill-[#E5484D] font-bold" : "fill-neutral-600 dark:fill-neutral-400 font-medium"
            }`}
          >
            {col.score}
          </text>
        </g>
      ))}
    </svg>
  );
}

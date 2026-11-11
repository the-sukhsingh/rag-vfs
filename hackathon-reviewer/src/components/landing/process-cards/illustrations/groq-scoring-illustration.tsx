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
      {/* 2. Central Groq LPU™ Silicon Die                                    */}
      {/* ==================================================================== */}
      {/* Top and Bottom Pins */}
      {[172, 185, 198].map((px) => (
        <g key={px}>
          <line
            x1={px}
            y1="77"
            x2={px}
            y2="85"
            className="stroke-neutral-300 dark:stroke-neutral-700"
            strokeWidth="1"
          />
          <line
            x1={px}
            y1="145"
            x2={px}
            y2="153"
            className="stroke-neutral-300 dark:stroke-neutral-700"
            strokeWidth="1"
          />
        </g>
      ))}

      {/* Ceramic Carrier Package */}
      <rect
        x="155"
        y="85"
        width="60"
        height="60"
        rx="7"
        className="fill-white dark:fill-neutral-900 stroke-neutral-700 dark:stroke-neutral-300"
        strokeWidth="1.25"
      />
      {/* Pin-1 Orientation Notch */}
      <polygon
        points="155,93 163,85 155,85"
        className="fill-neutral-300 dark:fill-neutral-700"
      />

      {/* Inner Silicon Core */}
      <rect
        x="165"
        y="95"
        width="40"
        height="40"
        rx="3.5"
        className="fill-neutral-50 dark:fill-neutral-950 stroke-neutral-300 dark:stroke-neutral-700"
        strokeWidth="1"
      />

      {/* Silicon Tensor Core Micro-Lines */}
      <line
        x1="165"
        y1="108"
        x2="205"
        y2="108"
        className="stroke-neutral-200 dark:stroke-neutral-800"
        strokeWidth="0.75"
      />
      <line
        x1="165"
        y1="122"
        x2="205"
        y2="122"
        className="stroke-neutral-200 dark:stroke-neutral-800"
        strokeWidth="0.75"
      />

      {/* Core Typography */}
      <text
        x="185"
        y="114"
        textAnchor="middle"
        className="fill-neutral-900 dark:fill-neutral-100 font-mono text-[9px] font-black tracking-widest"
      >
        LPU
      </text>

      {/* Active Red Pulse Status Dot */}
      <circle
        cx="185"
        cy="123"
        r="2"
        fill="#E5484D"
      />

      {/* Low-Latency Inference Telemetry */}
      <text
        x="185"
        y="168"
        textAnchor="middle"
        className="fill-[#E5484D] font-mono text-[8px] font-bold tracking-tight"
      >
        &lt; 8ms PARALLEL
      </text>

      {/* ==================================================================== */}
      {/* 3. Six Evaluation Criteria Icon Nodes (Left Side)                   */}
      {/* ==================================================================== */}

      {/* Node 1: Architecture (Grid / Modularity) */}
      <g transform="translate(54, 32)">
        <rect
          x="0"
          y="0"
          width="24"
          height="20"
          rx="4"
          className="fill-white dark:fill-neutral-900 stroke-neutral-300 dark:stroke-neutral-700"
          strokeWidth="1"
        />
        <rect x="5" y="5" width="5" height="4" rx="1" className="stroke-neutral-600 dark:stroke-neutral-400 fill-none" strokeWidth="0.75" />
        <rect x="14" y="5" width="5" height="4" rx="1" className="stroke-neutral-600 dark:stroke-neutral-400 fill-none" strokeWidth="0.75" />
        <rect x="9.5" y="11" width="5" height="4" rx="1" className="stroke-neutral-600 dark:stroke-neutral-400 fill-none" strokeWidth="0.75" />
      </g>

      {/* Node 2: Security (Shield - Active in Red) */}
      <g transform="translate(54, 60)">
        <rect
          x="0"
          y="0"
          width="24"
          height="20"
          rx="4"
          className="fill-red-50/30 dark:fill-red-950/20 stroke-[#E5484D]"
          strokeWidth="1.25"
        />
        <path
          d="M 12 4 L 17 6 L 17 10 C 17 13 12 15.5 12 15.5 C 12 15.5 7 13 7 10 L 7 6 Z"
          stroke="#E5484D"
          strokeWidth="1"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </g>

      {/* Node 3: Performance (Lightning / Speed) */}
      <g transform="translate(54, 88)">
        <rect
          x="0"
          y="0"
          width="24"
          height="20"
          rx="4"
          className="fill-white dark:fill-neutral-900 stroke-neutral-300 dark:stroke-neutral-700"
          strokeWidth="1"
        />
        <path
          d="M 13 4 L 9 10 L 13 10 L 11 16 L 16 9 L 12 9 Z"
          className="stroke-neutral-600 dark:stroke-neutral-400 fill-none"
          strokeWidth="1"
          strokeLinejoin="round"
        />
      </g>

      {/* Node 4: Testing (Checkmark Circle) */}
      <g transform="translate(54, 116)">
        <rect
          x="0"
          y="0"
          width="24"
          height="20"
          rx="4"
          className="fill-white dark:fill-neutral-900 stroke-neutral-300 dark:stroke-neutral-700"
          strokeWidth="1"
        />
        <circle cx="12" cy="10" r="5" className="stroke-neutral-600 dark:stroke-neutral-400 fill-none" strokeWidth="1" />
        <path d="M 9.5 10 L 11 11.5 L 14.5 8.5" className="stroke-neutral-600 dark:stroke-neutral-400" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </g>

      {/* Node 5: Specification (Target Crosshair) */}
      <g transform="translate(54, 144)">
        <rect
          x="0"
          y="0"
          width="24"
          height="20"
          rx="4"
          className="fill-white dark:fill-neutral-900 stroke-neutral-300 dark:stroke-neutral-700"
          strokeWidth="1"
        />
        <circle cx="12" cy="10" r="5" className="stroke-neutral-600 dark:stroke-neutral-400 fill-none" strokeWidth="1" />
        <circle cx="12" cy="10" r="1.5" className="fill-neutral-600 dark:fill-neutral-400" />
      </g>

      {/* Node 6: Code Hygiene (AST Brackets { }) */}
      <g transform="translate(54, 172)">
        <rect
          x="0"
          y="0"
          width="24"
          height="20"
          rx="4"
          className="fill-white dark:fill-neutral-900 stroke-neutral-300 dark:stroke-neutral-700"
          strokeWidth="1"
        />
        <text
          x="12"
          y="13.5"
          textAnchor="middle"
          className="fill-neutral-600 dark:fill-neutral-400 font-mono text-[9px] font-semibold"
        >
          {"{}"}
        </text>
      </g>

      {/* ==================================================================== */}
      {/* 4. Orthogonal Circuit Traces (Inputs to LPU)                         */}
      {/* ==================================================================== */}
      {/* Trace 1 (y=42 -> pin y=92) */}
      <path
        d="M 78 42 L 115 42 L 115 92 L 155 92"
        className="stroke-neutral-300 dark:stroke-neutral-700"
        strokeWidth="1"
        fill="none"
      />
      <circle cx="155" cy="92" r="1.5" className="fill-neutral-400 dark:fill-neutral-600" />

      {/* Trace 2 (y=70 -> pin y=100) - Active Red Accent */}
      <path
        d="M 78 70 L 125 70 L 125 100 L 155 100"
        stroke="#E5484D"
        strokeWidth="1.25"
        fill="none"
      />
      <circle cx="155" cy="100" r="1.75" fill="#E5484D" />

      {/* Trace 3 (y=98 -> pin y=108) */}
      <path
        d="M 78 98 L 135 98 L 135 108 L 155 108"
        className="stroke-neutral-300 dark:stroke-neutral-700"
        strokeWidth="1"
        fill="none"
      />
      <circle cx="155" cy="108" r="1.5" className="fill-neutral-400 dark:fill-neutral-600" />

      {/* Trace 4 (y=126 -> pin y=116) */}
      <path
        d="M 78 126 L 135 126 L 135 116 L 155 116"
        className="stroke-neutral-300 dark:stroke-neutral-700"
        strokeWidth="1"
        fill="none"
      />
      <circle cx="155" cy="116" r="1.5" className="fill-neutral-400 dark:fill-neutral-600" />

      {/* Trace 5 (y=154 -> pin y=124) */}
      <path
        d="M 78 154 L 125 154 L 125 124 L 155 124"
        className="stroke-neutral-300 dark:stroke-neutral-700"
        strokeWidth="1"
        fill="none"
      />
      <circle cx="155" cy="124" r="1.5" className="fill-neutral-400 dark:fill-neutral-600" />

      {/* Trace 6 (y=182 -> pin y=132) */}
      <path
        d="M 78 182 L 115 182 L 115 132 L 155 132"
        className="stroke-neutral-300 dark:stroke-neutral-700"
        strokeWidth="1"
        fill="none"
      />
      <circle cx="155" cy="132" r="1.5" className="fill-neutral-400 dark:fill-neutral-600" />

      {/* ==================================================================== */}
      {/* 5. Output Circuit Traces & Calibrated Score Meters (Right Side)      */}
      {/* ==================================================================== */}
      {[
        { pinY: 92, y: 42, score: "98", w: 58, active: false },
        { pinY: 100, y: 70, score: "96", w: 54, active: true },
        { pinY: 108, y: 98, score: "94", w: 50, active: false },
        { pinY: 116, y: 126, score: "90", w: 45, active: false },
        { pinY: 124, y: 154, score: "95", w: 52, active: false },
        { pinY: 132, y: 182, score: "92", w: 48, active: false },
      ].map((channel, i) => (
        <g key={i}>
          {/* Output Orthogonal Trace from LPU to Meter */}
          <path
            d={`M 215 ${channel.pinY} L ${i === 0 || i === 5 ? 245 : i === 1 || i === 4 ? 235 : 225} ${channel.pinY} L ${i === 0 || i === 5 ? 245 : i === 1 || i === 4 ? 235 : 225} ${channel.y} L 255 ${channel.y}`}
            className={channel.active ? "stroke-[#E5484D]" : "stroke-neutral-300 dark:stroke-neutral-700"}
            strokeWidth={channel.active ? "1.25" : "1"}
            fill="none"
          />
          {/* Pin Dot on LPU */}
          <circle
            cx="215"
            cy={channel.pinY}
            r={channel.active ? "1.75" : "1.5"}
            className={channel.active ? "fill-[#E5484D]" : "fill-neutral-400 dark:fill-neutral-600"}
          />

          {/* Meter Channel Track */}
          <line
            x1="255"
            y1={channel.y}
            x2="320"
            y2={channel.y}
            className="stroke-neutral-200 dark:stroke-neutral-800"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          {/* Meter Channel Progress */}
          <line
            x1="255"
            y1={channel.y}
            x2={255 + channel.w}
            y2={channel.y}
            className={channel.active ? "stroke-[#E5484D]" : "stroke-neutral-700 dark:stroke-neutral-300"}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          {/* Progress Terminal Pip */}
          <circle
            cx={255 + channel.w}
            cy={channel.y}
            r="1.75"
            className={channel.active ? "fill-[#E5484D]" : "fill-neutral-700 dark:fill-neutral-300"}
          />

          {/* Score Typography */}
          <text
            x="332"
            y={channel.y + 3}
            className={`font-mono text-[8.5px] ${
              channel.active ? "fill-[#E5484D] font-bold" : "fill-neutral-600 dark:fill-neutral-400 font-medium"
            }`}
          >
            {channel.score}
          </text>
        </g>
      ))}
    </svg>
  );
}

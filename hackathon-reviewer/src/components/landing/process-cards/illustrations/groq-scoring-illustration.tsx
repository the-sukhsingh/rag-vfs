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
      {/* 1. Six Evaluation Input Nodes (Left Side)                           */}
      {/* ==================================================================== */}
      <text
        x="24"
        y="30"
        className="fill-neutral-400 dark:fill-neutral-600 font-mono text-[8px] font-semibold tracking-widest"
      >
        6 CRITERIA VECTORS
      </text>

      {[
        { label: "ARCH", y: 52 },
        { label: "SEC", y: 80, active: true },
        { label: "PERF", y: 108 },
        { label: "TEST", y: 136 },
        { label: "SPEC", y: 164 },
        { label: "HYG", y: 192 },
      ].map((node, i) => (
        <g key={node.label}>
          {/* Minimal Label + Dot Terminal */}
          <circle
            cx="32"
            cy={node.y}
            r="2"
            className={node.active ? "fill-[#E5484D]" : "fill-neutral-400 dark:fill-neutral-600"}
          />
          <text
            x="40"
            y={node.y + 3}
            className={`font-mono text-[8.5px] font-medium ${
              node.active ? "fill-[#E5484D] font-bold" : "fill-neutral-600 dark:fill-neutral-400"
            }`}
          >
            {node.label}
          </text>

          {/* Thin Conductor Hairline to LPU Pin */}
          <path
            d={`M 66 ${node.y} L 110 ${node.y} C 120 ${node.y} 128 ${95 + i * 10} 142 ${95 + i * 10}`}
            className={node.active ? "stroke-[#E5484D]" : "stroke-neutral-300 dark:stroke-neutral-800"}
            strokeWidth="1"
          />
          {/* Terminal Pin Dot on LPU */}
          <circle
            cx="142"
            cy={95 + i * 10}
            r="1.5"
            className={node.active ? "fill-[#E5484D]" : "fill-neutral-400 dark:fill-neutral-600"}
          />
        </g>
      ))}

      {/* ==================================================================== */}
      {/* 2. Central Groq LPU™ Silicon Die                                    */}
      {/* ==================================================================== */}
      {/* Top and Bottom Micro-Pins */}
      {[162, 175, 188].map((px) => (
        <g key={px}>
          <line
            x1={px}
            y1="82"
            x2={px}
            y2="90"
            className="stroke-neutral-300 dark:stroke-neutral-700"
            strokeWidth="1"
          />
          <line
            x1={px}
            y1="150"
            x2={px}
            y2="158"
            className="stroke-neutral-300 dark:stroke-neutral-700"
            strokeWidth="1"
          />
        </g>
      ))}

      {/* Outer Ceramic Carrier */}
      <rect
        x="146"
        y="90"
        width="60"
        height="60"
        rx="6"
        className="fill-white dark:fill-neutral-900 stroke-neutral-700 dark:stroke-neutral-300"
        strokeWidth="1.25"
      />
      {/* Corner Pin-1 Notch */}
      <polygon
        points="146,98 154,90 146,90"
        className="fill-neutral-300 dark:fill-neutral-700"
      />

      {/* Inner Silicon Core */}
      <rect
        x="156"
        y="100"
        width="40"
        height="40"
        rx="3"
        className="fill-neutral-50 dark:fill-neutral-950 stroke-neutral-300 dark:stroke-neutral-700"
        strokeWidth="1"
      />

      {/* LPU Typography */}
      <text
        x="176"
        y="120"
        textAnchor="middle"
        className="fill-neutral-900 dark:fill-neutral-100 font-mono text-[9px] font-black tracking-widest"
      >
        LPU
      </text>

      {/* Red Low-Latency Status Indicator */}
      <circle
        cx="176"
        cy="130"
        r="2"
        fill="#E5484D"
      />

      {/* Latency Telemetry Below Chip */}
      <text
        x="176"
        y="172"
        textAnchor="middle"
        className="fill-[#E5484D] font-mono text-[8px] font-bold tracking-tight"
      >
        &lt; 8ms INFERENCE
      </text>

      {/* ==================================================================== */}
      {/* 3. Output Traces to Minimal Score Bars (Right Side)                 */}
      {/* ==================================================================== */}
      <text
        x="248"
        y="30"
        className="fill-neutral-400 dark:fill-neutral-600 font-mono text-[8px] font-semibold tracking-widest"
      >
        OBJECTIVE SCORES
      </text>

      {[
        { score: "98", w: 76, y: 52 },
        { score: "96", w: 72, y: 80, active: true },
        { score: "94", w: 68, y: 108 },
        { score: "90", w: 62, y: 136 },
        { score: "95", w: 70, y: 164 },
        { score: "92", w: 65, y: 192 },
      ].map((bar, i) => {
        const pinY = 95 + i * 10;
        return (
          <g key={i}>
            {/* Output Hairline from LPU Pin to Meter */}
            <path
              d={`M 206 ${pinY} L 220 ${pinY} C 228 ${pinY} 234 ${bar.y} 248 ${bar.y} L 256 ${bar.y}`}
              className={bar.active ? "stroke-[#E5484D]" : "stroke-neutral-300 dark:stroke-neutral-800"}
              strokeWidth="1"
            />
            {/* Output Pin Terminal Dot */}
            <circle
              cx="206"
              cy={pinY}
              r="1.5"
              className={bar.active ? "fill-[#E5484D]" : "fill-neutral-400 dark:fill-neutral-600"}
            />

            {/* Minimal Meter Bar Track */}
            <line
              x1="256"
              y1={bar.y}
              x2="340"
              y2={bar.y}
              className="stroke-neutral-200 dark:stroke-neutral-800"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            {/* Filled Progress */}
            <line
              x1="256"
              y1={bar.y}
              x2={256 + bar.w}
              y2={bar.y}
              className={bar.active ? "stroke-[#E5484D]" : "stroke-neutral-700 dark:stroke-neutral-300"}
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            {/* Score Number */}
            <text
              x="352"
              y={bar.y + 3}
              className={`font-mono text-[9px] font-semibold ${
                bar.active ? "fill-[#E5484D] font-bold" : "fill-neutral-600 dark:fill-neutral-400"
              }`}
            >
              {bar.score}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

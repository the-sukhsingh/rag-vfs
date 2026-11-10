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
      {/* 1. Six Evaluation Criteria Nodes (Left Input Column)                */}
      {/* ==================================================================== */}
      {[
        { id: "ARCH", label: "ARCH", y: 34, full: "Architecture" },
        { id: "SEC", label: "SEC", y: 68, full: "Security" },
        { id: "PERF", label: "PERF", y: 102, full: "Performance" },
        { id: "TEST", label: "TEST", y: 136, full: "Test Coverage" },
        { id: "SPEC", label: "SPEC", y: 170, full: "Spec Alignment" },
        { id: "HYGIENE", label: "HYG", y: 204, full: "Code Hygiene" },
      ].map((node, i) => (
        <g key={node.id}>
          {/* Node Pill */}
          <rect
            x="20"
            y={node.y - 10}
            width="58"
            height="20"
            rx="4"
            className="fill-white dark:fill-neutral-900 stroke-neutral-300 dark:stroke-neutral-700"
            strokeWidth="1.25"
          />
          {/* Node Category Indicator Dot */}
          <circle
            cx="28"
            cy={node.y}
            r="2"
            className={i === 1 ? "fill-[#E5484D]" : "fill-neutral-400 dark:fill-neutral-500"}
          />
          <text
            x="36"
            y={node.y + 3.5}
            className="fill-neutral-700 dark:fill-neutral-300 font-mono text-[9px] font-semibold tracking-wider"
          >
            {node.label}
          </text>

          {/* Simultaneous Input Conductor Trace to LPU Pin */}
          <path
            d={`M 78 ${node.y} L 120 ${node.y} C 128 ${node.y} 134 ${100 + i * 8} 142 ${100 + i * 8}`}
            className={i === 1 ? "stroke-[#E5484D]" : "stroke-neutral-300 dark:stroke-neutral-700"}
            strokeWidth="1.25"
            strokeDasharray={i === 1 ? "none" : "none"}
          />
          {/* Input Bus Terminal Pin Dot */}
          <circle
            cx="142"
            cy={100 + i * 8}
            r="1.75"
            className={i === 1 ? "fill-[#E5484D]" : "fill-neutral-400 dark:fill-neutral-600"}
          />
        </g>
      ))}

      {/* Input Bus Bracket Label */}
      <text
        x="20"
        y="16"
        className="fill-neutral-400 dark:fill-neutral-500 font-mono text-[8px] font-bold tracking-widest"
      >
        6 CRITERIA NODES
      </text>

      {/* ==================================================================== */}
      {/* 2. Central Groq LPU™ Processor Package                               */}
      {/* ==================================================================== */}
      {/* Micro-pins: Top & Bottom Bus */}
      {[162, 174, 186, 198].map((px) => (
        <g key={px}>
          <line
            x1={px}
            y1="76"
            x2={px}
            y2="84"
            className="stroke-neutral-300 dark:stroke-neutral-700"
            strokeWidth="1.25"
          />
          <line
            x1={px}
            y1="156"
            x2={px}
            y2="164"
            className="stroke-neutral-300 dark:stroke-neutral-700"
            strokeWidth="1.25"
          />
        </g>
      ))}

      {/* Outer Ceramic Carrier */}
      <rect
        x="146"
        y="84"
        width="68"
        height="72"
        rx="8"
        className="fill-neutral-50 dark:fill-neutral-950 stroke-neutral-700 dark:stroke-neutral-300"
        strokeWidth="1.5"
      />
      {/* Corner Orientation Chamfer (Pin 1 Indicator) */}
      <polygon
        points="146,94 156,84 146,84"
        className="fill-neutral-300 dark:fill-neutral-700"
      />

      {/* Inner Silicon Die */}
      <rect
        x="156"
        y="94"
        width="48"
        height="52"
        rx="4"
        className="fill-white dark:fill-neutral-900 stroke-neutral-400 dark:stroke-neutral-600"
        strokeWidth="1.25"
      />

      {/* Tensor Core Matrix Traces (Micro Circuit Lines) */}
      <line
        x1="156"
        y1="110"
        x2="204"
        y2="110"
        className="stroke-neutral-200 dark:stroke-neutral-800"
        strokeWidth="1"
      />
      <line
        x1="156"
        y1="130"
        x2="204"
        y2="130"
        className="stroke-neutral-200 dark:stroke-neutral-800"
        strokeWidth="1"
      />
      <line
        x1="172"
        y1="94"
        x2="172"
        y2="146"
        className="stroke-neutral-200 dark:stroke-neutral-800"
        strokeWidth="1"
      />
      <line
        x1="188"
        y1="94"
        x2="188"
        y2="146"
        className="stroke-neutral-200 dark:stroke-neutral-800"
        strokeWidth="1"
      />

      {/* LPU Core Typography */}
      <text
        x="180"
        y="116"
        textAnchor="middle"
        className="fill-neutral-900 dark:fill-neutral-100 font-mono text-[9px] font-black tracking-wider"
      >
        GROQ
      </text>
      <text
        x="180"
        y="126"
        textAnchor="middle"
        className="fill-[#E5484D] font-mono text-[8px] font-bold tracking-widest"
      >
        LPU™
      </text>

      {/* Low-Latency Pulse Status Dot */}
      <circle
        cx="180"
        cy="138"
        r="2"
        fill="#E5484D"
      />

      {/* Latency Tag Below Chip */}
      <rect
        x="151"
        y="172"
        width="58"
        height="16"
        rx="3"
        className="fill-neutral-100 dark:fill-neutral-900 stroke-neutral-200 dark:stroke-neutral-800"
        strokeWidth="1"
      />
      <text
        x="180"
        y="183.5"
        textAnchor="middle"
        className="fill-[#E5484D] font-mono text-[8px] font-bold tracking-tight"
      >
        &lt; 8ms PARALLEL
      </text>

      {/* ==================================================================== */}
      {/* 3. Output Conductor Traces to Score Readouts                         */}
      {/* ==================================================================== */}
      {[
        { y: 34, score: "98", pct: 98, active: false },
        { y: 68, score: "96", pct: 96, active: true },
        { y: 102, score: "94", pct: 94, active: false },
        { y: 136, score: "90", pct: 90, active: false },
        { y: 170, score: "95", pct: 95, active: false },
        { y: 204, score: "92", pct: 92, active: false },
      ].map((bar, i) => {
        const pinY = 100 + i * 8;
        return (
          <g key={i}>
            {/* Output Trace from LPU to Score Meter */}
            <path
              d={`M 214 ${pinY} L 222 ${pinY} C 230 ${pinY} 236 ${bar.y} 244 ${bar.y} L 260 ${bar.y}`}
              className={bar.active ? "stroke-[#E5484D]" : "stroke-neutral-300 dark:stroke-neutral-700"}
              strokeWidth="1.25"
            />
            {/* Output Pin Dot */}
            <circle
              cx="214"
              cy={pinY}
              r="1.75"
              className={bar.active ? "fill-[#E5484D]" : "fill-neutral-400 dark:fill-neutral-600"}
            />

            {/* Score Row Container */}
            <g transform={`translate(260, ${bar.y - 10})`}>
              {/* Row Background Track */}
              <rect
                x="0"
                y="0"
                width="120"
                height="20"
                rx="4"
                className={
                  bar.active
                    ? "fill-red-50/50 dark:fill-red-950/20 stroke-[#E5484D]"
                    : "fill-white dark:fill-neutral-900 stroke-neutral-200 dark:stroke-neutral-800"
                }
                strokeWidth={bar.active ? "1.25" : "1"}
              />

              {/* Meter Calibrated Track */}
              <line
                x1="8"
                y1="10"
                x2="80"
                y2="10"
                className="stroke-neutral-200 dark:stroke-neutral-800"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              {/* Meter Filled Progress */}
              <line
                x1="8"
                y1="10"
                x2={8 + (72 * bar.pct) / 100}
                y2="10"
                className={bar.active ? "stroke-[#E5484D]" : "stroke-neutral-700 dark:stroke-neutral-300"}
                strokeWidth="2.5"
                strokeLinecap="round"
              />

              {/* Metric Score Text */}
              <text
                x="92"
                y="13.5"
                className={`font-mono text-[9px] font-bold ${
                  bar.active ? "fill-[#E5484D]" : "fill-neutral-700 dark:fill-neutral-300"
                }`}
              >
                {bar.score}
              </text>
            </g>
          </g>
        );
      })}

      {/* Output Header Label */}
      <text
        x="260"
        y="16"
        className="fill-neutral-400 dark:fill-neutral-500 font-mono text-[8px] font-bold tracking-widest"
      >
        EVALUATION SCORES
      </text>
    </svg>
  );
}


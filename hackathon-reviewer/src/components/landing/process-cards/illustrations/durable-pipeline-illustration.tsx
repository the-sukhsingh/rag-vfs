import React from "react";

export function DurablePipelineIllustration({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 400 240"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`w-full h-full select-none ${className}`}
      aria-label="Durable Pipeline and Live Sync Illustration"
    >
      {/* ==================================================================== */}
      {/* 1. Header Label                                                      */}
      {/* ==================================================================== */}
      <text
        x="24"
        y="30"
        className="fill-neutral-400 dark:fill-neutral-600 font-mono text-[8px] font-semibold tracking-widest"
      >
        DURABLE STEP DAG · RETRY SAFE
      </text>

      {/* ==================================================================== */}
      {/* 2. Four Connected Workflow Nodes                                     */}
      {/* ==================================================================== */}

      {/* Continuous Pipeline Backbone Wire */}
      <line
        x1="56"
        y1="72"
        x2="344"
        y2="72"
        className="stroke-neutral-300 dark:stroke-neutral-800"
        strokeWidth="1"
      />

      {/* Node 1: repo.clone */}
      <g transform="translate(32, 54)">
        <rect
          x="0"
          y="0"
          width="60"
          height="36"
          rx="5"
          className="fill-white dark:fill-neutral-900 stroke-neutral-300 dark:stroke-neutral-700"
          strokeWidth="1"
        />
        <text
          x="30"
          y="22"
          textAnchor="middle"
          className="fill-neutral-800 dark:fill-neutral-200 font-mono text-[8.5px] font-medium"
        >
          clone
        </text>
      </g>

      {/* Arrow 1 -> 2 */}
      <polygon
        points="106,70 110,72 106,74"
        className="fill-neutral-400 dark:fill-neutral-600"
      />

      {/* Node 2: vfs.ast */}
      <g transform="translate(120, 54)">
        <rect
          x="0"
          y="0"
          width="60"
          height="36"
          rx="5"
          className="fill-white dark:fill-neutral-900 stroke-neutral-300 dark:stroke-neutral-700"
          strokeWidth="1"
        />
        <text
          x="30"
          y="22"
          textAnchor="middle"
          className="fill-neutral-800 dark:fill-neutral-200 font-mono text-[8.5px] font-medium"
        >
          vfs.ast
        </text>
      </g>

      {/* Arrow 2 -> 3 */}
      <polygon
        points="194,70 198,72 194,74"
        fill="#1E66F5"
      />

      {/* Node 3: groq.eval (Central Durable Execution Node) */}
      <g transform="translate(208, 50)">
        <rect
          x="0"
          y="0"
          width="72"
          height="44"
          rx="6"
          className="fill-blue-50/30 dark:fill-blue-950/20 stroke-[#1E66F5]"
          strokeWidth="1.25"
        />
        <text
          x="36"
          y="22"
          textAnchor="middle"
          className="fill-neutral-900 dark:fill-neutral-100 font-mono text-[9px] font-bold"
        >
          groq.eval
        </text>
        <text
          x="36"
          y="34"
          textAnchor="middle"
          className="fill-[#1E66F5] font-mono text-[7px] font-semibold"
        >
          durable step
        </text>
      </g>

      {/* Circular Retry Arrow Around Execution Node */}
      <g transform="translate(268, 38)">
        <path
          d="M 10 10 A 8 8 0 1 0 2 13"
          fill="none"
          stroke="#1E66F5"
          strokeWidth="1"
          strokeDasharray="2 2"
        />
        <polygon
          points="1,10 5,14 0,15"
          fill="#1E66F5"
        />
        <text
          x="14"
          y="10"
          className="fill-[#1E66F5] font-mono text-[7px] font-bold"
        >
          ↻ retry
        </text>
      </g>

      {/* Arrow 3 -> 4 */}
      <polygon
        points="294,70 298,72 294,74"
        className="fill-neutral-400 dark:fill-neutral-600"
      />

      {/* Node 4: sync.post */}
      <g transform="translate(308, 54)">
        <rect
          x="0"
          y="0"
          width="60"
          height="36"
          rx="5"
          className="fill-white dark:fill-neutral-900 stroke-neutral-300 dark:stroke-neutral-700"
          strokeWidth="1"
        />
        <text
          x="30"
          y="22"
          textAnchor="middle"
          className="fill-neutral-800 dark:fill-neutral-200 font-mono text-[8.5px] font-medium"
        >
          sync
        </text>
      </g>

      {/* ==================================================================== */}
      {/* 3. Output Hairlines to Webhook & Leaderboard                         */}
      {/* ==================================================================== */}
      <path
        d="M 338 90 L 338 116 C 338 122 334 126 326 126 L 100 126 C 92 126 88 130 88 136 L 88 148"
        className="stroke-neutral-300 dark:stroke-neutral-800"
        strokeWidth="1"
      />
      <path
        d="M 338 116 C 338 122 334 126 326 126 L 260 126 C 254 126 250 130 250 136 L 250 148"
        className="stroke-neutral-300 dark:stroke-neutral-800"
        strokeWidth="1"
      />
      <circle cx="250" cy="126" r="1.5" fill="#1E66F5" />

      {/* ==================================================================== */}
      {/* 4. Minimal Webhook Dispatch Box (Bottom Left)                        */}
      {/* ==================================================================== */}
      <g transform="translate(32, 148)">
        <rect
          x="0"
          y="0"
          width="132"
          height="54"
          rx="5"
          className="fill-white dark:fill-neutral-900 stroke-neutral-300 dark:stroke-neutral-700"
          strokeWidth="1"
        />
        {/* Radio Broadcast Waves */}
        <circle cx="16" cy="18" r="2" fill="#1E66F5" />
        <path
          d="M 12 18 A 4 4 0 0 1 20 18"
          stroke="#1E66F5"
          strokeWidth="1"
          fill="none"
        />
        <text
          x="28"
          y="21"
          className="fill-neutral-800 dark:fill-neutral-200 font-mono text-[8.5px] font-semibold"
        >
          webhook.dispatch
        </text>
        <text
          x="14"
          y="40"
          className="fill-neutral-500 dark:fill-neutral-400 font-mono text-[7.5px]"
        >
          POST /api/eval/sync (200 OK)
        </text>
      </g>

      {/* ==================================================================== */}
      {/* 5. Minimal Live Leaderboard Panel (Bottom Right)                     */}
      {/* ==================================================================== */}
      <g transform="translate(196, 148)">
        <rect
          x="0"
          y="0"
          width="172"
          height="54"
          rx="5"
          className="fill-white dark:fill-neutral-900 stroke-neutral-300 dark:stroke-neutral-700"
          strokeWidth="1"
        />
        {/* Header with Live Pulse */}
        <text
          x="12"
          y="18"
          className="fill-neutral-800 dark:fill-neutral-200 font-mono text-[8px] font-semibold"
        >
          LIVE LEADERBOARD
        </text>
        <circle cx="152" cy="14" r="2.5" fill="#1E66F5" />

        {/* Row 1 (Rank 1 Highlighted in Blue) */}
        <g transform="translate(12, 26)">
          <text x="0" y="8" className="fill-[#1E66F5] font-mono text-[8px] font-bold">
            #1
          </text>
          <text x="18" y="8" className="fill-neutral-800 dark:fill-neutral-200 font-mono text-[8px]">
            team-vortex
          </text>
          <line x1="84" y1="5.5" x2="118" y2="5.5" stroke="#1E66F5" strokeWidth="1.5" strokeLinecap="round" />
          <text x="126" y="8" className="fill-[#1E66F5] font-mono text-[8px] font-bold">
            98
          </text>
        </g>

        {/* Row 2 */}
        <g transform="translate(12, 38)">
          <text x="0" y="8" className="fill-neutral-400 dark:fill-neutral-500 font-mono text-[7.5px]">
            #2
          </text>
          <text x="18" y="8" className="fill-neutral-600 dark:fill-neutral-400 font-mono text-[7.5px]">
            hyper-agent
          </text>
          <line x1="84" y1="5.5" x2="110" y2="5.5" className="stroke-neutral-300 dark:stroke-neutral-700" strokeWidth="1.5" strokeLinecap="round" />
          <text x="126" y="8" className="fill-neutral-500 dark:fill-neutral-400 font-mono text-[7.5px]">
            92
          </text>
        </g>
      </g>
    </svg>
  );
}

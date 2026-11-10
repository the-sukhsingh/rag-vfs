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
        x="20"
        y="18"
        className="fill-neutral-400 dark:fill-neutral-500 font-mono text-[8px] font-bold tracking-widest"
      >
        DURABLE STEP FUNCTION DAG
      </text>

      {/* ==================================================================== */}
      {/* 2. Four Connected Workflow Nodes                                     */}
      {/* ==================================================================== */}

      {/* Node 1: repo.clone */}
      <g transform="translate(20, 32)">
        <rect
          x="0"
          y="0"
          width="68"
          height="38"
          rx="5"
          className="fill-white dark:fill-neutral-900 stroke-neutral-300 dark:stroke-neutral-700"
          strokeWidth="1.25"
        />
        <text
          x="8"
          y="15"
          className="fill-neutral-400 dark:fill-neutral-500 font-mono text-[7.5px] font-bold"
        >
          STEP 01
        </text>
        <text
          x="8"
          y="28"
          className="fill-neutral-800 dark:fill-neutral-200 font-mono text-[8.5px] font-semibold"
        >
          repo.clone
        </text>
      </g>

      {/* Inter-node Connector 1 -> 2 */}
      <line
        x1="88"
        y1="51"
        x2="104"
        y2="51"
        className="stroke-neutral-300 dark:stroke-neutral-700"
        strokeWidth="1.25"
      />
      <polygon
        points="102,48 107,51 102,54"
        className="fill-neutral-400 dark:fill-neutral-600"
      />

      {/* Node 2: vfs.ast_parse */}
      <g transform="translate(108, 32)">
        <rect
          x="0"
          y="0"
          width="74"
          height="38"
          rx="5"
          className="fill-white dark:fill-neutral-900 stroke-neutral-300 dark:stroke-neutral-700"
          strokeWidth="1.25"
        />
        <text
          x="8"
          y="15"
          className="fill-neutral-400 dark:fill-neutral-500 font-mono text-[7.5px] font-bold"
        >
          STEP 02
        </text>
        <text
          x="8"
          y="28"
          className="fill-neutral-800 dark:fill-neutral-200 font-mono text-[8.5px] font-semibold"
        >
          vfs.ast_parse
        </text>
      </g>

      {/* Inter-node Connector 2 -> 3 */}
      <line
        x1="182"
        y1="51"
        x2="198"
        y2="51"
        className="stroke-[#E5484D]"
        strokeWidth="1.25"
      />
      <polygon
        points="196,48 201,51 196,54"
        fill="#E5484D"
      />

      {/* Node 3: groq.eval (Central Durable Execution Node) */}
      <g transform="translate(202, 26)">
        <rect
          x="0"
          y="0"
          width="84"
          height="50"
          rx="6"
          className="fill-red-50/30 dark:fill-red-950/20 stroke-[#E5484D]"
          strokeWidth="1.5"
        />
        <rect
          x="6"
          y="6"
          width="40"
          height="12"
          rx="2"
          className="fill-red-100 dark:fill-red-950/60"
        />
        <text
          x="10"
          y="15"
          className="fill-[#E5484D] font-mono text-[7px] font-black tracking-wider"
        >
          DURABLE
        </text>
        <text
          x="8"
          y="32"
          className="fill-neutral-900 dark:fill-neutral-100 font-mono text-[9px] font-bold"
        >
          groq.eval
        </text>
        <text
          x="8"
          y="43"
          className="fill-neutral-500 dark:fill-neutral-400 font-mono text-[7.5px]"
        >
          state: active
        </text>
      </g>

      {/* Circular Retry Arrow Around Execution Node */}
      <g transform="translate(272, 14)">
        {/* Curved Retry Loop Arc */}
        <path
          d="M 12 12 A 10 10 0 1 0 2 16"
          fill="none"
          stroke="#E5484D"
          strokeWidth="1.25"
          strokeDasharray="2 2"
        />
        {/* Arrowhead */}
        <polygon
          points="1,12 6,17 0,18"
          fill="#E5484D"
        />
        {/* Retry Label */}
        <rect
          x="16"
          y="4"
          width="36"
          height="13"
          rx="2.5"
          className="fill-neutral-100 dark:fill-neutral-900 stroke-neutral-200 dark:stroke-neutral-800"
          strokeWidth="1"
        />
        <text
          x="20"
          y="13"
          className="fill-[#E5484D] font-mono text-[7px] font-bold tracking-tight"
        >
          RETRY 1/3
        </text>
      </g>

      {/* Inter-node Connector 3 -> 4 */}
      <line
        x1="286"
        y1="51"
        x2="304"
        y2="51"
        className="stroke-neutral-300 dark:stroke-neutral-700"
        strokeWidth="1.25"
      />
      <polygon
        points="302,48 307,51 302,54"
        className="fill-neutral-400 dark:fill-neutral-600"
      />

      {/* Node 4: webhook.post */}
      <g transform="translate(308, 32)">
        <rect
          x="0"
          y="0"
          width="72"
          height="38"
          rx="5"
          className="fill-white dark:fill-neutral-900 stroke-neutral-300 dark:stroke-neutral-700"
          strokeWidth="1.25"
        />
        <text
          x="8"
          y="15"
          className="fill-neutral-400 dark:fill-neutral-500 font-mono text-[7.5px] font-bold"
        >
          STEP 04
        </text>
        <text
          x="8"
          y="28"
          className="fill-neutral-800 dark:fill-neutral-200 font-mono text-[8.5px] font-semibold"
        >
          webhook.post
        </text>
      </g>

      {/* ==================================================================== */}
      {/* 3. Data Movement Traces Down to Webhook & Live Leaderboard           */}
      {/* ==================================================================== */}
      {/* Downward Bus from Step 04 */}
      <path
        d="M 344 70 L 344 94 C 344 102 338 106 330 106 L 274 106 C 266 106 260 110 260 118 L 260 134"
        className="stroke-neutral-300 dark:stroke-neutral-700"
        strokeWidth="1.25"
      />
      <path
        d="M 344 70 L 344 94 C 344 102 338 106 330 106 L 90 106 C 82 106 76 110 76 118 L 76 134"
        className="stroke-neutral-300 dark:stroke-neutral-700"
        strokeWidth="1.25"
      />
      <circle cx="344" cy="70" r="1.75" className="fill-neutral-400 dark:fill-neutral-500" />
      <circle cx="260" cy="106" r="2" fill="#E5484D" />

      {/* ==================================================================== */}
      {/* 4. Webhook Signal Dispatch Box (Bottom Left)                         */}
      {/* ==================================================================== */}
      <g transform="translate(20, 134)">
        <rect
          x="0"
          y="0"
          width="140"
          height="88"
          rx="6"
          className="fill-white dark:fill-neutral-900 stroke-neutral-300 dark:stroke-neutral-700"
          strokeWidth="1.25"
        />

        {/* Webhook Header */}
        <g transform="translate(10, 12)">
          {/* Signal Radio Waves Icon */}
          <circle cx="6" cy="6" r="2" fill="#E5484D" />
          <path
            d="M 1 6 A 5 5 0 0 1 11 6"
            stroke="#E5484D"
            strokeWidth="1"
            fill="none"
          />
          <path
            d="M -2 6 A 8 8 0 0 1 14 6"
            stroke="#E5484D"
            strokeWidth="1"
            fill="none"
            opacity="0.6"
          />
          <text
            x="20"
            y="9"
            className="fill-neutral-800 dark:fill-neutral-200 font-mono text-[8.5px] font-bold"
          >
            WEBHOOK EVENT
          </text>
        </g>

        {/* Endpoint Pill */}
        <rect
          x="10"
          y="28"
          width="120"
          height="18"
          rx="3"
          className="fill-neutral-50 dark:fill-neutral-950 stroke-neutral-200 dark:stroke-neutral-800"
          strokeWidth="1"
        />
        <text
          x="16"
          y="40"
          className="fill-neutral-600 dark:fill-neutral-400 font-mono text-[8px]"
        >
          POST /api/eval/sync
        </text>

        {/* Payload Snapshot */}
        <rect
          x="10"
          y="50"
          width="120"
          height="28"
          rx="3"
          className="fill-neutral-50 dark:fill-neutral-950 stroke-neutral-200 dark:stroke-neutral-800"
          strokeWidth="1"
        />
        <text
          x="16"
          y="62"
          className="fill-neutral-500 dark:fill-neutral-500 font-mono text-[7.5px]"
        >
          &#123; status: &quot;graded&quot;,
        </text>
        <text
          x="16"
          y="72"
          className="fill-[#E5484D] font-mono text-[7.5px] font-semibold"
        >
          {"  "}score: 94, rank: 1 &#125;
        </text>
      </g>

      {/* ==================================================================== */}
      {/* 5. Live Leaderboard Panel (Bottom Right)                            */}
      {/* ==================================================================== */}
      <g transform="translate(172, 134)">
        <rect
          x="0"
          y="0"
          width="208"
          height="88"
          rx="6"
          className="fill-white dark:fill-neutral-900 stroke-neutral-300 dark:stroke-neutral-700"
          strokeWidth="1.25"
        />

        {/* Leaderboard Header */}
        <text
          x="10"
          y="16"
          className="fill-neutral-800 dark:fill-neutral-200 font-mono text-[8.5px] font-bold"
        >
          LIVE LEADERBOARD SYNC
        </text>

        {/* Live Indicator Pulse */}
        <g transform="translate(162, 10)">
          <circle cx="4" cy="4" r="3" fill="#E5484D" />
          <circle cx="4" cy="4" r="6" stroke="#E5484D" strokeWidth="0.75" opacity="0.4" />
          <text
            x="14"
            y="6.5"
            className="fill-[#E5484D] font-mono text-[7px] font-black tracking-wider"
          >
            LIVE
          </text>
        </g>

        {/* Rank Row 1 (Leader / Active with Red Accent) */}
        <g transform="translate(8, 24)">
          <rect
            x="0"
            y="0"
            width="192"
            height="18"
            rx="3"
            className="fill-red-50/40 dark:fill-red-950/20 stroke-[#E5484D]"
            strokeWidth="1"
          />
          {/* Rank Badge */}
          <rect
            x="3"
            y="3"
            width="18"
            height="12"
            rx="2"
            fill="#E5484D"
          />
          <text
            x="12"
            y="11.5"
            textAnchor="middle"
            className="fill-white font-mono text-[7.5px] font-black"
          >
            #1
          </text>
          <text
            x="26"
            y="12"
            className="fill-neutral-900 dark:fill-neutral-100 font-mono text-[8px] font-bold"
          >
            team-vortex
          </text>
          {/* Score Bar */}
          <line
            x1="100"
            y1="9"
            x2="155"
            y2="9"
            stroke="#E5484D"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <text
            x="162"
            y="12"
            className="fill-[#E5484D] font-mono text-[8px] font-black"
          >
            98 pts
          </text>
        </g>

        {/* Rank Row 2 */}
        <g transform="translate(8, 44)">
          <rect
            x="0"
            y="0"
            width="192"
            height="18"
            rx="3"
            className="fill-neutral-50 dark:fill-neutral-950 stroke-neutral-200 dark:stroke-neutral-800"
            strokeWidth="1"
          />
          <rect
            x="3"
            y="3"
            width="18"
            height="12"
            rx="2"
            className="fill-neutral-200 dark:fill-neutral-800"
          />
          <text
            x="12"
            y="11.5"
            textAnchor="middle"
            className="fill-neutral-600 dark:fill-neutral-400 font-mono text-[7.5px] font-bold"
          >
            #2
          </text>
          <text
            x="26"
            y="12"
            className="fill-neutral-700 dark:fill-neutral-300 font-mono text-[8px]"
          >
            hyper-agent
          </text>
          <line
            x1="100"
            y1="9"
            x2="148"
            y2="9"
            className="stroke-neutral-300 dark:stroke-neutral-700"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <text
            x="162"
            y="12"
            className="fill-neutral-600 dark:fill-neutral-400 font-mono text-[8px]"
          >
            92 pts
          </text>
        </g>

        {/* Rank Row 3 */}
        <g transform="translate(8, 64)">
          <rect
            x="0"
            y="0"
            width="192"
            height="18"
            rx="3"
            className="fill-neutral-50 dark:fill-neutral-950 stroke-neutral-200 dark:stroke-neutral-800"
            strokeWidth="1"
          />
          <rect
            x="3"
            y="3"
            width="18"
            height="12"
            rx="2"
            className="fill-neutral-200 dark:fill-neutral-800"
          />
          <text
            x="12"
            y="11.5"
            textAnchor="middle"
            className="fill-neutral-600 dark:fill-neutral-400 font-mono text-[7.5px] font-bold"
          >
            #3
          </text>
          <text
            x="26"
            y="12"
            className="fill-neutral-700 dark:fill-neutral-300 font-mono text-[8px]"
          >
            neural-diff
          </text>
          <line
            x1="100"
            y1="9"
            x2="142"
            y2="9"
            className="stroke-neutral-300 dark:stroke-neutral-700"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <text
            x="162"
            y="12"
            className="fill-neutral-600 dark:fill-neutral-400 font-mono text-[8px]"
          >
            87 pts
          </text>
        </g>
      </g>
    </svg>
  );
}


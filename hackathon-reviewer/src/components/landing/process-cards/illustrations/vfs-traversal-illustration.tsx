import React from "react";

export function VfsTraversalIllustration({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 400 240"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`w-full h-full select-none ${className}`}
      aria-label="In-Memory VFS Traversal Illustration"
    >
      {/* ==================================================================== */}
      {/* 1. Ephemeral Memory Boundary (RAM Container)                        */}
      {/* ==================================================================== */}
      <rect
        x="130"
        y="24"
        width="246"
        height="192"
        rx="10"
        className="stroke-neutral-300 dark:stroke-neutral-800"
        strokeWidth="1.25"
        strokeDasharray="4 4"
      />

      {/* RAM Container Header Tag */}
      <rect
        x="130"
        y="24"
        width="104"
        height="18"
        rx="4"
        className="fill-neutral-100 dark:fill-neutral-900 stroke-neutral-200 dark:stroke-neutral-800"
        strokeWidth="1"
      />
      <text
        x="138"
        y="36"
        className="fill-neutral-500 dark:fill-neutral-400 font-mono text-[9px] font-bold tracking-wider"
      >
        RAM / VFS SPACE
      </text>

      {/* Ephemeral Memory Pins (Right Bus Edge) */}
      {[50, 72, 94, 116, 138, 160, 182].map((py, idx) => (
        <line
          key={idx}
          x1="376"
          y1={py}
          x2="384"
          y2={py}
          className="stroke-neutral-300 dark:stroke-neutral-700"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      ))}

      {/* ==================================================================== */}
      {/* 2. Repository Ingestion (Left Side Trunk)                            */}
      {/* ==================================================================== */}
      {/* Root Repo Folder */}
      <path
        d="M 28 84 L 50 84 L 56 90 L 84 90 C 86.2 90 88 91.8 88 94 L 88 122 C 88 124.2 86.2 126 84 126 L 28 126 C 25.8 126 24 124.2 24 122 L 24 88 C 24 85.8 25.8 84 28 84 Z"
        className="fill-neutral-50 dark:fill-neutral-900 stroke-neutral-700 dark:stroke-neutral-300"
        strokeWidth="1.25"
      />
      <text
        x="34"
        y="111"
        className="fill-neutral-800 dark:fill-neutral-200 font-mono text-[10px] font-semibold"
      >
        repo/
      </text>

      {/* Ingestion Stream Connector Lines into RAM */}
      <path
        d="M 88 105 L 112 105 C 118 105 124 102 124 96 L 124 64 C 124 58 130 54 136 54 L 152 54"
        className="stroke-neutral-400 dark:stroke-neutral-600"
        strokeWidth="1.25"
      />
      <path
        d="M 88 105 L 152 105"
        className="stroke-neutral-400 dark:stroke-neutral-600"
        strokeWidth="1.25"
      />
      <path
        d="M 88 105 L 112 105 C 118 105 124 108 124 114 L 124 156 C 124 162 130 166 136 166 L 152 166"
        className="stroke-neutral-400 dark:stroke-neutral-600"
        strokeWidth="1.25"
      />

      {/* Junction Dots at Branch Points */}
      <circle cx="112" cy="105" r="2" className="fill-neutral-600 dark:fill-neutral-400" />
      <circle cx="124" cy="64" r="1.75" className="fill-neutral-500 dark:fill-neutral-500" />
      <circle cx="124" cy="156" r="1.75" className="fill-neutral-500 dark:fill-neutral-500" />

      {/* ==================================================================== */}
      {/* 3. VFS Directory Nodes inside RAM                                    */}
      {/* ==================================================================== */}
      {/* Folder 1: auth/ */}
      <rect
        x="152"
        y="42"
        width="60"
        height="24"
        rx="4"
        className="fill-white dark:fill-neutral-900 stroke-neutral-700 dark:stroke-neutral-300"
        strokeWidth="1.25"
      />
      <path
        d="M 152 46 L 164 46 L 168 50 L 152 50 Z"
        className="fill-neutral-200 dark:fill-neutral-800"
      />
      <text
        x="162"
        y="58"
        className="fill-neutral-800 dark:fill-neutral-200 font-mono text-[9px] font-semibold"
      >
        src/auth/
      </text>

      {/* Folder 2: routes/ */}
      <rect
        x="152"
        y="93"
        width="60"
        height="24"
        rx="4"
        className="fill-white dark:fill-neutral-900 stroke-neutral-700 dark:stroke-neutral-300"
        strokeWidth="1.25"
      />
      <path
        d="M 152 97 L 164 97 L 168 101 L 152 101 Z"
        className="fill-neutral-200 dark:fill-neutral-800"
      />
      <text
        x="160"
        y="109"
        className="fill-neutral-800 dark:fill-neutral-200 font-mono text-[9px] font-semibold"
      >
        src/routes/
      </text>

      {/* Folder 3: db/ */}
      <rect
        x="152"
        y="154"
        width="60"
        height="24"
        rx="4"
        className="fill-white dark:fill-neutral-900 stroke-neutral-700 dark:stroke-neutral-300"
        strokeWidth="1.25"
      />
      <path
        d="M 152 158 L 164 158 L 168 162 L 152 162 Z"
        className="fill-neutral-200 dark:fill-neutral-800"
      />
      <text
        x="164"
        y="170"
        className="fill-neutral-800 dark:fill-neutral-200 font-mono text-[9px] font-semibold"
      >
        src/db/
      </text>

      {/* Tree Connectors to File Nodes */}
      <line
        x1="212"
        y1="54"
        x2="238"
        y2="54"
        className="stroke-[#E5484D]"
        strokeWidth="1.5"
      />
      <line
        x1="212"
        y1="105"
        x2="238"
        y2="105"
        className="stroke-neutral-400 dark:stroke-neutral-600"
        strokeWidth="1.25"
      />
      <line
        x1="212"
        y1="166"
        x2="238"
        y2="166"
        className="stroke-neutral-400 dark:stroke-neutral-600"
        strokeWidth="1.25"
      />

      {/* ==================================================================== */}
      {/* 4. Small File Nodes Branching out                                   */}
      {/* ==================================================================== */}
      {/* Active File Node: auth.service.ts (Highlighted with Restrained Red Accent) */}
      <rect
        x="238"
        y="38"
        width="76"
        height="32"
        rx="4"
        className="fill-white dark:fill-neutral-900 stroke-[#E5484D]"
        strokeWidth="1.5"
      />
      {/* Dog-ear corner */}
      <path
        d="M 306 38 L 314 46 L 306 46 Z"
        fill="#E5484D"
        opacity="0.15"
      />
      <path
        d="M 306 38 L 306 46 L 314 46"
        stroke="#E5484D"
        strokeWidth="1"
        fill="none"
      />
      <text
        x="245"
        y="58"
        className="fill-neutral-900 dark:fill-neutral-100 font-mono text-[9px] font-bold"
      >
        auth.service.ts
      </text>

      {/* Inactive File Node 2: route.guard.ts */}
      <rect
        x="238"
        y="91"
        width="76"
        height="28"
        rx="4"
        className="fill-white dark:fill-neutral-900 stroke-neutral-400 dark:stroke-neutral-600"
        strokeWidth="1.25"
      />
      <text
        x="245"
        y="108"
        className="fill-neutral-600 dark:fill-neutral-400 font-mono text-[9px]"
      >
        route.guard.ts
      </text>

      {/* Inactive File Node 3: booking.tx.ts */}
      <rect
        x="238"
        y="152"
        width="76"
        height="28"
        rx="4"
        className="fill-white dark:fill-neutral-900 stroke-neutral-400 dark:stroke-neutral-600"
        strokeWidth="1.25"
      />
      <text
        x="246"
        y="169"
        className="fill-neutral-600 dark:fill-neutral-400 font-mono text-[9px]"
      >
        booking.tx.ts
      </text>

      {/* ==================================================================== */}
      {/* 5. AST Syntax Symbols Emerging from Active File                      */}
      {/* ==================================================================== */}
      {/* Branch line from auth.service.ts to AST cloud */}
      <path
        d="M 314 54 L 328 54"
        className="stroke-[#E5484D]"
        strokeWidth="1.25"
        strokeDasharray="2 2"
      />

      {/* AST Symbol 1: {} */}
      <g transform="translate(332, 42)">
        <rect
          x="0"
          y="0"
          width="20"
          height="16"
          rx="3"
          className="fill-white dark:fill-neutral-900 stroke-[#E5484D]"
          strokeWidth="1.25"
        />
        <text
          x="4.5"
          y="11.5"
          className="fill-[#E5484D] font-mono text-[10px] font-bold"
        >
          {"{}"}
        </text>
      </g>

      {/* AST Symbol 2: ƒ (Function node) */}
      <g transform="translate(332, 64)">
        <rect
          x="0"
          y="0"
          width="20"
          height="16"
          rx="3"
          className="fill-white dark:fill-neutral-900 stroke-[#E5484D]"
          strokeWidth="1.25"
        />
        <text
          x="6.5"
          y="12"
          className="fill-[#E5484D] font-mono text-[10px] font-bold"
        >
          ƒ
        </text>
      </g>

      {/* AST Symbol 3: <> */}
      <g transform="translate(332, 86)">
        <rect
          x="0"
          y="0"
          width="20"
          height="16"
          rx="3"
          className="fill-white dark:fill-neutral-900 stroke-neutral-400 dark:stroke-neutral-600"
          strokeWidth="1"
        />
        <text
          x="3.5"
          y="11.5"
          className="fill-neutral-600 dark:fill-neutral-400 font-mono text-[9px]"
        >
          {"<>"}
        </text>
      </g>

      {/* ==================================================================== */}
      {/* 6. Disk Bypass Indicator (No Physical Disk Touched)                 */}
      {/* ==================================================================== */}
      <g transform="translate(24, 168)">
        {/* Disc Platter Icon */}
        <circle
          cx="14"
          cy="14"
          r="12"
          className="stroke-neutral-300 dark:stroke-neutral-700 fill-white dark:fill-neutral-900"
          strokeWidth="1.25"
        />
        <circle
          cx="14"
          cy="14"
          r="4"
          className="stroke-neutral-300 dark:stroke-neutral-700"
          strokeWidth="1"
        />
        {/* Subtle Prohibition / Bypass Slash */}
        <line
          x1="5"
          y1="5"
          x2="23"
          y2="23"
          stroke="#E5484D"
          strokeWidth="1.25"
          opacity="0.85"
        />
        <text
          x="32"
          y="12"
          className="fill-neutral-500 dark:fill-neutral-400 font-mono text-[8px] font-bold tracking-wider"
        >
          PHYSICAL DISK
        </text>
        <text
          x="32"
          y="22"
          className="fill-[#E5484D] font-mono text-[8px] font-semibold"
        >
          0ms I/O (BYPASSED)
        </text>
      </g>
    </svg>
  );
}


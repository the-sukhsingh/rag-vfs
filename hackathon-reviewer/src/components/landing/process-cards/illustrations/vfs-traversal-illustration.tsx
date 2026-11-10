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
      {/* 1. Ephemeral VFS Memory Boundary (Minimal Dashed Perimeter)         */}
      {/* ==================================================================== */}
      <rect
        x="124"
        y="26"
        width="252"
        height="188"
        rx="8"
        className="stroke-neutral-300/80 dark:stroke-neutral-800/90"
        strokeWidth="1"
        strokeDasharray="3 3"
      />

      {/* RAM Boundary Label */}
      <text
        x="136"
        y="42"
        className="fill-neutral-400 dark:fill-neutral-600 font-mono text-[8px] font-semibold tracking-widest"
      >
        EPHEMERAL RAM · VFS
      </text>

      {/* Memory Bus Edge Markers */}
      {[60, 95, 130, 165].map((py, idx) => (
        <line
          key={idx}
          x1="376"
          y1={py}
          x2="382"
          y2={py}
          className="stroke-neutral-300 dark:stroke-neutral-700"
          strokeWidth="1"
        />
      ))}

      {/* ==================================================================== */}
      {/* 2. Repository Ingest Source (Left Side)                             */}
      {/* ==================================================================== */}
      {/* Minimal Repo Source Pill */}
      <g transform="translate(24, 106)">
        <rect
          x="0"
          y="0"
          width="62"
          height="28"
          rx="5"
          className="fill-white dark:fill-neutral-900 stroke-neutral-300 dark:stroke-neutral-700"
          strokeWidth="1"
        />
        <text
          x="10"
          y="18"
          className="fill-neutral-800 dark:fill-neutral-200 font-mono text-[10px] font-semibold"
        >
          repo/
        </text>
      </g>

      {/* Ingestion Stream Hairlines into RAM */}
      <path
        d="M 86 120 L 110 120 C 118 120 124 116 124 108 L 124 76 C 124 68 130 64 138 64 L 160 64"
        className="stroke-neutral-300 dark:stroke-neutral-700"
        strokeWidth="1"
      />
      <path
        d="M 86 120 L 160 120"
        className="stroke-neutral-300 dark:stroke-neutral-700"
        strokeWidth="1"
      />
      <path
        d="M 86 120 L 110 120 C 118 120 124 124 124 132 L 124 164 C 124 172 130 176 138 176 L 160 176"
        className="stroke-neutral-300 dark:stroke-neutral-700"
        strokeWidth="1"
      />

      {/* Stream Junction Dots */}
      <circle cx="110" cy="120" r="1.5" className="fill-neutral-400 dark:fill-neutral-500" />
      <circle cx="124" cy="76" r="1.5" className="fill-neutral-400 dark:fill-neutral-500" />
      <circle cx="124" cy="164" r="1.5" className="fill-neutral-400 dark:fill-neutral-500" />

      {/* ==================================================================== */}
      {/* 3. In-Memory Directory Nodes                                        */}
      {/* ==================================================================== */}
      {/* Folder 1: src/auth/ */}
      <g transform="translate(160, 52)">
        <rect
          x="0"
          y="0"
          width="64"
          height="24"
          rx="4"
          className="fill-white dark:fill-neutral-900 stroke-neutral-300 dark:stroke-neutral-700"
          strokeWidth="1"
        />
        <text
          x="8"
          y="16"
          className="fill-neutral-700 dark:fill-neutral-300 font-mono text-[9px] font-medium"
        >
          src/auth/
        </text>
      </g>

      {/* Folder 2: src/routes/ */}
      <g transform="translate(160, 108)">
        <rect
          x="0"
          y="0"
          width="64"
          height="24"
          rx="4"
          className="fill-white dark:fill-neutral-900 stroke-neutral-300 dark:stroke-neutral-700"
          strokeWidth="1"
        />
        <text
          x="8"
          y="16"
          className="fill-neutral-700 dark:fill-neutral-300 font-mono text-[9px] font-medium"
        >
          src/routes/
        </text>
      </g>

      {/* Folder 3: src/db/ */}
      <g transform="translate(160, 164)">
        <rect
          x="0"
          y="0"
          width="64"
          height="24"
          rx="4"
          className="fill-white dark:fill-neutral-900 stroke-neutral-300 dark:stroke-neutral-700"
          strokeWidth="1"
        />
        <text
          x="8"
          y="16"
          className="fill-neutral-700 dark:fill-neutral-300 font-mono text-[9px] font-medium"
        >
          src/db/
        </text>
      </g>

      {/* Connecting Hairlines to File Leaves */}
      <line x1="224" y1="64" x2="252" y2="64" stroke="#E5484D" strokeWidth="1" />
      <line x1="224" y1="120" x2="252" y2="120" className="stroke-neutral-300 dark:stroke-neutral-700" strokeWidth="1" />
      <line x1="224" y1="176" x2="252" y2="176" className="stroke-neutral-300 dark:stroke-neutral-700" strokeWidth="1" />

      {/* ==================================================================== */}
      {/* 4. Minimal File Nodes                                               */}
      {/* ==================================================================== */}
      {/* Active File Node: auth.service.ts with Restrained Red Accent */}
      <g transform="translate(252, 50)">
        <rect
          x="0"
          y="0"
          width="74"
          height="28"
          rx="4"
          className="fill-white dark:fill-neutral-900 stroke-[#E5484D]"
          strokeWidth="1.25"
        />
        <text
          x="8"
          y="18"
          className="fill-neutral-900 dark:fill-neutral-100 font-mono text-[8.5px] font-semibold"
        >
          auth.service
        </text>
      </g>

      {/* Inactive File Node 2: route.guard */}
      <g transform="translate(252, 108)">
        <rect
          x="0"
          y="0"
          width="74"
          height="24"
          rx="4"
          className="fill-white dark:fill-neutral-900 stroke-neutral-300 dark:stroke-neutral-700"
          strokeWidth="1"
        />
        <text
          x="8"
          y="16"
          className="fill-neutral-500 dark:fill-neutral-400 font-mono text-[8.5px]"
        >
          route.guard
        </text>
      </g>

      {/* Inactive File Node 3: booking.tx */}
      <g transform="translate(252, 164)">
        <rect
          x="0"
          y="0"
          width="74"
          height="24"
          rx="4"
          className="fill-white dark:fill-neutral-900 stroke-neutral-300 dark:stroke-neutral-700"
          strokeWidth="1"
        />
        <text
          x="8"
          y="16"
          className="fill-neutral-500 dark:fill-neutral-400 font-mono text-[8.5px]"
        >
          booking.tx
        </text>
      </g>

      {/* ==================================================================== */}
      {/* 5. Minimal Emerging AST Glyphs                                      */}
      {/* ==================================================================== */}
      <line
        x1="326"
        y1="64"
        x2="344"
        y2="64"
        stroke="#E5484D"
        strokeWidth="1"
        strokeDasharray="2 2"
      />

      {/* AST Symbol 1: {} */}
      <g transform="translate(346, 55)">
        <rect
          x="0"
          y="0"
          width="18"
          height="18"
          rx="3"
          className="fill-white dark:fill-neutral-900 stroke-[#E5484D]"
          strokeWidth="1"
        />
        <text
          x="4"
          y="13"
          className="fill-[#E5484D] font-mono text-[9px] font-bold"
        >
          {"{}"}
        </text>
      </g>

      {/* AST Symbol 2: ƒ */}
      <g transform="translate(346, 80)">
        <rect
          x="0"
          y="0"
          width="18"
          height="18"
          rx="3"
          className="fill-white dark:fill-neutral-900 stroke-neutral-300 dark:stroke-neutral-700"
          strokeWidth="1"
        />
        <text
          x="6"
          y="13"
          className="fill-neutral-600 dark:fill-neutral-400 font-mono text-[9px] font-bold"
        >
          ƒ
        </text>
      </g>

      {/* ==================================================================== */}
      {/* 6. Minimal Physical Disk Bypass Glyph (Bottom Left)                 */}
      {/* ==================================================================== */}
      <g transform="translate(24, 180)">
        <circle
          cx="10"
          cy="10"
          r="8"
          className="stroke-neutral-300 dark:stroke-neutral-700 fill-none"
          strokeWidth="1"
        />
        <circle
          cx="10"
          cy="10"
          r="2.5"
          className="stroke-neutral-300 dark:stroke-neutral-700 fill-none"
          strokeWidth="1"
        />
        <line
          x1="3"
          y1="3"
          x2="17"
          y2="17"
          stroke="#E5484D"
          strokeWidth="1"
        />
        <text
          x="24"
          y="13"
          className="fill-neutral-400 dark:fill-neutral-500 font-mono text-[8px] font-medium"
        >
          0ms I/O BYPASS
        </text>
      </g>
    </svg>
  );
}

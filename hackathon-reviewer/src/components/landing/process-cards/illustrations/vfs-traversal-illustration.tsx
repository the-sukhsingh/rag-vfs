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
        x="36"
        y="16"
        width="328"
        height="208"
        rx="8"
        className="stroke-neutral-300/80 dark:stroke-neutral-800/90"
        strokeWidth="1"
        strokeDasharray="3 3"
      />

      {/* Ephemeral VFS Memory Label */}
      <text
        x="350"
        y="30"
        textAnchor="end"
        className="fill-neutral-400 dark:fill-neutral-600 font-mono text-[8px] font-semibold tracking-widest"
      >
        EPHEMERAL RAM · VFS
      </text>

      {/* Memory Bus Edge Markers (Right edge) */}
      {[70, 110, 150, 190].map((py, idx) => (
        <line
          key={idx}
          x1="364"
          y1={py}
          x2="370"
          y2={py}
          className="stroke-neutral-300 dark:stroke-neutral-700"
          strokeWidth="1"
        />
      ))}

      {/* ==================================================================== */}
      {/* 2. Level 0: Root Repository Node (Top Center)                       */}
      {/* ==================================================================== */}
      <g transform="translate(180, 26)">
        {/* Root Node Capsule */}
        <rect
          x="0"
          y="0"
          width="40"
          height="24"
          rx="5"
          className="fill-white dark:fill-neutral-900 stroke-neutral-400 dark:stroke-neutral-600"
          strokeWidth="1"
        />
        {/* Git Branch Icon */}
        <line
          x1="15"
          y1="6"
          x2="15"
          y2="18"
          className="stroke-neutral-700 dark:stroke-neutral-300"
          strokeWidth="1"
        />
        <circle cx="15" cy="7" r="1.75" className="fill-neutral-700 dark:fill-neutral-300" />
        <circle cx="15" cy="17" r="1.75" className="fill-neutral-700 dark:fill-neutral-300" />
        <path
          d="M 15 13 C 18 13 24 10 24 8"
          className="stroke-neutral-700 dark:stroke-neutral-300"
          strokeWidth="1"
          fill="none"
        />
        <circle cx="24" cy="8" r="1.75" className="fill-neutral-700 dark:fill-neutral-300" />
      </g>

      {/* ==================================================================== */}
      {/* 3. Hairline Trunk from Root to Directory Folders                    */}
      {/* ==================================================================== */}
      <line
        x1="200"
        y1="50"
        x2="200"
        y2="64"
        className="stroke-neutral-300 dark:stroke-neutral-700"
        strokeWidth="1"
      />
      {/* Horizontal Distribution Bus */}
      <line
        x1="100"
        y1="64"
        x2="300"
        y2="64"
        className="stroke-neutral-300 dark:stroke-neutral-700"
        strokeWidth="1"
      />
      {/* Drops to 3 Directories */}
      <line
        x1="100"
        y1="64"
        x2="100"
        y2="78"
        className="stroke-neutral-300 dark:stroke-neutral-700"
        strokeWidth="1"
      />
      <line
        x1="200"
        y1="64"
        x2="200"
        y2="78"
        stroke="#1E66F5"
        strokeWidth="1"
      />
      <line
        x1="300"
        y1="64"
        x2="300"
        y2="78"
        className="stroke-neutral-300 dark:stroke-neutral-700"
        strokeWidth="1"
      />

      {/* Junction Dots */}
      <circle cx="100" cy="64" r="1.5" className="fill-neutral-400 dark:fill-neutral-500" />
      <circle cx="200" cy="64" r="1.75" fill="#1E66F5" />
      <circle cx="300" cy="64" r="1.5" className="fill-neutral-400 dark:fill-neutral-500" />

      {/* ==================================================================== */}
      {/* 4. Level 1: Three Directory Folders (Middle Tier)                   */}
      {/* ==================================================================== */}

      {/* Folder 1 (Left) */}
      <g transform="translate(84, 78)">
        <rect
          x="0"
          y="0"
          width="32"
          height="22"
          rx="4"
          className="fill-white dark:fill-neutral-900 stroke-neutral-300 dark:stroke-neutral-700"
          strokeWidth="1"
        />
        {/* Minimal Folder Shape Icon */}
        <path
          d="M 8 7 L 13 7 L 15 9 L 24 9 C 24.6 9 25 9.4 25 10 L 25 15 C 25 15.6 24.6 16 24 16 L 8 16 C 7.4 16 7 15.6 7 15 L 7 8 C 7 7.4 7.4 7 8 7 Z"
          className="stroke-neutral-600 dark:stroke-neutral-400 fill-none"
          strokeWidth="1"
        />
      </g>

      {/* Folder 2 (Center - Active Service Module) */}
      <g transform="translate(184, 78)">
        <rect
          x="0"
          y="0"
          width="32"
          height="22"
          rx="4"
          className="fill-white dark:fill-neutral-900 stroke-[#1E66F5]"
          strokeWidth="1.25"
        />
        {/* Minimal Folder Shape Icon */}
        <path
          d="M 8 7 L 13 7 L 15 9 L 24 9 C 24.6 9 25 9.4 25 10 L 25 15 C 25 15.6 24.6 16 24 16 L 8 16 C 7.4 16 7 15.6 7 15 L 7 8 C 7 7.4 7.4 7 8 7 Z"
          stroke="#1E66F5"
          strokeWidth="1"
          fill="none"
        />
      </g>

      {/* Folder 3 (Right) */}
      <g transform="translate(284, 78)">
        <rect
          x="0"
          y="0"
          width="32"
          height="22"
          rx="4"
          className="fill-white dark:fill-neutral-900 stroke-neutral-300 dark:stroke-neutral-700"
          strokeWidth="1"
        />
        {/* Minimal Folder Shape Icon */}
        <path
          d="M 8 7 L 13 7 L 15 9 L 24 9 C 24.6 9 25 9.4 25 10 L 25 15 C 25 15.6 24.6 16 24 16 L 8 16 C 7.4 16 7 15.6 7 15 L 7 8 C 7 7.4 7.4 7 8 7 Z"
          className="stroke-neutral-600 dark:stroke-neutral-400 fill-none"
          strokeWidth="1"
        />
      </g>

      {/* ==================================================================== */}
      {/* 5. Hairline Traces from Folders Down to Files                       */}
      {/* ==================================================================== */}
      {/* From Left Folder to File 1 & 2 */}
      <path
        d="M 100 100 L 100 114 M 76 114 L 124 114 M 76 114 L 76 128 M 124 114 L 124 128"
        className="stroke-neutral-300 dark:stroke-neutral-700"
        strokeWidth="1"
        fill="none"
      />
      <circle cx="100" cy="114" r="1.5" className="fill-neutral-400 dark:fill-neutral-500" />

      {/* From Center Folder to Active File 3 */}
      <line
        x1="200"
        y1="100"
        x2="200"
        y2="126"
        stroke="#1E66F5"
        strokeWidth="1.25"
      />
      <circle cx="200" cy="114" r="1.75" fill="#1E66F5" />

      {/* From Right Folder to File 4 & 5 */}
      <path
        d="M 300 100 L 300 114 M 276 114 L 324 114 M 276 114 L 276 128 M 324 114 L 324 128"
        className="stroke-neutral-300 dark:stroke-neutral-700"
        strokeWidth="1"
        fill="none"
      />
      <circle cx="300" cy="114" r="1.5" className="fill-neutral-400 dark:fill-neutral-500" />

      {/* ==================================================================== */}
      {/* 6. Level 2: File Leaf Nodes (Pure Technical Icons, No Text Names)   */}
      {/* ==================================================================== */}

      {/* File 1: Route / Endpoint Icon (< / >) */}
      <g transform="translate(63, 128)">
        <rect
          x="0"
          y="0"
          width="26"
          height="32"
          rx="3.5"
          className="fill-white dark:fill-neutral-900 stroke-neutral-300 dark:stroke-neutral-700"
          strokeWidth="1"
        />
        {/* Dog-ear corner fold */}
        <path d="M 19 0 L 26 7 L 19 7 Z" className="fill-neutral-100 dark:fill-neutral-800" />
        <path d="M 19 0 L 19 7 L 26 7" className="stroke-neutral-300 dark:stroke-neutral-700" strokeWidth="0.75" fill="none" />
        {/* Code Icon: < / > */}
        <path
          d="M 8 18 L 6 16 L 8 14"
          className="stroke-neutral-600 dark:stroke-neutral-400"
          strokeWidth="1"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <line
          x1="12"
          y1="13"
          x2="14"
          y2="19"
          className="stroke-neutral-400 dark:stroke-neutral-500"
          strokeWidth="1"
          strokeLinecap="round"
        />
        <path
          d="M 18 14 L 20 16 L 18 18"
          className="stroke-neutral-600 dark:stroke-neutral-400"
          strokeWidth="1"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </g>

      {/* File 2: Security Guard Shield Icon */}
      <g transform="translate(111, 128)">
        <rect
          x="0"
          y="0"
          width="26"
          height="32"
          rx="3.5"
          className="fill-white dark:fill-neutral-900 stroke-neutral-300 dark:stroke-neutral-700"
          strokeWidth="1"
        />
        {/* Dog-ear fold */}
        <path d="M 19 0 L 26 7 L 19 7 Z" className="fill-neutral-100 dark:fill-neutral-800" />
        <path d="M 19 0 L 19 7 L 26 7" className="stroke-neutral-300 dark:stroke-neutral-700" strokeWidth="0.75" fill="none" />
        {/* Shield Icon */}
        <path
          d="M 13 12 L 18 14 L 18 18 C 18 21 13 23 13 23 C 13 23 8 21 8 18 L 8 14 Z"
          className="stroke-neutral-600 dark:stroke-neutral-400 fill-none"
          strokeWidth="1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>

      {/* File 3: Active Target Service (ƒ Function / Business Logic in Blue) */}
      <g transform="translate(185, 126)">
        <rect
          x="0"
          y="0"
          width="30"
          height="36"
          rx="4"
          className="fill-blue-50/30 dark:fill-blue-950/20 stroke-[#1E66F5]"
          strokeWidth="1.25"
        />
        {/* Dog-ear fold in Blue */}
        <path d="M 22 0 L 30 8 L 22 8 Z" fill="#1E66F5" opacity="0.15" />
        <path d="M 22 0 L 22 8 L 30 8" stroke="#1E66F5" strokeWidth="0.75" fill="none" />
        {/* ƒ Function Symbol */}
        <text
          x="15"
          y="23"
          textAnchor="middle"
          className="fill-[#1E66F5] font-mono text-[13px] font-bold"
        >
          ƒ
        </text>
      </g>

      {/* File 4: AST Syntax Object Icon ({ }) */}
      <g transform="translate(263, 128)">
        <rect
          x="0"
          y="0"
          width="26"
          height="32"
          rx="3.5"
          className="fill-white dark:fill-neutral-900 stroke-neutral-300 dark:stroke-neutral-700"
          strokeWidth="1"
        />
        {/* Dog-ear fold */}
        <path d="M 19 0 L 26 7 L 19 7 Z" className="fill-neutral-100 dark:fill-neutral-800" />
        <path d="M 19 0 L 19 7 L 26 7" className="stroke-neutral-300 dark:stroke-neutral-700" strokeWidth="0.75" fill="none" />
        {/* { } Symbol */}
        <text
          x="13"
          y="20"
          textAnchor="middle"
          className="fill-neutral-600 dark:fill-neutral-400 font-mono text-[10px] font-semibold"
        >
          {"{}"}
        </text>
      </g>

      {/* File 5: Pure Logic / Lambda Spec Icon (λ) */}
      <g transform="translate(311, 128)">
        <rect
          x="0"
          y="0"
          width="26"
          height="32"
          rx="3.5"
          className="fill-white dark:fill-neutral-900 stroke-neutral-300 dark:stroke-neutral-700"
          strokeWidth="1"
        />
        {/* Dog-ear fold */}
        <path d="M 19 0 L 26 7 L 19 7 Z" className="fill-neutral-100 dark:fill-neutral-800" />
        <path d="M 19 0 L 19 7 L 26 7" className="stroke-neutral-300 dark:stroke-neutral-700" strokeWidth="0.75" fill="none" />
        {/* λ Symbol */}
        <text
          x="13"
          y="20"
          textAnchor="middle"
          className="fill-neutral-600 dark:fill-neutral-400 font-mono text-[10px] font-semibold"
        >
          λ
        </text>
      </g>

      {/* ==================================================================== */}
      {/* 7. Level 3: Emerging AST Syntax Extraction (Down from Active File)    */}
      {/* ==================================================================== */}
      <line
        x1="200"
        y1="162"
        x2="200"
        y2="178"
        stroke="#1E66F5"
        strokeWidth="1"
        strokeDasharray="2 2"
      />
      {/* Sub-branch for AST Tokens */}
      <path
        d="M 171 178 L 229 178 M 171 178 L 171 184 M 200 178 L 200 184 M 229 178 L 229 184"
        stroke="#1E66F5"
        strokeWidth="1"
        fill="none"
      />

      {/* AST Token 1: { } */}
      <g transform="translate(160, 184)">
        <rect
          x="0"
          y="0"
          width="22"
          height="18"
          rx="3"
          className="fill-white dark:fill-neutral-900 stroke-[#1E66F5]"
          strokeWidth="1"
        />
        <text
          x="11"
          y="12.5"
          textAnchor="middle"
          className="fill-[#1E66F5] font-mono text-[8.5px] font-bold"
        >
          {"{}"}
        </text>
      </g>

      {/* AST Token 2: ƒ */}
      <g transform="translate(189, 184)">
        <rect
          x="0"
          y="0"
          width="22"
          height="18"
          rx="3"
          className="fill-white dark:fill-neutral-900 stroke-[#1E66F5]"
          strokeWidth="1"
        />
        <text
          x="11"
          y="13"
          textAnchor="middle"
          className="fill-[#1E66F5] font-mono text-[9px] font-bold"
        >
          ƒ
        </text>
      </g>

      {/* AST Token 3: < > */}
      <g transform="translate(218, 184)">
        <rect
          x="0"
          y="0"
          width="22"
          height="18"
          rx="3"
          className="fill-white dark:fill-neutral-900 stroke-neutral-400 dark:stroke-neutral-600"
          strokeWidth="1"
        />
        <text
          x="11"
          y="12.5"
          textAnchor="middle"
          className="fill-neutral-600 dark:fill-neutral-400 font-mono text-[8.5px]"
        >
          {"<>"}
        </text>
      </g>

      {/* ==================================================================== */}
      {/* 8. Minimal Physical Disk Bypass Indicator (Bottom Left)              */}
      {/* ==================================================================== */}
      <g transform="translate(52, 190)">
        <circle
          cx="8"
          cy="8"
          r="7"
          className="stroke-neutral-300 dark:stroke-neutral-700 fill-none"
          strokeWidth="1"
        />
        <circle
          cx="8"
          cy="8"
          r="2"
          className="stroke-neutral-300 dark:stroke-neutral-700 fill-none"
          strokeWidth="1"
        />
        <line
          x1="2"
          y1="2"
          x2="14"
          y2="14"
          stroke="#1E66F5"
          strokeWidth="1"
        />
        <text
          x="20"
          y="11"
          className="fill-neutral-400 dark:fill-neutral-500 font-mono text-[8px] font-medium"
        >
          0ms I/O
        </text>
      </g>
    </svg>
  );
}

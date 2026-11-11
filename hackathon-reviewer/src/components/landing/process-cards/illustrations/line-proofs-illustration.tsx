import React from "react";

export function LineProofsIllustration({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 400 240"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`w-full h-full select-none ${className}`}
      aria-label="Deterministic Line Proofs Illustration"
    >
      {/* ==================================================================== */}
      {/* 1. Header Label                                                      */}
      {/* ==================================================================== */}
      <text
        x="24"
        y="30"
        className="fill-neutral-400 dark:fill-neutral-600 font-mono text-[8px] font-semibold tracking-widest"
      >
        SOURCE-CODE LINE CITATION
      </text>

      {/* ==================================================================== */}
      {/* 2. Minimal Code Document Slice (Left Side)                           */}
      {/* ==================================================================== */}
      <g transform="translate(24, 46)">
        {/* Document Background Frame */}
        <rect
          x="0"
          y="0"
          width="216"
          height="150"
          rx="6"
          className="fill-white dark:fill-neutral-900 stroke-neutral-300 dark:stroke-neutral-800"
          strokeWidth="1"
        />

        {/* Minimal Tab Header */}
        <line x1="0" y1="24" x2="216" y2="24" className="stroke-neutral-200 dark:stroke-neutral-800" strokeWidth="1" />
        <circle cx="12" cy="12" r="2" className="fill-neutral-300 dark:fill-neutral-700" />
        <circle cx="20" cy="12" r="2" className="fill-neutral-300 dark:fill-neutral-700" />
        <circle cx="28" cy="12" r="2" className="fill-neutral-300 dark:fill-neutral-700" />
        <text
          x="40"
          y="15"
          className="fill-neutral-500 dark:fill-neutral-400 font-mono text-[8.5px] font-medium"
        >
          jwt.service.ts
        </text>

        {/* Gutter Line */}
        <line x1="32" y1="24" x2="32" y2="150" className="stroke-neutral-200 dark:stroke-neutral-800" strokeWidth="1" />

        {/* Code Line 42 */}
        <text x="22" y="48" textAnchor="end" className="fill-neutral-400 dark:fill-neutral-600 font-mono text-[8.5px]">
          42
        </text>
        <text x="40" y="48" className="fill-neutral-600 dark:fill-neutral-400 font-mono text-[8.5px]">
          const session = await db.find();
        </text>

        {/* Cited Line 43 with Restrained Blue Bounding Box */}
        <rect
          x="34"
          y="62"
          width="174"
          height="32"
          rx="3"
          className="fill-blue-50/40 dark:fill-blue-950/20 stroke-[#1E66F5]"
          strokeWidth="1"
        />
        <line x1="34" y1="62" x2="34" y2="94" stroke="#1E66F5" strokeWidth="2.5" />

        <text x="22" y="82" textAnchor="end" className="fill-[#1E66F5] font-mono text-[8.5px] font-bold">
          43
        </text>
        <text x="40" y="82" className="fill-neutral-900 dark:fill-neutral-100 font-mono text-[8.5px] font-semibold">
          if (!session.valid) throw Error();
        </text>

        {/* Code Line 44 */}
        <text x="22" y="118" textAnchor="end" className="fill-neutral-400 dark:fill-neutral-600 font-mono text-[8.5px]">
          44
        </text>
        <text x="40" y="118" className="fill-neutral-600 dark:fill-neutral-400 font-mono text-[8.5px]">
          await db.session.revoke(id);
        </text>

        {/* Code Line 45 */}
        <text x="22" y="138" textAnchor="end" className="fill-neutral-400 dark:fill-neutral-600 font-mono text-[8.5px]">
          45
        </text>
        <text x="40" y="138" className="fill-neutral-600 dark:fill-neutral-400 font-mono text-[8.5px]">
          return issueTokenPair(user);
        </text>
      </g>

      {/* ==================================================================== */}
      {/* 3. Caliper Connector Trace to Verified Proof Badge                   */}
      {/* ==================================================================== */}
      <path
        d="M 232 124 L 254 124 C 260 124 264 120 264 114 L 264 86 C 264 80 268 76 274 76 L 282 76"
        stroke="#1E66F5"
        strokeWidth="1"
      />
      <circle cx="232" cy="124" r="2" fill="#1E66F5" />

      {/* Caliper connector branch down to Verification Badge */}
      <path
        d="M 264 114 L 264 148 C 264 154 268 158 274 158 L 282 158"
        stroke="#1E66F5"
        strokeWidth="1"
      />

      {/* ==================================================================== */}
      {/* 4. Mini AST Syntax Branch (Top Right)                                */}
      {/* ==================================================================== */}
      <g transform="translate(284, 58)">
        <rect
          x="0"
          y="0"
          width="92"
          height="36"
          rx="4"
          className="fill-white dark:fill-neutral-900 stroke-[#1E66F5]"
          strokeWidth="1"
        />
        <text
          x="8"
          y="15"
          className="fill-[#1E66F5] font-mono text-[8px] font-bold"
        >
          GuardExpr
        </text>
        <text
          x="8"
          y="27"
          className="fill-neutral-600 dark:fill-neutral-400 font-mono text-[7.5px]"
        >
          !session.valid
        </text>
      </g>

      {/* ==================================================================== */}
      {/* 5. Minimal Verified Proof Badge (Bottom Right)                       */}
      {/* ==================================================================== */}
      <g transform="translate(284, 134)">
        <rect
          x="0"
          y="0"
          width="92"
          height="62"
          rx="4"
          className="fill-white dark:fill-neutral-900 stroke-neutral-300 dark:stroke-neutral-700"
          strokeWidth="1"
        />

        {/* Verification Checkmark + Status */}
        <g transform="translate(8, 10)">
          <circle cx="6" cy="6" r="5" stroke="#1E66F5" strokeWidth="1" fill="none" />
          <path
            d="M 4 6 L 5.5 7.5 L 8.5 4.5"
            stroke="#1E66F5"
            strokeWidth="1"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <text
            x="16"
            y="9"
            className="fill-neutral-900 dark:fill-neutral-100 font-mono text-[8px] font-bold"
          >
            VERIFIED
          </text>
        </g>

        {/* Points Tag */}
        <text
          x="8"
          y="38"
          className="fill-[#1E66F5] font-mono text-[8.5px] font-bold tracking-wider"
        >
          +15 PTS
        </text>

        {/* Citation Coordinate */}
        <text
          x="8"
          y="50"
          className="fill-neutral-500 dark:fill-neutral-400 font-mono text-[7.5px]"
        >
          L43:C3–L43:C34
        </text>
      </g>
    </svg>
  );
}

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
      {/* 1. Code Editor / Source Document Frame                               */}
      {/* ==================================================================== */}
      <rect
        x="20"
        y="20"
        width="230"
        height="200"
        rx="8"
        className="fill-white dark:fill-neutral-950 stroke-neutral-300 dark:stroke-neutral-800"
        strokeWidth="1.25"
      />

      {/* Document Tab Bar Header */}
      <path
        d="M 20 28 C 20 23.6 23.6 20 28 20 L 242 20 C 246.4 20 250 23.6 250 28 L 250 44 L 20 44 Z"
        className="fill-neutral-50 dark:fill-neutral-900 stroke-neutral-200 dark:stroke-neutral-800"
        strokeWidth="1"
      />

      {/* Editor Window Controls */}
      <circle cx="32" cy="32" r="3" className="fill-neutral-300 dark:fill-neutral-700" />
      <circle cx="42" cy="32" r="3" className="fill-neutral-300 dark:fill-neutral-700" />
      <circle cx="52" cy="32" r="3" className="fill-neutral-300 dark:fill-neutral-700" />

      {/* File Path Pill */}
      <text
        x="70"
        y="35"
        className="fill-neutral-600 dark:fill-neutral-400 font-mono text-[9px] font-semibold"
      >
        src/auth/jwt.service.ts
      </text>

      {/* Gutter Divider Line */}
      <line
        x1="46"
        y1="44"
        x2="46"
        y2="220"
        className="stroke-neutral-200 dark:stroke-neutral-800"
        strokeWidth="1"
      />

      {/* ==================================================================== */}
      {/* 2. Code Editor Lines & Numbers                                       */}
      {/* ==================================================================== */}
      {/* Line 42 */}
      <text x="36" y="66" textAnchor="end" className="fill-neutral-400 dark:fill-neutral-600 font-mono text-[9px]">
        42
      </text>
      <text x="56" y="66" className="fill-neutral-700 dark:fill-neutral-300 font-mono text-[9px]">
        <tspan className="fill-purple-600 dark:fill-purple-400">export async function </tspan>
        rotate() &#123;
      </text>

      {/* Line 43 */}
      <text x="36" y="88" textAnchor="end" className="fill-neutral-400 dark:fill-neutral-600 font-mono text-[9px]">
        43
      </text>
      <text x="56" y="88" className="fill-neutral-600 dark:fill-neutral-400 font-mono text-[9px]">
        {"  "}const s = await db.find(token);
      </text>

      {/* Highlighted Region Box (Lines 44-45) */}
      <rect
        x="48"
        y="100"
        width="196"
        height="48"
        rx="4"
        className="fill-red-50/50 dark:fill-red-950/20 stroke-[#E5484D]"
        strokeWidth="1.25"
      />
      {/* Left Active Margin Bar */}
      <rect
        x="48"
        y="100"
        width="3"
        height="48"
        rx="1"
        fill="#E5484D"
      />

      {/* Line 44 (Highlighted) */}
      <text x="36" y="118" textAnchor="end" className="fill-[#E5484D] font-mono text-[9px] font-bold">
        44
      </text>
      <text x="56" y="118" className="fill-neutral-900 dark:fill-neutral-100 font-mono text-[9px] font-semibold">
        {"  "}<tspan className="fill-[#E5484D]">if</tspan> (!session || session.revoked)
      </text>

      {/* Line 45 (Highlighted) */}
      <text x="36" y="138" textAnchor="end" className="fill-[#E5484D] font-mono text-[9px] font-bold">
        45
      </text>
      <text x="56" y="138" className="fill-neutral-900 dark:fill-neutral-100 font-mono text-[9px] font-semibold">
        {"    "}<tspan className="fill-[#E5484D]">throw new</tspan> UnauthorizedError();
      </text>

      {/* Line 46 */}
      <text x="36" y="168" textAnchor="end" className="fill-neutral-400 dark:fill-neutral-600 font-mono text-[9px]">
        46
      </text>
      <text x="56" y="168" className="fill-neutral-600 dark:fill-neutral-400 font-mono text-[9px]">
        {"  "}await db.session.revoke(id);
      </text>

      {/* Line 47 */}
      <text x="36" y="190" textAnchor="end" className="fill-neutral-400 dark:fill-neutral-600 font-mono text-[9px]">
        47
      </text>
      <text x="56" y="190" className="fill-neutral-600 dark:fill-neutral-400 font-mono text-[9px]">
        {"  "}return issueTokenPair(user);
      </text>

      {/* Line 48 */}
      <text x="36" y="210" textAnchor="end" className="fill-neutral-400 dark:fill-neutral-600 font-mono text-[9px]">
        48
      </text>
      <text x="56" y="210" className="fill-neutral-700 dark:fill-neutral-300 font-mono text-[9px]">
        &#125;
      </text>

      {/* ==================================================================== */}
      {/* 3. Verification Caliper Connector Line                               */}
      {/* ==================================================================== */}
      {/* Stepped leader trace from highlighted lines to AST & Proof cards */}
      <path
        d="M 244 124 L 258 124 C 264 124 266 70 274 70 L 280 70"
        className="stroke-[#E5484D]"
        strokeWidth="1.25"
      />
      <path
        d="M 244 124 L 258 124 C 264 124 266 166 274 166 L 280 166"
        className="stroke-[#E5484D]"
        strokeWidth="1.25"
      />
      <circle cx="244" cy="124" r="2" fill="#E5484D" />

      {/* ==================================================================== */}
      {/* 4. Tiny AST Syntax Tree Callout (Top Right)                          */}
      {/* ==================================================================== */}
      <g transform="translate(280, 20)">
        <rect
          x="0"
          y="0"
          width="104"
          height="88"
          rx="6"
          className="fill-white dark:fill-neutral-900 stroke-neutral-300 dark:stroke-neutral-700"
          strokeWidth="1.25"
        />

        {/* Card Header */}
        <text
          x="10"
          y="16"
          className="fill-neutral-400 dark:fill-neutral-500 font-mono text-[8px] font-bold tracking-wider"
        >
          AST SYNTAX NODE
        </text>

        {/* Root Node: GuardExpr */}
        <rect
          x="22"
          y="24"
          width="60"
          height="18"
          rx="3"
          className="fill-neutral-50 dark:fill-neutral-950 stroke-[#E5484D]"
          strokeWidth="1.25"
        />
        <text
          x="52"
          y="36"
          textAnchor="middle"
          className="fill-[#E5484D] font-mono text-[8.5px] font-bold"
        >
          GuardExpr
        </text>

        {/* Tree Branches */}
        <path
          d="M 40 42 L 40 50 L 26 50 L 26 56"
          className="stroke-neutral-300 dark:stroke-neutral-700"
          strokeWidth="1"
        />
        <path
          d="M 64 42 L 64 50 L 78 50 L 78 56"
          className="stroke-neutral-300 dark:stroke-neutral-700"
          strokeWidth="1"
        />

        {/* Child Node 1: !session */}
        <rect
          x="8"
          y="56"
          width="36"
          height="16"
          rx="3"
          className="fill-white dark:fill-neutral-950 stroke-neutral-400 dark:stroke-neutral-600"
          strokeWidth="1"
        />
        <text
          x="26"
          y="67"
          textAnchor="middle"
          className="fill-neutral-700 dark:fill-neutral-300 font-mono text-[8px]"
        >
          !session
        </text>

        {/* Child Node 2: revoked */}
        <rect
          x="60"
          y="56"
          width="36"
          height="16"
          rx="3"
          className="fill-white dark:fill-neutral-950 stroke-neutral-400 dark:stroke-neutral-600"
          strokeWidth="1"
        />
        <text
          x="78"
          y="67"
          textAnchor="middle"
          className="fill-neutral-700 dark:fill-neutral-300 font-mono text-[8px]"
        >
          revoked
        </text>
      </g>

      {/* ==================================================================== */}
      {/* 5. Verified Proof Badge with Checkmark (Bottom Right)                */}
      {/* ==================================================================== */}
      <g transform="translate(280, 122)">
        <rect
          x="0"
          y="0"
          width="104"
          height="98"
          rx="6"
          className="fill-white dark:fill-neutral-900 stroke-neutral-300 dark:stroke-neutral-700"
          strokeWidth="1.25"
        />

        {/* Verified Badge Header with Checkmark Icon */}
        <g transform="translate(10, 12)">
          <circle
            cx="9"
            cy="9"
            r="8"
            className="stroke-[#E5484D] fill-red-50 dark:fill-red-950/30"
            strokeWidth="1.25"
          />
          {/* Subtle Checkmark */}
          <path
            d="M 5.5 9 L 8 11.5 L 12.5 6.5"
            stroke="#E5484D"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <text
            x="24"
            y="12"
            className="fill-neutral-900 dark:fill-neutral-100 font-mono text-[9px] font-bold"
          >
            VERIFIED
          </text>
        </g>

        {/* Points Awarded Callout */}
        <rect
          x="10"
          y="38"
          width="84"
          height="22"
          rx="4"
          className="fill-neutral-50 dark:fill-neutral-950 stroke-neutral-200 dark:stroke-neutral-800"
          strokeWidth="1"
        />
        <text
          x="52"
          y="52"
          textAnchor="middle"
          className="fill-[#E5484D] font-mono text-[9px] font-extrabold tracking-wider"
        >
          +15 PTS CITATION
        </text>

        {/* Line Citation Tag */}
        <text
          x="10"
          y="74"
          className="fill-neutral-400 dark:fill-neutral-500 font-mono text-[7.5px] font-bold"
        >
          EXACT LOCATION:
        </text>
        <text
          x="10"
          y="86"
          className="fill-neutral-700 dark:fill-neutral-300 font-mono text-[8px] font-semibold"
        >
          L44:C3-L45:C35
        </text>
      </g>
    </svg>
  );
}


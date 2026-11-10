"use client";

import React, { useState } from "react";
import { FileSearch, CheckCircle2, ShieldCheck, Sparkles } from "lucide-react";

interface CodeLineProof {
  lineNum: number;
  code: string;
  astProof: string;
  pointsAwarded: number;
  highlight?: boolean;
}

export function ProofLoupeCard() {
  const [activeLine, setActiveLine] = useState<number>(45);

  const lines: CodeLineProof[] = [
    {
      lineNum: 42,
      code: "export async function rotateToken(token: string) {",
      astProof: "Exported function declaration matches AuthService signature.",
      pointsAwarded: 2,
    },
    {
      lineNum: 43,
      code: "  const session = await prisma.session.findUnique({ where: { token } });",
      astProof: "Database query uses indexed session token look-up.",
      pointsAwarded: 2,
    },
    {
      lineNum: 44,
      code: "  if (!session || session.revoked) throw new Unauthorized();",
      astProof: "Anti-enumeration & anti-replay security guard enforced.",
      pointsAwarded: 3,
      highlight: true,
    },
    {
      lineNum: 45,
      code: "  await prisma.session.update({ where: { id }, data: { revoked: true } });",
      astProof: "Atomic token revocation before re-issuance prevents race replay.",
      pointsAwarded: 5,
      highlight: true,
    },
    {
      lineNum: 46,
      code: "  return issueTokenPair(session.user);",
      astProof: "Dual JWT rotation completes successfully with fresh refresh token.",
      pointsAwarded: 2,
    },
  ];

  const currentProof = lines.find((l) => l.lineNum === activeLine) || lines[3];

  return (
    <div className="relative w-full max-w-md mx-auto select-none font-sans">
      {/* Floating Citation Pill */}
      <div className="flex items-center justify-between mb-3 px-1">
        <div className="flex items-center gap-2">
          <div className="size-6 rounded-md bg-rose-500/10 text-rose-500 flex items-center justify-center">
            <FileSearch className="size-3.5" />
          </div>
          <span className="text-xs font-mono font-bold text-neutral-800 dark:text-neutral-200">
            src/auth/jwt.service.ts#L42–L46
          </span>
        </div>
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono bg-rose-500/10 text-rose-600 dark:text-rose-400 font-medium">
          <ShieldCheck className="size-3" />
          AST Verified Proof
        </span>
      </div>

      {/* Main Glass Code Inspector Surface */}
      <div className="rounded-2xl bg-white/90 dark:bg-neutral-900/90 backdrop-blur-md border border-neutral-200/90 dark:border-neutral-800/80 p-4 shadow-xl shadow-neutral-200/40 dark:shadow-neutral-950/50 space-y-3.5">
        {/* Code Lines with Click-to-Inspect */}
        <div className="rounded-xl bg-neutral-950 p-3 font-mono text-[11px] leading-relaxed text-neutral-300 overflow-x-auto shadow-inner space-y-1">
          {lines.map((l) => {
            const isSelected = l.lineNum === activeLine;
            return (
              <div
                key={l.lineNum}
                onClick={() => setActiveLine(l.lineNum)}
                className={`flex items-center gap-2.5 px-2 py-1 rounded cursor-pointer transition-colors duration-150 ${
                  isSelected
                    ? "bg-rose-500/20 text-rose-200 border-l-2 border-rose-500"
                    : l.highlight
                    ? "bg-neutral-900/70 text-neutral-200 hover:bg-neutral-800/60"
                    : "hover:bg-neutral-900 text-neutral-400"
                }`}
              >
                <span className="text-neutral-600 select-none w-5 text-right shrink-0 text-[10px]">
                  {l.lineNum}
                </span>
                <span className="truncate">{l.code}</span>
              </div>
            );
          })}
        </div>

        {/* Live AST Citation Callout */}
        <div className="p-3 rounded-xl bg-rose-50/60 dark:bg-rose-950/30 border border-rose-200/60 dark:border-rose-900/40 text-[11px] font-mono space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-rose-700 dark:text-rose-400 font-semibold flex items-center gap-1.5">
              <Sparkles className="size-3 text-rose-500" />
              <span>Line {currentProof.lineNum} Citation Proof</span>
            </span>
            <span className="px-1.5 py-0.5 rounded text-[10px] bg-rose-100 dark:bg-rose-900/50 text-rose-700 dark:text-rose-300 font-bold">
              +{currentProof.pointsAwarded} pts
            </span>
          </div>
          <p className="text-neutral-600 dark:text-neutral-300 text-[10px] leading-relaxed">
            {currentProof.astProof}
          </p>
        </div>

        {/* Telemetry Footer */}
        <div className="flex items-center justify-between text-[10px] font-mono text-neutral-500 dark:text-neutral-400 pt-1 border-t border-neutral-100 dark:border-neutral-800/60">
          <div className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
            <CheckCircle2 className="size-3" />
            <span>Zero Hallucinations</span>
          </div>
          <span className="text-neutral-400">Exact AST Line Citations</span>
        </div>
      </div>
    </div>
  );
}

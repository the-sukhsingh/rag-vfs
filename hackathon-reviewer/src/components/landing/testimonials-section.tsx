"use client";

import React from "react";
import { Star, Sparkles } from "lucide-react";

export function TestimonialsSection() {
  return (
    <section className="py-16 sm:py-20 space-y-10">
      <div className="text-center max-w-xl mx-auto space-y-2">
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-foreground">
          Trusted by hackathon organizers &amp; lead judges
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
          Proven under high-concurrency deadlines across grand-final collegiate and web3 hackathons.
        </p>
      </div>

      {/* 3-Column Masonry */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        {/* Left Column */}
        <div className="space-y-6 flex flex-col justify-between">
          <div className="rounded-3xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card p-6 space-y-4 shadow-xs">
            <div className="flex items-center gap-1 text-amber-400">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              ))}
            </div>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed italic">
              &ldquo;Kiroween removed 90% of our manual repo inspection overhead. Contestants get total transparency on why points were awarded or deducted.&rdquo;
            </p>
            <div className="pt-3 border-t border-slate-100 dark:border-border/60 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-white font-bold text-xs flex items-center justify-center">
                MV
              </div>
              <div>
                <div className="text-xs font-bold text-slate-900 dark:text-slate-100">Marcus Vance</div>
                <div className="text-[10px] text-slate-500 font-mono">Lead DevRel · CloudScale</div>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card p-6 space-y-4 shadow-xs">
            <div className="flex items-center gap-1 text-amber-400">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              ))}
            </div>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed italic">
              &ldquo;The concurrency lock checks caught a subtle race condition in our top submission that three human judges completely missed during live demos.&rdquo;
            </p>
            <div className="pt-3 border-t border-slate-100 dark:border-border/60 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-white font-bold text-xs flex items-center justify-center">
                SL
              </div>
              <div>
                <div className="text-xs font-bold text-slate-900 dark:text-slate-100">Sarah Lin</div>
                <div className="text-[10px] text-slate-500 font-mono">Tech Lead · FinTech Hack 2026</div>
              </div>
            </div>
          </div>
        </div>

        {/* Center Column: Signature Royal Blue Hero Card */}
        <div className="rounded-3xl bg-[#1E66F5] text-white p-7 sm:p-8 flex flex-col justify-between space-y-6 shadow-xl relative overflow-hidden">
          <div className="space-y-4 relative z-10">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-white font-mono text-[11px] tracking-wide backdrop-blur-md">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Featured Review</span>
            </div>

            <div className="flex items-center gap-1 text-yellow-300">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-yellow-300 text-yellow-300" />
              ))}
            </div>

            <blockquote className="text-base sm:text-lg font-medium leading-relaxed">
              &ldquo;We evaluated 140+ submissions in under 3 minutes with Kiroween. The deterministic AST proofs eliminated all judging disputes and subjectivity. It set a new gold standard for competitive hackathons.&rdquo;
            </blockquote>
          </div>

          <div className="pt-6 border-t border-white/20 flex items-center gap-3.5 relative z-10">
            <div className="w-10 h-10 rounded-full bg-white text-[#1E66F5] font-extrabold text-sm flex items-center justify-center shadow-md">
              AR
            </div>
            <div>
              <div className="text-sm font-bold text-white">Alex Rivera</div>
              <div className="text-xs text-blue-100 font-mono">Lead Hackathon Judge · Kiroween 2026</div>
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-6 flex flex-col justify-between">
          <div className="rounded-3xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card p-6 space-y-4 shadow-xs">
            <div className="flex items-center gap-1 text-amber-400">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              ))}
            </div>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed italic">
              &ldquo;Zero hallucinations is not marketing fluff. If a team claims refresh token rotation, Kiroween actually verifies the HMAC signature logic in RAM.&rdquo;
            </p>
            <div className="pt-3 border-t border-slate-100 dark:border-border/60 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-white font-bold text-xs flex items-center justify-center">
                ER
              </div>
              <div>
                <div className="text-xs font-bold text-slate-900 dark:text-slate-100">Elena Rostova</div>
                <div className="text-[10px] text-slate-500 font-mono">Principal Systems Architect</div>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card p-6 space-y-4 shadow-xs">
            <div className="flex items-center gap-1 text-amber-400">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              ))}
            </div>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed italic">
              &ldquo;The Inngest pipeline handled 80 concurrent repository mounts without dropping a single event or overloading our server memory.&rdquo;
            </p>
            <div className="pt-3 border-t border-slate-100 dark:border-border/60 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-white font-bold text-xs flex items-center justify-center">
                DC
              </div>
              <div>
                <div className="text-xs font-bold text-slate-900 dark:text-slate-100">David Chen</div>
                <div className="text-[10px] text-slate-500 font-mono">Founder · HackSprint Global</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default TestimonialsSection;


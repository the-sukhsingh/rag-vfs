"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import BoxCanvas from "@/components/box-canvas";
import { ColoredButton } from "@/components/ui/colored-button";

export function HeroSection() {
  return (
    <>
      {/* 
        ========================================================================
        ATMOSPHERIC MOUNTAIN HERO BACKGROUND (Underlays Navbar and Hero Area)
        Seamlessly fades down from scenic mountain peaks into pure white
        Rendered at z-0 so it is 100% visible above root page background
        ========================================================================
      */}
      <div className="absolute inset-x-0 top-0 h-[480px] sm:h-[540px] z-0 overflow-hidden pointer-events-none select-none">
        <BoxCanvas
          imageSrc="/image.png"
          fallbackSrc="/image.png"
          cellSize={46}
          maxScale={2.1}
          proximityRadius={190}
          containerClassName="w-full h-full"
          ambientMotion={true}
        />
        {/* Soft luminous gradient fade to pure white */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/70 to-white dark:via-background/70 dark:to-background pointer-events-none" />
      </div>

      {/* 
        ======================================================================
        HERO CONTENT: Clean, Minimal, High-Impact
        ======================================================================
      */}
      <section className="pt-28 sm:pt-36 pb-10 sm:pb-14 text-center flex flex-col items-center relative z-10">
        {/* Headline */}
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-foreground leading-[1.14] [text-wrap:balance] max-w-3xl">
          Deterministic code reviews that{" "}
          <span className="bg-[#1E66F5] text-white px-2.5 py-0.5 rounded-md font-extrabold inline-block shadow-xs">
            earn trust
          </span>{" "}
          in the first run
        </h1>

        {/* Subtitle: Shortened & Crisp */}
        <p className="mt-5 text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed max-w-xl mx-auto [text-wrap:pretty]">
          Mount repositories into an in-memory VFS to extract verifiable AST line citations with zero LLM hallucinations.
        </p>

        {/* Resumely-Inspired Tactile CTA Buttons (Zero outer shadow) */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
          <Link href="/evaluate">
            <ColoredButton
              color="blue"
              size="xl"
              className="pl-6 pr-5 group/button"
            >
              <span>Launch Studio</span>
              <div className="w-5 h-5 rounded-full bg-white/20 text-white flex items-center justify-center text-[10px] font-bold group-hover/button:bg-white/30 transition-colors">
                AR
              </div>
              <ChevronRight className="w-4 h-4 stroke-[2.2] transition-transform duration-150 group-hover/button:translate-x-0.5 ml-0.5" />
            </ColoredButton>
          </Link>

          <Link href="/leaderboard">
            <ColoredButton
              color="neutral"
              size="xl"
              className="pl-6 pr-5 group/button"
            >
              <span>Explore our work</span>
              <ChevronRight className="w-4 h-4 stroke-[2] text-slate-400 group-hover/button:text-slate-600 dark:group-hover/button:text-slate-200 transition-all duration-150 group-hover/button:translate-x-0.5 ml-0.5" />
            </ColoredButton>
          </Link>
        </div>
      </section>
    </>
  );
}

export default HeroSection;


"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import BoxCanvas from "@/components/box-canvas";
import { ColoredButton } from "@/components/ui/colored-button";
import { useAuth } from "@/components/auth-context";
import RulesStrip from "./rules-strip";
import { roleLinks } from "./role-links";

export function HeroBackground() {
  return (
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
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/70 to-white dark:via-background/70 dark:to-background pointer-events-none" />
    </div>
  );
}

export function HeroSection() {
  const { user } = useAuth();
  const links = roleLinks(user);

  return (
    <>
      <section className="h-[80dvh] min-h-[520px] text-center flex flex-col items-center justify-center relative z-10">
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-[-0.02em] text-slate-900 dark:text-foreground leading-[1.2] [text-wrap:balance] max-w-3xl relative z-10">
          Build anything. Get judged on{" "}
          <span className="bg-[#1E66F5] text-white px-2.5 py-0.5 rounded-md font-extrabold inline-block whitespace-nowrap shadow-xs relative -z-10">the evidence</span>
        </h1>

        <p className="mt-6 text-base sm:text-lg text-slate-600 dark:text-slate-400 leading-relaxed max-w-xl mx-auto text-balance">
          Five AI judges read your code, watch your demo and check every claim against what you built.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
          <Link href={links.primary.href}>
            <ColoredButton color="blue" size="xl" className="pl-6 pr-5 group/button">
              <span>{links.primary.label}</span>
              <ChevronRight className="w-4 h-4 stroke-[2.2] transition-transform duration-150 ease-out-emil group-hover/button:translate-x-1 ml-0.5" />
            </ColoredButton>
          </Link>
          <Link href={links.secondary.href}>
            <ColoredButton color="neutral" size="xl" className="pl-6 pr-5 group/button">
              <span>{links.secondary.label}</span>
              <ChevronRight className="w-4 h-4 stroke-[2] text-slate-400 group-hover/button:text-slate-600 dark:group-hover/button:text-slate-200 transition-[transform,color] duration-150 ease-out-emil group-hover/button:translate-x-1 ml-0.5" />
            </ColoredButton>
          </Link>
        </div>
      </section>
      <RulesStrip />
    </>
  );
}

export default HeroSection;

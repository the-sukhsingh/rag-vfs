"use client";

import React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { ColoredButton } from "@/components/ui/colored-button";
import { useAuth } from "@/components/auth-context";
import { roleLinks } from "./role-links";

export function CtaSection() {
  const { user } = useAuth();
  const links = roleLinks(user);
  return (
    <section className="py-20">
      <div className="rounded-3xl border border-slate-200/90 dark:border-border/80 bg-slate-50/70 dark:bg-card/70 p-10 sm:p-12 text-center space-y-5 shadow-xs">
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-foreground [text-wrap:balance]">
          {user?.role === "organizer" ? "Your next hackathon is a minute away" : "Bring a project, or bring the room"}
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-lg mx-auto">
          Enter an open hackathon with what you built, or run one and let the agents do the reading.
        </p>
        <div className="pt-2 flex flex-wrap items-center justify-center gap-3.5">
          <Link href={links.primary.href}>
            <ColoredButton color="blue" size="xl" className="pl-6 pr-5 group/cta">
              <span>{links.primary.label}</span>
              <ChevronRight className="w-4 h-4 stroke-[2.2] transition-transform duration-150 ease-out-emil group-hover/cta:translate-x-1 ml-0.5" />
            </ColoredButton>
          </Link>
          <Link href={links.secondary.href}>
            <ColoredButton color="neutral" size="xl" className="pl-6 pr-5 group/cta">
              <span>{links.secondary.label}</span>
              <ChevronRight className="w-4 h-4 stroke-[2] text-slate-400 group-hover/cta:text-slate-600 dark:group-hover/cta:text-slate-200 transition-[transform,color] duration-150 ease-out-emil group-hover/cta:translate-x-1 ml-0.5" />
            </ColoredButton>
          </Link>
        </div>
      </div>
    </section>
  );
}

export default CtaSection;

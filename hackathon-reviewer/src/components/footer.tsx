"use client";

import React from "react";
import Link from "next/link";

const COLUMNS: { title: string; links: { href: string; label: string }[] }[] = [
  {
    title: "Platform",
    links: [
      { href: "/hackathons", label: "Hackathons" },
      { href: "/leaderboard", label: "Leaderboard" },
      { href: "/arena", label: "Arena" },
    ],
  },
  {
    title: "Organizers",
    links: [
      { href: "/login?mode=signup&role=organizer", label: "Run a hackathon" },
      { href: "/organize", label: "Your hackathons" },
    ],
  },
  {
    title: "Participants",
    links: [
      { href: "/hackathons", label: "Enter a hackathon" },
      { href: "/me", label: "Your projects" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-border/80 dark:border-neutral-800/80 bg-background text-muted-foreground font-sans">
      <div className="w-full max-w-6xl mx-auto px-6 sm:px-8 py-12 sm:py-16 space-y-12">
        <div className="grid gap-10 md:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))]">
          <div className="space-y-3 max-w-sm">
            <Link href="/" className="inline-flex items-center gap-2 group select-none">
              <span className="w-7 h-7 rounded-lg bg-[#1E66F5] text-white flex items-center justify-center font-bold text-xs">K</span>
              <span className="font-bold text-sm tracking-tight text-foreground group-hover:text-[#1E66F5] transition-colors">Kiroween</span>
            </Link>
            <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed [text-wrap:pretty]">
              Open-innovation hackathons, reviewed by agents that read the code, watch the demo and check every claim.
            </p>
          </div>
          {COLUMNS.map((col) => (
            <div key={col.title} className="space-y-3 text-sm">
              <h2 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">{col.title}</h2>
              <ul className="space-y-2">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link href={l.href} className="hover:text-foreground transition-colors duration-150">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="pt-8 border-t border-border/60 dark:border-neutral-800/60 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
          <span>© 2026 Kiroween</span>
          <span>Built with Next.js, Gemini and Inngest</span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;

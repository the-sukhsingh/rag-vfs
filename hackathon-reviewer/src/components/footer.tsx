"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/components/auth-context";
import type { User } from "@/lib/auth-types";

type FooterLink = { href: string; label: string };

/** Only the places this viewer can actually go. */
function linksFor(user: User | null): FooterLink[] {
  if (user?.role === "organizer") {
    return [
      { href: "/organize", label: "Your hackathons" },
      { href: "/organize#new", label: "New hackathon" },
      { href: "/hackathons", label: "All hackathons" },
    ];
  }
  if (user?.role === "participant") {
    return [
      { href: "/hackathons", label: "Hackathons" },
      { href: "/me", label: "Your projects" },
    ];
  }
  return [
    { href: "/hackathons", label: "Hackathons" },
    { href: "/login?mode=signup&role=organizer", label: "Run a hackathon" },
    { href: "/login", label: "Sign in" },
  ];
}

/**
 * A floating card like the navbar, in the same column as the page. It carries
 * the brand, one line on what the product does, and the viewer's own links.
 */
export function Footer() {
  const pathname = usePathname();
  const { user, isLoading } = useAuth();
  const links = linksFor(user);
  const current = (href: string) => {
    // Links with a hash or query are actions (open the new-hackathon form, sign up), not places
    if (/[?#]/.test(href)) return false;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <footer className="w-full px-4 pt-20 pb-8 font-sans">
      <div className="max-w-4xl mx-auto space-y-4">
        <div className="rounded-2xl border border-slate-200/90 dark:border-border bg-white/90 dark:bg-card/90 shadow-sm px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Link href="/" aria-label="Kiroween home" className="group shrink-0 select-none">
              <span className="w-8 h-8 rounded-lg bg-[#1E66F5] text-white grid place-items-center font-bold text-xs shadow-xs group-hover:scale-105 group-active:scale-95 transition-transform duration-150 ease-out-emil">
                K
              </span>
            </Link>
            <div className="min-w-0">
              <p className="text-sm font-bold tracking-tight text-foreground">Kiroween</p>
              <p className="text-xs text-muted-foreground [text-wrap:pretty]">Hackathons judged by agents that read the code, watch the demo and check every claim.</p>
            </div>
          </div>

          <nav aria-label="Footer" className={`flex flex-wrap items-center gap-1 -mx-1 sm:mx-0 shrink-0 transition-opacity duration-150 ${isLoading ? "opacity-0" : "opacity-100"}`}>
            {links.map((l) => {
              const active = current(l.href);
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  aria-current={active ? "page" : undefined}
                  className={`h-8 px-3 inline-flex items-center rounded-full text-xs font-medium transition-[background-color,color] duration-150 ${
                    active ? "bg-neutral-100 dark:bg-white/10 text-foreground" : "text-muted-foreground hover:text-foreground hover:bg-neutral-100/70 dark:hover:bg-white/5"
                  }`}
                >
                  {l.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-1.5 px-2 text-[11px] text-muted-foreground">
          <span>© 2026 Kiroween</span>
          <span>Built with Next.js, Gemini and Inngest</span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;

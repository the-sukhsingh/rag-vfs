"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/components/auth-context";
import { BrandMark, BRAND_NAME, BRAND_TAGLINE } from "@/components/brand";
import type { User } from "@/lib/auth-types";

type FooterLink = { href: string; label: string };
type FooterGroup = { title: string; links: FooterLink[] };

/** Only the places this viewer can actually go. */
function groupsFor(user: User | null): FooterGroup[] {
  if (user?.role === "organizer") {
    return [
      {
        title: "Organize",
        links: [
          { href: "/organize", label: "Your hackathons" },
          { href: "/organize#new", label: "New hackathon" },
        ],
      },
      {
        title: "Explore",
        links: [
          { href: "/hackathons", label: "All hackathons" },
          { href: "/pricing", label: "Pricing" },
        ],
      },
    ];
  }
  if (user?.role === "participant") {
    return [
      {
        title: "Explore",
        links: [
          { href: "/hackathons", label: "Hackathons" },
          { href: "/pricing", label: "Pricing" },
        ],
      },
      { title: "You", links: [{ href: "/me", label: "Your projects" }] },
    ];
  }
  return [
    {
      title: "Explore",
      links: [
        { href: "/hackathons", label: "Hackathons" },
        { href: "/pricing", label: "Pricing" },
      ],
    },
    {
      title: "Get started",
      links: [
        { href: "/login?mode=signup&role=organizer", label: "Run a hackathon" },
        { href: "/login", label: "Sign in" },
      ],
    },
  ];
}

/**
 * Closes the page the way the landing panels do: a rounded-3xl neutral surface in the
 * page column, with the brand on the left and the viewer's own links in labelled columns.
 */
export function Footer() {
  const pathname = usePathname();
  const { user, isLoading } = useAuth();
  const groups = groupsFor(user);
  const current = (href: string) => {
    // Links with a hash or query are actions (open the new-hackathon form, sign up), not places
    if (/[?#]/.test(href)) return false;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <footer className="w-full px-4 sm:px-6 pt-20 pb-8 font-sans">
      <div className="max-w-5xl mx-auto rounded-3xl border border-neutral-200/90 dark:border-neutral-800 bg-neutral-50/60 dark:bg-white/[0.02] overflow-hidden">
        <div className="p-6 sm:p-8 grid gap-8 sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-16">
          <div className="space-y-3 max-w-sm">
            <Link href="/" aria-label={`${BRAND_NAME} home`} className="group inline-flex items-center gap-2.5 select-none">
              <span className="block transition-transform duration-150 ease-out-emil group-hover:scale-105 group-active:scale-95">
                <BrandMark />
              </span>
              <span className="font-bold text-sm tracking-tight text-neutral-900 dark:text-neutral-100 group-hover:text-[#1E66F5] dark:group-hover:text-blue-400 transition-colors duration-150">
                {BRAND_NAME}
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-neutral-600 dark:text-neutral-400 [text-wrap:pretty]">{BRAND_TAGLINE}</p>
          </div>

          <nav
            aria-label="Footer"
            className={`flex flex-wrap gap-x-14 gap-y-6 transition-opacity duration-150 ${isLoading ? "opacity-0" : "opacity-100"}`}
          >
            {groups.map((g) => (
              <div key={g.title} className="space-y-3 min-w-[7rem]">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-500">{g.title}</p>
                <ul className="space-y-1">
                  {g.links.map((l) => {
                    const active = current(l.href);
                    return (
                      <li key={l.href}>
                        <Link
                          href={l.href}
                          aria-current={active ? "page" : undefined}
                          className={`-mx-2 px-2 h-8 inline-flex items-center rounded-full text-sm transition-[background-color,color,transform] duration-150 ease-out-emil active:scale-[0.96] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E66F5]/50 ${
                            active
                              ? "bg-neutral-100 dark:bg-white/10 text-neutral-900 dark:text-white font-semibold"
                              : "text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100/70 dark:hover:bg-white/5"
                          }`}
                        >
                          {l.label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-1.5 px-6 sm:px-8 py-4 border-t border-neutral-200/90 dark:border-neutral-800 bg-neutral-100/40 dark:bg-white/[0.02] text-xs text-neutral-500 dark:text-neutral-400">
          <span>© 2026 {BRAND_NAME}</span>
          <span>Built with Next.js, Gemini and Inngest</span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;

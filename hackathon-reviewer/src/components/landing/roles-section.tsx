"use client";

import Link from "next/link";
import { Check, ChevronRight, Loader2 } from "lucide-react";
import { useAuth } from "@/components/auth-context";

const JUDGES = [
  { name: "Product", weight: 25 },
  { name: "Engineering", weight: 30 },
  { name: "Investor", weight: 15 },
  { name: "Design", weight: 15 },
  { name: "Innovation", weight: 15 },
];

/** Faux organizer console: the judge panel being tuned, and the team running it. */
function OrganizerPreview() {
  return (
    <div className="rounded-xl border border-border/70 bg-white dark:bg-[#141416] shadow-[0_1px_2px_rgba(0,0,0,0.04)] overflow-hidden" aria-hidden>
      <div className="flex items-center justify-between px-4 h-10 border-b border-border/60">
        <span className="text-xs font-semibold text-foreground">Judges and arena</span>
        <span className="text-[11px] text-muted-foreground">Total 100</span>
      </div>
      <ul className="px-4 py-2">
        {JUDGES.map((j) => (
          <li key={j.name} className="grid grid-cols-[6rem_minmax(0,1fr)_2rem] items-center gap-3 h-8">
            <span className="text-xs text-foreground">{j.name}</span>
            <span className="h-1.5 rounded-full bg-muted overflow-hidden">
              <span className="block h-full rounded-full bg-[#1E66F5]" style={{ width: `${(j.weight / 30) * 100}%` }} />
            </span>
            <span className="text-xs font-mono tabular-nums text-right text-foreground">{j.weight}</span>
          </li>
        ))}
      </ul>
      <div className="flex items-center justify-between gap-3 px-4 h-11 border-t border-border/60 bg-muted/30">
        <span className="flex items-center">
          {["ER", "MK", "SO"].map((i, k) => (
            <span
              key={i}
              className={`size-6 rounded-full grid place-items-center text-[10px] font-semibold ring-2 ring-white dark:ring-[#141416] ${
                ["bg-blue-100 text-blue-800 dark:bg-blue-500/20 dark:text-blue-300", "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300", "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300"][k]
              } ${k ? "-ml-1.5" : ""}`}
            >
              {i}
            </span>
          ))}
          <span className="ml-2 text-[11px] text-muted-foreground">3 organizers</span>
        </span>
        <span className="text-[11px] text-muted-foreground">Judges 70%, votes 30%</span>
      </div>
    </div>
  );
}

const STEPS = [
  { name: "Code", note: "14 features, all lines found", state: "done" },
  { name: "Demo", note: "9 screens, 7 claims", state: "done" },
  { name: "Fact-check", note: "6 of 7 claims supported", state: "done" },
  { name: "Judges", note: "3 of 5 scored", state: "running" },
] as const;

/** Faux participant review page: the pipeline streaming. */
function ParticipantPreview() {
  return (
    <div className="rounded-xl border border-border/70 bg-white dark:bg-[#141416] shadow-[0_1px_2px_rgba(0,0,0,0.04)] overflow-hidden" aria-hidden>
      <div className="flex items-center justify-between px-4 h-10 border-b border-border/60">
        <span className="text-xs font-semibold text-foreground">Your review</span>
        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#1E66F5] dark:text-blue-400">
          <Loader2 className="size-3 animate-spin motion-reduce:animate-none" />
          Live
        </span>
      </div>
      <ul className="px-4 py-2">
        {STEPS.map((s) => (
          <li key={s.name} className="grid grid-cols-[6rem_minmax(0,1fr)_auto] items-center gap-3 h-8">
            <span className="text-xs text-foreground">{s.name}</span>
            <span className="text-[11px] text-muted-foreground truncate">{s.note}</span>
            {s.state === "done" ? (
              <span className="inline-flex items-center gap-1 h-5 px-1.5 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-[10px] font-medium">
                <Check className="size-3" />
                Done
              </span>
            ) : (
              <span className="inline-flex items-center h-5 px-1.5 rounded-full bg-[#1E66F5]/10 text-[#1E66F5] dark:text-blue-400 text-[10px] font-medium">Running</span>
            )}
          </li>
        ))}
      </ul>
      <div className="px-4 h-11 flex items-center gap-3 border-t border-border/60 bg-muted/30">
        <span className="h-1.5 flex-1 rounded-full bg-muted overflow-hidden">
          <span className="block h-full w-[78%] rounded-full bg-[#1E66F5]" />
        </span>
        <span className="text-[11px] text-muted-foreground">Arena next</span>
      </div>
    </div>
  );
}

function Panel({
  title,
  lead,
  points,
  preview,
  href,
  cta,
}: {
  title: string;
  lead: string;
  points: string[];
  preview: React.ReactNode;
  href: string;
  cta: string;
}) {
  return (
    <article className="flex flex-col gap-6 rounded-3xl border border-neutral-200/90 dark:border-neutral-800 bg-neutral-50/60 dark:bg-white/[0.02] p-6 sm:p-8">
      <div className="space-y-2">
        <h3 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">{title}</h3>
        <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed [text-wrap:pretty]">{lead}</p>
      </div>
      {preview}
      <ul className="space-y-2.5">
        {points.map((p) => (
          <li key={p} className="flex gap-2.5 text-sm text-neutral-700 dark:text-neutral-300">
            <Check className="size-4 mt-0.5 shrink-0 text-[#1E66F5] dark:text-blue-400" aria-hidden />
            <span>{p}</span>
          </li>
        ))}
      </ul>
      <Link
        href={href}
        className="group mt-auto inline-flex items-center gap-1 self-start text-sm font-semibold text-[#1E66F5] dark:text-blue-400 rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E66F5]/50"
      >
        {cta}
        <ChevronRight className="size-4 transition-transform duration-150 ease-out-emil group-hover:translate-x-0.5" aria-hidden />
      </Link>
    </article>
  );
}

export function RolesSection() {
  const { user } = useAuth();
  const organizerHref = user?.role === "organizer" ? "/organize" : "/login?mode=signup&role=organizer";
  const participantHref = user?.role === "participant" ? "/me" : "/hackathons";

  return (
    <section id="roles" className="py-16 sm:py-24 space-y-6">
      <div className="space-y-2 max-w-2xl">
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-900 dark:text-neutral-100 [text-wrap:balance]">
          Made for both sides of the room
        </h2>
        <p className="text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed">
          Organizers set the rules once. Participants see exactly how they were judged.
        </p>
      </div>
      <div className="grid md:grid-cols-2 gap-5">
        <Panel
          title="For organizers"
          lead="Open-innovation tracks without a week of judging."
          preview={<OrganizerPreview />}
          points={[
            "Create a hackathon in a minute and share its page",
            "Shape five AI judges with your criteria and weights",
            "Run it as a team: add co-organizers by email",
            "Pair close projects in the arena and close the vote",
          ]}
          href={organizerHref}
          cta={user?.role === "organizer" ? "Go to your hackathons" : "Create an organizer account"}
        />
        <Panel
          title="For participants"
          lead="Build whatever you want, and know why you scored what you did."
          preview={<ParticipantPreview />}
          points={[
            "Submit once: repo, public YouTube demo, a short pitch",
            "Watch every agent work on your review, live",
            "Every claim is checked against your actual code",
            "Face a close rival in the arena, decided with public votes",
          ]}
          href={participantHref}
          cta={user?.role === "participant" ? "See your projects" : "Find a hackathon"}
        />
      </div>
    </section>
  );
}

export default RolesSection;

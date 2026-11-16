import { cookies } from "next/headers";
import { DottedGuide } from "@/components/ui/dotted-guide";
import { getAllHackathons, getHackathonById } from "@/lib/hackathons";
import { listSubmissions } from "@/lib/open-innovation/store";
import { openMatchSubmissionIds } from "@/lib/open-innovation/arena";
import {
  HeroBackground,
  HeroSection,
  ProcessSection,
  RolesSection,
  ProofExplorerSection,
  StandingsSection,
  PricingSection,
  FaqSection,
  CtaSection,
} from "@/components/landing";

export const dynamic = "force-dynamic";

function Divider() {
  return <DottedGuide orientation="horizontal" dotSize={1.5} gap={8} className="text-slate-300 dark:text-border/70" />;
}

/** The hackathon whose leaders the landing page shows: the selected one, else the first open one. */
async function featuredHackathon() {
  const selected = (await cookies()).get("selected_hackathon_id")?.value;
  const chosen = selected ? await getHackathonById(selected) : undefined;
  if (chosen) return chosen;
  const all = await getAllHackathons();
  return all.find((h) => h.status === "active") ?? all[0];
}

export default async function LandingPage() {
  const hackathon = await featuredHackathon();
  let standings: React.ReactNode = null;
  if (hackathon) {
    const [subs, hidden] = await Promise.all([listSubmissions(hackathon.id), openMatchSubmissionIds(hackathon.id)]);
    // Only scores that are public: judged, and not in an open arena match
    const top = subs
      .filter((s) => s.status === "judged" && s.score != null && !hidden.has(s.id))
      .sort((a, b) => (b.score ?? 0) - (a.score ?? 0))
      .slice(0, 3);
    if (top.length > 0) {
      standings = (
        <>
          <StandingsSection hackathonId={hackathon.id} hackathonName={hackathon.name} top={top} total={subs.length} />
          <Divider />
        </>
      );
    }
  }

  return (
    <div className="relative flex flex-col min-h-screen font-sans selection:bg-[#1E66F5] selection:text-white w-full bg-white dark:bg-background overflow-x-hidden">
      <HeroBackground />

      <div className="relative z-10 w-full max-w-6xl mx-auto px-6 sm:px-8">
        <DottedGuide orientation="vertical" dotSize={2} gap={8} fade="top" className="absolute -left-2 top-0 bottom-0 text-neutral-400 dark:text-border/70 z-20" />
        <DottedGuide orientation="vertical" dotSize={2} gap={8} fade="top" className="absolute -right-2 top-0 bottom-0 text-neutral-400 dark:text-border/70 z-20" />

        <HeroSection />
        <Divider />
        <ProcessSection />
        <Divider />
        <RolesSection />
        <Divider />
        <ProofExplorerSection />
        <Divider />
        {standings}
        <PricingSection />
        <Divider />
        <FaqSection />
        <Divider />
        <CtaSection />
      </div>
    </div>
  );
}

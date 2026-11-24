import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { getHackathonById } from '@/lib/hackathons';
import { getSessionUser, isHackathonParticipant } from '@/lib/session';
import { JoinButton } from '@/components/open-innovation/join-button';
import { getUserSubmission } from '@/lib/open-innovation/store';
import { submissionInAnyMatch } from '@/lib/open-innovation/arena';
import { SubmitProjectForm } from '@/components/open-innovation/submit-form';

export const dynamic = 'force-dynamic';

function Notice({ title, body, href, label }: { title: string; body: string; href: string; label: string }) {
  return (
    <div className="max-w-xl mx-auto px-4 pt-36 pb-24 text-center space-y-3">
      <h1 className="text-xl font-bold text-foreground">{title}</h1>
      <p className="text-sm text-muted-foreground">{body}</p>
      <Link href={href} className="inline-block text-sm font-medium text-[#1E66F5] dark:text-blue-400 hover:underline">
        {label}
      </Link>
    </div>
  );
}

export default async function SubmitPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const hackathon = await getHackathonById(id);
  if (!hackathon) notFound();

  const user = await getSessionUser();
  if (!user) redirect(`/login?mode=signup&role=participant&next=/hackathons/${hackathon.id}/submit`);
  if (user.role !== 'participant') {
    return <Notice title="Submitting needs a participant account" body="Organizer accounts run hackathons. Sign up with another email to enter one." href={`/hackathons/${hackathon.id}`} label="Back to the hackathon" />;
  }
  if (hackathon.status !== 'active') {
    return <Notice title="This hackathon is not taking submissions" body={hackathon.status === 'upcoming' ? 'It has not opened yet.' : 'It has finished.'} href={`/hackathons/${hackathon.id}`} label="See the leaderboard" />;
  }

  if (!(await isHackathonParticipant(user, hackathon.id))) {
    return (
      <div className="max-w-xl mx-auto px-4 pt-36 pb-24 text-center space-y-4 flex flex-col items-center">
        <h1 className="text-xl font-bold text-foreground">Join this hackathon to submit</h1>
        <p className="text-sm text-muted-foreground">Only participants who joined {hackathon.name} can submit a project to it.</p>
        <JoinButton hackathonId={hackathon.id} next={`/hackathons/${hackathon.id}/submit`} label="Join and continue" />
      </div>
    );
  }

  const existing = await getUserSubmission(hackathon.id, user.id);
  if (existing) {
    if (existing.status === 'queued' || existing.status === 'running') {
      return <Notice title="Your project is being reviewed" body="You can edit it once this review finishes." href={`/submissions/${existing.id}`} label="Watch the review" />;
    }
    if (await submissionInAnyMatch(existing.id)) {
      return <Notice title="Your project is in the arena" body="Projects in the arena can no longer be changed." href={`/submissions/${existing.id}`} label="View your project" />;
    }
  }

  return <SubmitProjectForm hackathon={hackathon} existing={existing} />;
}

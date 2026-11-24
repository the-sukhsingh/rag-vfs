import { notFound, redirect } from 'next/navigation';
import { getHackathonById, listOrganizers } from '@/lib/hackathons';
import { canManageHackathon, getSessionUser } from '@/lib/session';
import { listSubmissions } from '@/lib/open-innovation/store';
import { JoinRequests } from '@/components/open-innovation/join-requests';
import { OrganizerConsole } from '@/components/open-innovation/organizer-console';

export const dynamic = 'force-dynamic';

export default async function ManageHackathonPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const hackathon = await getHackathonById(id);
  if (!hackathon) notFound();

  const user = await getSessionUser();
  if (!user) redirect(`/login?role=organizer&next=/organize/${hackathon.id}`);
  if (!(await canManageHackathon(user, hackathon.id))) redirect(`/hackathons/${hackathon.id}`);

  const [organizers, submissions] = await Promise.all([listOrganizers(hackathon.id), listSubmissions(hackathon.id)]);
  return (
    <>
      <OrganizerConsole hackathon={hackathon} organizers={organizers} submissions={submissions} me={user.email} />
      <div className="max-w-4xl w-full mx-auto px-4 sm:px-6 pb-24">
        <JoinRequests hackathonId={hackathon.id} />
      </div>
    </>
  );
}

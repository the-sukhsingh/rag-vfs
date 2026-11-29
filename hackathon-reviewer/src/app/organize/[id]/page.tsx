import { notFound, redirect } from 'next/navigation';
import { getHackathonById, listOrganizers } from '@/lib/hackathons';
import { canManageHackathon, getSessionUser } from '@/lib/session';
import { listFlags, listSubmissions } from '@/lib/open-innovation/store';
import { OrganizerConsole } from '@/components/open-innovation/organizer-console';

export const dynamic = 'force-dynamic';

export default async function ManageHackathonPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const hackathon = await getHackathonById(id);
  if (!hackathon) notFound();

  const user = await getSessionUser();
  if (!user) redirect(`/login?role=organizer&next=/organize/${hackathon.id}`);
  if (!(await canManageHackathon(user, hackathon.id))) redirect(`/hackathons/${hackathon.id}`);

  const [organizers, submissions, flags] = await Promise.all([listOrganizers(hackathon.id), listSubmissions(hackathon.id), listFlags(hackathon.id)]);
  return <OrganizerConsole hackathon={hackathon} organizers={organizers} submissions={submissions} flags={flags} me={user.email} />;
}

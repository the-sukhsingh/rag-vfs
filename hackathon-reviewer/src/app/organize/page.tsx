import { redirect } from 'next/navigation';
import { getAllHackathons } from '@/lib/hackathons';
import { getSessionUser, managedHackathonIds } from '@/lib/session';
import { OrganizeList } from '@/components/open-innovation/organize-list';

export const dynamic = 'force-dynamic';

export default async function OrganizePage() {
  const user = await getSessionUser();
  if (!user) redirect('/login?role=organizer&next=/organize');
  if (user.role !== 'organizer') redirect('/me');

  const [all, ids] = await Promise.all([getAllHackathons(), managedHackathonIds(user)]);
  return <OrganizeList hackathons={all.filter((h) => ids.includes(h.id))} name={user.name} />;
}

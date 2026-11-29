import { getHackathonById } from '@/lib/hackathons';
import { canManageHackathon, getSessionUser } from '@/lib/session';
import { listSubmissions } from '@/lib/open-innovation/store';

export const dynamic = 'force-dynamic';

/**
 * A spreadsheet-friendly CSV of the ranked projects, for organizers whose own
 * judges score offline. `?scope=shortlist` limits it to the shortlist.
 * Organizers of this hackathon only.
 */

/** Quote a cell. Cells that start like a formula get a leading quote so Excel and Sheets do not run them. */
function cell(value: unknown): string {
  let s = value === null || value === undefined ? '' : String(value);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const hackathon = await getHackathonById(id);
  if (!hackathon) return new Response('Hackathon not found', { status: 404 });
  if (!(await canManageHackathon(await getSessionUser(), hackathon.id))) {
    return new Response('Only this hackathon’s organizers can export it.', { status: 403 });
  }

  const onlyShortlist = new URL(req.url).searchParams.get('scope') === 'shortlist';
  const ranked = (await listSubmissions(hackathon.id))
    .filter((s) => !onlyShortlist || s.shortlisted)
    .sort((a, b) => (b.score ?? -1) - (a.score ?? -1) || a.createdAt.localeCompare(b.createdAt));

  const judges = hackathon.config.judges;
  const header = ['Rank', 'Project', 'Status', 'AI score', ...judges.map((j) => j.name), 'Shortlisted', 'Reviews run', 'Repository', 'Demo video', 'Live product', 'Pitch', 'Submitted'];
  const rows = ranked.map((s, i) => [
    s.score != null ? i + 1 : '',
    s.teamName,
    s.status,
    s.score ?? '',
    ...judges.map((j) => s.judgeScores?.[j.id] ?? ''),
    s.shortlisted ? 'yes' : '',
    s.runCount ?? 1,
    s.repoUrl,
    s.demoUrl,
    s.liveUrl ?? '',
    s.pitch,
    s.createdAt,
  ]);

  const csv = [header, ...rows].map((r) => r.map(cell).join(',')).join('\r\n');
  const name = `${hackathon.slug}${onlyShortlist ? '-shortlist' : '-ranking'}.csv`.replace(/[^a-z0-9._-]/gi, '_');
  return new Response('\ufeff' + csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${name}"`,
      'Cache-Control': 'no-store',
    },
  });
}

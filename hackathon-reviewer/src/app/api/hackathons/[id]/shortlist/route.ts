import { NextResponse } from 'next/server';
import { getHackathonById } from '@/lib/hackathons';
import { canManageHackathon, getSessionUser } from '@/lib/session';
import { listSubmissions, replaceShortlist, setShortlisted } from '@/lib/open-innovation/store';

export const dynamic = 'force-dynamic';

/**
 * Shortlist judging: the organizer picks the projects their own judges will
 * review. Either "auto" (the top N by AI score) or one project at a time.
 * Organizers of this hackathon only.
 */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const hackathon = await getHackathonById(id);
  if (!hackathon) return NextResponse.json({ success: false, error: 'Hackathon not found.' }, { status: 404 });
  if (!(await canManageHackathon(await getSessionUser(), hackathon.id))) {
    return NextResponse.json({ success: false, error: 'Only this hackathon’s organizers can edit the shortlist.' }, { status: 403 });
  }
  if (hackathon.config.mode !== 'shortlist') {
    return NextResponse.json({ success: false, error: 'Switch the judging mode to shortlist first.' }, { status: 409 });
  }

  const body = await req.json().catch(() => ({}));

  if (body.action === 'auto') {
    const size = Math.round(Number(body.size ?? hackathon.config.shortlist.size));
    if (!Number.isFinite(size) || size < 1 || size > 100) {
      return NextResponse.json({ success: false, error: 'Pick a size between 1 and 100.' }, { status: 400 });
    }
    const ranked = (await listSubmissions(hackathon.id))
      .filter((s) => s.status === 'judged' && s.score != null)
      .sort((a, b) => b.score! - a.score! || a.createdAt.localeCompare(b.createdAt))
      .slice(0, size);
    await replaceShortlist(hackathon.id, ranked.map((s) => s.id));
  } else if (typeof body.submissionId === 'string' && typeof body.shortlisted === 'boolean') {
    if (body.shortlisted) {
      const target = (await listSubmissions(hackathon.id)).find((s) => s.id === body.submissionId);
      if (!target || target.status !== 'judged') {
        return NextResponse.json({ success: false, error: 'Only judged projects can be shortlisted.' }, { status: 409 });
      }
    }
    if (!(await setShortlisted(hackathon.id, body.submissionId, body.shortlisted))) {
      return NextResponse.json({ success: false, error: 'Submission not found in this hackathon.' }, { status: 404 });
    }
  } else if (body.action === 'clear') {
    await replaceShortlist(hackathon.id, []);
  } else {
    return NextResponse.json({ success: false, error: 'Send action "auto" or "clear", or a submissionId and shortlisted.' }, { status: 400 });
  }

  const shortlist = (await listSubmissions(hackathon.id)).filter((s) => s.shortlisted).map((s) => s.id);
  return NextResponse.json({ success: true, shortlist });
}

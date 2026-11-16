import { NextResponse } from 'next/server';
import { getHackathonById, updateHackathonMode } from '@/lib/hackathons';
import { getSessionUser, isOrganizer } from '@/lib/session';
import { clamp, type JudgePersona } from '@/lib/open-innovation/types';

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const hackathon = await getHackathonById(id);
  if (!hackathon) return NextResponse.json({ success: false, error: 'Hackathon not found.' }, { status: 404 });
  return NextResponse.json({ success: true, hackathon });
}

/** Change the mode, judge personas and weights, or the arena ratio. Organizers only. */
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!isOrganizer(user)) {
    return NextResponse.json({ success: false, error: 'Only organizers can change hackathon settings.' }, { status: 403 });
  }
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const mode = body.mode === 'open-innovation' || body.mode === 'single-problem' ? body.mode : undefined;

  let config: unknown;
  if (body.config) {
    const judges = Array.isArray(body.config.judges) ? (body.config.judges as JudgePersona[]) : [];
    if (judges.length < 1 || judges.length > 8) {
      return NextResponse.json({ success: false, error: 'Use between 1 and 8 judges.' }, { status: 400 });
    }
    const ids = new Set<string>();
    for (const j of judges) {
      if (!j?.id || !/^[a-z0-9-]{2,32}$/.test(String(j.id)) || ids.has(String(j.id))) {
        return NextResponse.json({ success: false, error: 'Each judge needs a unique id (a-z, 0-9, dashes).' }, { status: 400 });
      }
      ids.add(String(j.id));
      if (!String(j.name ?? '').trim()) {
        return NextResponse.json({ success: false, error: 'Each judge needs a name.' }, { status: 400 });
      }
    }
    if (judges.reduce((n, j) => n + clamp(Number(j.weight) || 0, 0, 100), 0) <= 0) {
      return NextResponse.json({ success: false, error: 'At least one judge needs a weight above zero.' }, { status: 400 });
    }
    config = {
      judges: judges.map((j) => ({
        id: String(j.id),
        name: String(j.name).trim().slice(0, 60),
        focus: String(j.focus ?? '').trim().slice(0, 400),
        criteria: (Array.isArray(j.criteria) ? j.criteria : []).map((c) => String(c).trim().slice(0, 60)).filter(Boolean).slice(0, 6),
        weight: clamp(Number(j.weight) || 0, 0, 100),
      })),
      arena: { judgeWeight: clamp(Number(body.config.arena?.judgeWeight ?? 70), 0, 100) },
    };
  }

  const updated = await updateHackathonMode(id, { mode, config });
  if (!updated) return NextResponse.json({ success: false, error: 'Hackathon not found.' }, { status: 404 });
  return NextResponse.json({ success: true, hackathon: updated });
}

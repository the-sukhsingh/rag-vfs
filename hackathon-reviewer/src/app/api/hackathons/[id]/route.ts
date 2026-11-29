import { NextResponse } from 'next/server';
import { getHackathonById, updateHackathon } from '@/lib/hackathons';
import { hasMatches } from '@/lib/open-innovation/arena';
import { canManageHackathon, getSessionUser } from '@/lib/session';
import { clamp, type JudgePersona } from '@/lib/open-innovation/types';
import type { HackathonStatus } from '@/lib/hackathon-types';

export const dynamic = 'force-dynamic';

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const hackathon = await getHackathonById(id);
  if (!hackathon) return NextResponse.json({ success: false, error: 'Hackathon not found.' }, { status: 404 });
  const canManage = await canManageHackathon(await getSessionUser(), hackathon.id);
  return NextResponse.json({ success: true, hackathon: { ...hackathon, canManage } });
}

/** Edit details, status, the judge panel or the arena ratio. Organizers of this hackathon only. */
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const hackathon = await getHackathonById(id);
  if (!hackathon) return NextResponse.json({ success: false, error: 'Hackathon not found.' }, { status: 404 });
  if (!(await canManageHackathon(await getSessionUser(), hackathon.id))) {
    return NextResponse.json({ success: false, error: 'Only this hackathon’s organizers can change it.' }, { status: 403 });
  }

  const body = await req.json().catch(() => ({}));
  const patch: Parameters<typeof updateHackathon>[1] = {};

  if (body.name !== undefined) {
    if (typeof body.name !== 'string' || !body.name.trim()) {
      return NextResponse.json({ success: false, error: 'The name cannot be empty.' }, { status: 400 });
    }
    patch.name = body.name;
  }
  if (typeof body.description === 'string') patch.description = body.description;
  if (body.status !== undefined) {
    if (!['active', 'upcoming', 'completed'].includes(body.status)) {
      return NextResponse.json({ success: false, error: 'Unknown status.' }, { status: 400 });
    }
    patch.status = body.status as HackathonStatus;
  }
  if (body.submissionDeadline !== undefined) {
    if (body.submissionDeadline === null || body.submissionDeadline === '') {
      patch.submissionDeadline = null;
    } else {
      const ms = Date.parse(String(body.submissionDeadline));
      if (!Number.isFinite(ms)) {
        return NextResponse.json({ success: false, error: 'That deadline is not a valid date and time.' }, { status: 400 });
      }
      patch.submissionDeadline = new Date(ms).toISOString();
    }
  }

  if (body.config) {
    const judges = Array.isArray(body.config.judges) ? (body.config.judges as JudgePersona[]) : [];
    const maxJudges = hackathon.quota.maxJudges;
    if (judges.length < 1 || judges.length > maxJudges) {
      return NextResponse.json(
        {
          success: false,
          error: `Your ${hackathon.quota.planName} plan supports between 1 and ${maxJudges} judges.`,
        },
        { status: 400 },
      );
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
    const mode = body.config.mode === 'shortlist' ? 'shortlist' : 'arena';
    if (mode !== hackathon.config.mode && (await hasMatches(hackathon.id))) {
      return NextResponse.json(
        { success: false, error: 'The arena already has matches, so the judging mode can no longer change.' },
        { status: 409 },
      );
    }
    patch.config = {
      mode,
      requireRepoProof: body.config.requireRepoProof === true,
      shortlist: { size: Math.round(clamp(Number(body.config.shortlist?.size ?? 10), 1, 100)) },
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

  const updated = await updateHackathon(hackathon.id, patch);
  return NextResponse.json({ success: true, hackathon: { ...updated, canManage: true } });
}

import { NextResponse } from 'next/server';
import { getAllHackathons, createHackathon } from '@/lib/hackathons';
import { getAllEvaluations } from '@/lib/db';

export async function GET() {
  try {
    const [hackathons, evaluations] = await Promise.all([
      getAllHackathons(),
      getAllEvaluations(),
    ]);

    // Attach real contender count per hackathon
    const enriched = hackathons.map((h) => {
      const count = evaluations.filter(
        (e) => (e.hackathonId || 'kiroween-grand-final') === h.id
      ).length;
      return {
        ...h,
        contendersCount: count,
      };
    });

    return NextResponse.json({ success: true, hackathons: enriched });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, description, mode } = body;

    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: 'Hackathon name is required' },
        { status: 400 }
      );
    }

    const created = await createHackathon({ name, description, mode: mode === 'open-innovation' ? 'open-innovation' : 'single-problem' });
    return NextResponse.json({ success: true, hackathon: created });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}


import { NextResponse } from 'next/server';
import { getAllEvaluations, saveEvaluation, clearAllEvaluations } from '@/lib/db';
import { evaluateRepository } from '@/lib/reviewer-engine';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const hackathonId = searchParams.get('hackathonId') || undefined;
    const list = await getAllEvaluations(hackathonId);
    return NextResponse.json({ success: true, evaluations: list });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    await clearAllEvaluations();
    return NextResponse.json({ success: true, message: 'All evaluations cleared' });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { repoKey, repoUrl, customFiles, name, author, description, hackathonId } = body;

    const evaluation = await evaluateRepository(repoKey || 'custom-repo', customFiles, {
      name: name || repoKey || 'Evaluated Project',
      author: author || 'Hackathon Contender',
      repoUrl: repoUrl || `https://github.com/${author || 'user'}/${repoKey || 'project'}`,
    });

    if (hackathonId) {
      evaluation.hackathonId = hackathonId;
    }

    await saveEvaluation(evaluation);

    return NextResponse.json({ success: true, evaluation });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}


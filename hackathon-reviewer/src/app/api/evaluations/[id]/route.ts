import { NextResponse } from 'next/server';
import { getEvaluationById } from '@/lib/db';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const item = await getEvaluationById(id);
    if (!item) {
      return NextResponse.json({ success: false, error: 'Evaluation not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, evaluation: item });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}


import { NextResponse } from 'next/server';
import { resetDemoData } from '@/lib/demo-data';

export const dynamic = 'force-dynamic';

/**
 * Put the demo hackathons back to their original state. Local development only:
 * in production the demo is shared, so nobody may wipe it.
 */
export async function POST() {
  if (process.env.NODE_ENV === 'production') {
    return NextResponse.json({ success: false, error: 'Not available in production.' }, { status: 404 });
  }
  try {
    await resetDemoData();
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ success: false, error: (err as Error).message }, { status: 500 });
  }
}

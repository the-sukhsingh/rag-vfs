import { NextResponse } from 'next/server';
import { getDodoClient } from '@/lib/dodo';
import { listHackathonPayments } from '@/lib/open-innovation/billing';
import { canManageHackathon, getSessionUser } from '@/lib/session';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const hackathonId = new URL(req.url).searchParams.get('hackathonId')?.trim();
  if (!hackathonId) {
    return NextResponse.json({ success: false, error: 'hackathonId is required' }, { status: 400 });
  }
  const user = await getSessionUser();
  if (!(await canManageHackathon(user, hackathonId))) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 403 });
  }

  const payments = await listHackathonPayments(hackathonId);
  const { hasApiKey, hasWebhookKey, environment } = getDodoClient();
  return NextResponse.json({
    success: true,
    payments,
    dodo: {
      configured: hasApiKey && hasWebhookKey,
      environment,
    },
  });
}

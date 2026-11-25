'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowLeft, CheckCircle2, Loader2, ShieldAlert } from 'lucide-react';
import { ColoredButton } from '@/components/ui/colored-button';
import type { Hackathon } from '@/lib/hackathon-types';
import type { BillingPaymentRecord } from '@/lib/open-innovation/billing';

function CheckoutSuccessBody() {
  const search = useSearchParams();
  const hackathonId = search.get('hackathonId') ?? '';
  const ref = search.get('ref') ?? '';
  const statusParam = search.get('status') ?? '';

  const [hackathon, setHackathon] = useState<Hackathon | null>(null);
  const [payment, setPayment] = useState<BillingPaymentRecord | null>(null);
  const [timedOut, setTimedOut] = useState(false);

  const failedHint = statusParam === 'failed' || statusParam === 'cancelled';

  useEffect(() => {
    if (!hackathonId) return;
    let cancelled = false;
    let attempts = 0;

    const check = async () => {
      attempts++;
      try {
        const [hRes, pRes] = await Promise.all([
          fetch(`/api/hackathons/${encodeURIComponent(hackathonId)}`),
          fetch(`/api/billing/history?hackathonId=${encodeURIComponent(hackathonId)}`),
        ]);
        const hData = await hRes.json();
        const pData = await pRes.json();
        if (cancelled) return;
        if (hData.success) setHackathon(hData.hackathon);
        if (pData.success && Array.isArray(pData.payments)) {
          const match = (ref ? pData.payments.find((p: BillingPaymentRecord) => p.id === ref) : null) ?? pData.payments[0] ?? null;
          setPayment(match);
          if (match?.status === 'succeeded' || match?.status === 'failed' || match?.status === 'cancelled') {
            return;
          }
        }
      } catch {}
      if (attempts >= 12) {
        if (!cancelled) setTimedOut(true);
        return;
      }
      if (!cancelled) setTimeout(check, 2000);
    };

    check();
    return () => {
      cancelled = true;
    };
  }, [hackathonId, ref]);

  const confirmed = payment?.status === 'succeeded';
  const failed = payment?.status === 'failed' || payment?.status === 'cancelled' || failedHint;

  return (
    <div className="max-w-lg w-full mx-auto px-4 pt-36 pb-24 font-sans space-y-6">
      <Link
        href={hackathonId ? `/organize/${hackathonId}#billing` : '/organize'}
        className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-3.5" aria-hidden />
        Back to organizer console
      </Link>

      <div className="rounded-2xl border border-border/80 bg-card p-7 space-y-5">
        {confirmed ? (
          <>
            <div className="size-10 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 grid place-items-center">
              <CheckCircle2 className="size-5" aria-hidden />
            </div>
            <div className="space-y-1.5">
              <h1 className="text-2xl font-extrabold tracking-tight text-foreground">Payment confirmed</h1>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {hackathon ? (
                  <>
                    <strong className="text-foreground">{hackathon.name}</strong> is now on the{' '}
                    <strong className="text-foreground">{hackathon.quota.planName}</strong> pass with{' '}
                    <strong className="text-foreground tabular-nums">{hackathon.quota.limit}</strong> total project reviews (
                    <span className="tabular-nums">{hackathon.quota.remaining}</span> remaining).
                  </>
                ) : (
                  'Your hackathon pass has been updated.'
                )}
              </p>
            </div>
          </>
        ) : failed ? (
          <>
            <div className="size-10 rounded-full bg-destructive/10 text-destructive grid place-items-center">
              <ShieldAlert className="size-5" aria-hidden />
            </div>
            <div className="space-y-1.5">
              <h1 className="text-2xl font-extrabold tracking-tight text-foreground">Payment was not completed</h1>
              <p className="text-sm text-muted-foreground leading-relaxed">
                No charges were applied to your hackathon pass. You can return to the billing tab and try again anytime.
              </p>
            </div>
          </>
        ) : (
          <>
            <div className="size-10 rounded-full bg-[#1E66F5]/10 text-[#1E66F5] dark:text-blue-400 grid place-items-center">
              <Loader2 className="size-5 animate-spin" aria-hidden />
            </div>
            <div className="space-y-1.5">
              <h1 className="text-2xl font-extrabold tracking-tight text-foreground">Confirming your payment</h1>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {timedOut
                  ? 'Still waiting for Dodo Payments webhook confirmation. Once it arrives, your hackathon pass updates automatically.'
                  : 'Waiting for Dodo Payments webhook confirmation before unlocking your hackathon credits.'}
              </p>
            </div>
          </>
        )}

        <div className="pt-2 flex flex-wrap gap-3">
          <Link href={hackathonId ? `/organize/${hackathonId}#billing` : '/organize'}>
            <ColoredButton color="blue" size="lg">
              <span>Open hackathon billing</span>
            </ColoredButton>
          </Link>
          {hackathonId && (
            <Link href={`/organize/${hackathonId}`}>
              <ColoredButton color="neutral" size="lg">
                <span>View submissions</span>
              </ColoredButton>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-lg mx-auto px-4 pt-36 text-center text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin inline mr-2" aria-hidden />
          Loading payment status
        </div>
      }
    >
      <CheckoutSuccessBody />
    </Suspense>
  );
}

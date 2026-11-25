'use client';

import { useEffect, useState } from 'react';
import { ArrowUpRight, Loader2, Minus, Plus } from 'lucide-react';
import { ColoredButton } from '@/components/ui/colored-button';
import { Morph } from '@/components/ui/morph';
import type { Hackathon } from '@/lib/hackathon-types';
import type { BillingPaymentRecord } from '@/lib/open-innovation/billing';
import { PAID_PLANS, TOP_UP_PACK, type PlanId } from '@/lib/open-innovation/plans';

const RANK: Record<PlanId, number> = { sandbox: 0, starter: 1, event: 2, scale: 3 };
const EASE = '[transition-timing-function:cubic-bezier(0.23,1,0.32,1)]';

function formatAmount(cents: number | null, currency: string | null) {
  if (cents == null) return '–';
  const cur = (currency || 'USD').toUpperCase();
  const dollars = (cents / 100).toFixed(2).replace(/\.00$/, '');
  return cur === 'USD' ? `$${dollars}` : `${dollars} ${cur}`;
}

const PAY_STATUS: Record<string, { label: string; tone: string }> = {
  succeeded: { label: 'Paid', tone: 'text-emerald-700 dark:text-emerald-400 bg-emerald-500/10' },
  pending: { label: 'Pending', tone: 'text-amber-700 dark:text-amber-400 bg-amber-500/10' },
  failed: { label: 'Failed', tone: 'text-destructive bg-destructive/10' },
  cancelled: { label: 'Cancelled', tone: 'text-muted-foreground bg-muted' },
  refunded: { label: 'Refunded', tone: 'text-muted-foreground bg-muted' },
  disputed: { label: 'Disputed', tone: 'text-destructive bg-destructive/10' },
};

export function BillingPanel({ hackathon }: { hackathon: Hackathon }) {
  const [payments, setPayments] = useState<BillingPaymentRecord[]>([]);
  const [dodoConfigured, setDodoConfigured] = useState(true);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [packs, setPacks] = useState(1);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/billing/history?hackathonId=${encodeURIComponent(hackathon.id)}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.success) {
          setPayments(d.payments ?? []);
          if (d.dodo) setDodoConfigured(!!d.dodo.configured);
        }
      })
      .catch(() => {})
      .finally(() => setLoadingHistory(false));
  }, [hackathon.id]);

  const startCheckout = async (
    payload: { kind: 'plan'; planId: Exclude<PlanId, 'sandbox'> } | { kind: 'topup'; quantity: number },
  ) => {
    const key = payload.kind === 'plan' ? `plan:${payload.planId}` : 'topup';
    setBusyKey(key);
    setError(null);
    try {
      const res = await fetch('/api/billing/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ hackathonId: hackathon.id, ...payload }),
      });
      const data = await res.json();
      if (!res.ok || !data.success || !data.checkoutUrl) {
        throw new Error(data.error || 'Could not start checkout.');
      }
      window.location.href = data.checkoutUrl;
    } catch (err) {
      setError((err as Error).message || 'Could not start checkout.');
      setBusyKey(null);
    }
  };

  const pct = hackathon.quota.limit > 0 ? Math.min(100, Math.round((hackathon.quota.used / hackathon.quota.limit) * 100)) : 100;
  const upgradeOptions = PAID_PLANS.filter((p) => RANK[p.id] > RANK[hackathon.planId]);
  const addedReviews = packs * TOP_UP_PACK.submissions;
  const topUpCost = packs * TOP_UP_PACK.priceUsd;

  return (
    <div className="space-y-6">
      {/* Current pass & quota bar */}
      <section className="rounded-xl border border-border/70 bg-card p-5 space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-foreground">{hackathon.quota.planName} pass</h2>
              <span className="h-5 px-2 inline-flex items-center rounded-md bg-muted text-[11px] font-medium text-muted-foreground">
                Single hackathon
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              {hackathon.quota.maxFactCheckClaims} claims/project · {hackathon.quota.maxRerunsPerSubmission} re-review
              {hackathon.quota.maxRerunsPerSubmission === 1 ? '' : 's'}/project · up to {hackathon.quota.maxJudges} judges
            </p>
          </div>

          <div className="text-right tabular-nums">
            <Morph as="div" className="text-xl font-bold tracking-tight text-foreground">
              {`${hackathon.quota.remaining} left`}
            </Morph>
            <div className="text-xs text-muted-foreground">
              {hackathon.quota.used} of {hackathon.quota.limit} reviews used
              {hackathon.quota.extraSubmissions > 0 ? ` · +${hackathon.quota.extraSubmissions} topped up` : ''}
            </div>
          </div>
        </div>

        <div className="h-2 w-full rounded-full bg-foreground/10 overflow-hidden">
          <div
            className={`h-full rounded-full transition-[width] duration-300 ${EASE} ${
              hackathon.quota.remaining === 0 ? 'bg-destructive' : 'bg-[#1E66F5]'
            }`}
            style={{ width: `${pct}%` }}
          />
        </div>

        {!dodoConfigured && (
          <p className="text-xs text-amber-700 dark:text-amber-400">
            Checkout requires <code className="font-mono">DODO_PAYMENTS_API_KEY</code>,{' '}
            <code className="font-mono">DODO_PAYMENTS_WEBHOOK_KEY</code>, and product IDs in{' '}
            <code className="font-mono">.env.local</code>.
          </p>
        )}

        {error && (
          <p role="alert" className="text-xs text-destructive">
            {error}
          </p>
        )}
      </section>

      {/* Top-up & upgrades in one clean hairline list */}
      <section className="rounded-xl border border-border/70 bg-card overflow-hidden">
        <header className="px-5 pt-4 pb-3 border-b border-border/60">
          <h3 className="text-sm font-semibold text-foreground">Add capacity</h3>
          <p className="text-xs text-muted-foreground">
            Top up extra projects or move {hackathon.name} to a higher tier.
          </p>
        </header>

        <div className="divide-y divide-border/60">
          {/* Top-up row */}
          <div className="px-5 py-4 flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0 space-y-0.5">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-foreground">Extra review pack</span>
                <span className="text-xs font-mono text-muted-foreground tabular-nums">
                  ${TOP_UP_PACK.priceUsd} / +{TOP_UP_PACK.submissions}
                </span>
              </div>
              <p className="text-xs text-muted-foreground">
                {hackathon.planId === 'sandbox'
                  ? 'Available once this hackathon is on Starter, Event, or Scale.'
                  : `Adds ${addedReviews} project reviews immediately after checkout.`}
              </p>
            </div>

            {hackathon.planId !== 'sandbox' && (
              <div className="flex items-center gap-2.5 shrink-0">
                <div className="inline-flex items-center h-8 rounded-full border border-border/70 bg-background px-1">
                  <button
                    type="button"
                    aria-label="Decrease top-up packs"
                    disabled={packs <= 1 || busyKey !== null}
                    onClick={() => setPacks((p) => Math.max(1, p - 1))}
                    className="size-6 grid place-items-center rounded-full text-muted-foreground hover:text-foreground hover:bg-muted/60 disabled:opacity-35 transition-colors"
                  >
                    <Minus className="size-3" aria-hidden />
                  </button>
                  <span className="px-2.5 text-xs font-mono font-medium text-foreground tabular-nums">
                    +{addedReviews}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase top-up packs"
                    disabled={packs >= 20 || busyKey !== null}
                    onClick={() => setPacks((p) => Math.min(20, p + 1))}
                    className="size-6 grid place-items-center rounded-full text-muted-foreground hover:text-foreground hover:bg-muted/60 disabled:opacity-35 transition-colors"
                  >
                    <Plus className="size-3" aria-hidden />
                  </button>
                </div>

                <ColoredButton
                  type="button"
                  color="blue"
                  size="lg"
                  className="h-8 px-4 text-xs"
                  disabled={busyKey !== null}
                  onClick={() => startCheckout({ kind: 'topup', quantity: packs })}
                >
                  {busyKey === 'topup' ? (
                    <Loader2 className="size-3.5 animate-spin" aria-hidden />
                  ) : (
                    <span>Top up · ${topUpCost}</span>
                  )}
                </ColoredButton>
              </div>
            )}
          </div>

          {/* Plan upgrade rows */}
          {upgradeOptions.map((plan) => {
            const loadingThis = busyKey === `plan:${plan.id}`;
            return (
              <div key={plan.id} className="px-5 py-4 flex flex-wrap items-center justify-between gap-4 hover:bg-muted/20 transition-colors">
                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-foreground">{plan.name} pass</span>
                    {plan.recommended && (
                      <span className="h-5 px-2 inline-flex items-center rounded-full bg-[#1E66F5]/10 text-[11px] font-medium text-[#1E66F5] dark:text-blue-400">
                        Recommended
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground tabular-nums">
                    {plan.includedSubmissions} projects · {plan.maxFactCheckClaims} claims/project ·{' '}
                    {plan.maxRerunsPerSubmission} re-review{plan.maxRerunsPerSubmission === 1 ? '' : 's'} · up to{' '}
                    {plan.maxJudges} judges
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-sm font-mono font-semibold text-foreground tabular-nums">${plan.priceUsd}</span>
                  <ColoredButton
                    type="button"
                    color={plan.recommended ? 'blue' : 'neutral'}
                    size="lg"
                    className="h-8 px-3.5 text-xs"
                    disabled={busyKey !== null}
                    onClick={() => startCheckout({ kind: 'plan', planId: plan.id as Exclude<PlanId, 'sandbox'> })}
                  >
                    {loadingThis ? (
                      <Loader2 className="size-3.5 animate-spin" aria-hidden />
                    ) : (
                      <>
                        <span>Upgrade</span>
                        <ArrowUpRight className="size-3.5" aria-hidden />
                      </>
                    )}
                  </ColoredButton>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Payment history */}
      <section className="rounded-xl border border-border/70 bg-card overflow-hidden">
        <header className="px-5 py-3 border-b border-border/60 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-foreground">Payments</h3>
          <span className="text-xs text-muted-foreground tabular-nums">{payments.length}</span>
        </header>
        {loadingHistory ? (
          <div className="px-5 py-4 text-xs text-muted-foreground">Loading…</div>
        ) : payments.length === 0 ? (
          <div className="px-5 py-4 text-xs text-muted-foreground">No payments recorded for this hackathon yet.</div>
        ) : (
          <div className="divide-y divide-border/50">
            {payments.map((p) => {
              const st = PAY_STATUS[p.status] ?? { label: p.status, tone: 'bg-muted text-muted-foreground' };
              const itemLabel =
                p.kind === 'topup'
                  ? `Extra review pack (+${p.quantity * TOP_UP_PACK.submissions})`
                  : `${(p.planId || 'event').replace(/^\w/, (c) => c.toUpperCase())} pass`;
              return (
                <div key={p.id} className="px-5 py-3 flex items-center justify-between gap-4 text-xs">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="font-medium text-foreground truncate">{itemLabel}</span>
                    <span className={`inline-flex h-5 px-2 items-center rounded-full text-[11px] font-medium ${st.tone}`}>
                      {st.label}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 shrink-0 tabular-nums">
                    <span className="font-mono font-medium text-foreground">{formatAmount(p.amountCents, p.currency)}</span>
                    <span className="text-muted-foreground">{new Date(p.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

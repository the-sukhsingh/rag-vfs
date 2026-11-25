'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2, CreditCard, Loader2, Plus, Sparkles } from 'lucide-react';
import { ColoredButton } from '@/components/ui/colored-button';
import type { Hackathon } from '@/lib/hackathon-types';
import type { BillingPaymentRecord } from '@/lib/open-innovation/billing';
import { PAID_PLANS, TOP_UP_PACK, type PlanId } from '@/lib/open-innovation/plans';

const RANK: Record<PlanId, number> = { sandbox: 0, starter: 1, event: 2, scale: 3 };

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
  const [dodoEnv, setDodoEnv] = useState<'test_mode' | 'live_mode'>('test_mode');
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [topUpQty, setTopUpQty] = useState(1);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/billing/history?hackathonId=${encodeURIComponent(hackathon.id)}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.success) {
          setPayments(d.payments ?? []);
          if (d.dodo) {
            setDodoConfigured(!!d.dodo.configured);
            setDodoEnv(d.dodo.environment === 'live_mode' ? 'live_mode' : 'test_mode');
          }
        }
      })
      .catch(() => {})
      .finally(() => setLoadingHistory(false));
  }, [hackathon.id]);

  const startCheckout = async (payload: { kind: 'plan'; planId: Exclude<PlanId, 'sandbox'> } | { kind: 'topup'; quantity: number }) => {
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
        throw new Error(data.error || 'Could not start Dodo Payments checkout.');
      }
      window.location.href = data.checkoutUrl;
    } catch (err) {
      setError((err as Error).message || 'Could not start checkout.');
      setBusyKey(null);
    }
  };

  const pct = hackathon.quota.limit > 0 ? Math.min(100, Math.round((hackathon.quota.used / hackathon.quota.limit) * 100)) : 100;
  const upgradeOptions = PAID_PLANS.filter((p) => RANK[p.id] > RANK[hackathon.planId]);

  return (
    <div className="space-y-6">
      {/* Current pass & review quota */}
      <section className="rounded-xl border border-border/70 bg-card p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-foreground">Current pass: {hackathon.quota.planName}</h2>
              <span className="h-5 px-2 inline-flex items-center rounded-full bg-[#1E66F5]/10 text-[11px] font-medium text-[#1E66F5] dark:text-blue-400">
                This hackathon only
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              Up to {hackathon.quota.maxFactCheckClaims} verified claims/project · {hackathon.quota.maxRerunsPerSubmission} re-review
              {hackathon.quota.maxRerunsPerSubmission === 1 ? '' : 's'}/project · up to {hackathon.quota.maxJudges} judges
            </p>
          </div>
          <div className="text-right tabular-nums">
            <div className="text-xl font-extrabold text-foreground">
              {hackathon.quota.remaining} <span className="text-xs font-normal text-muted-foreground">remaining</span>
            </div>
            <div className="text-xs text-muted-foreground">
              {hackathon.quota.used} of {hackathon.quota.limit} reviews used
              {hackathon.quota.extraSubmissions > 0 ? ` (includes +${hackathon.quota.extraSubmissions} top-up)` : ''}
            </div>
          </div>
        </div>

        <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
          <div
            className={`h-full rounded-full transition-[width] duration-300 ${
              hackathon.quota.remaining === 0 ? 'bg-destructive' : 'bg-[#1E66F5]'
            }`}
            style={{ width: `${pct}%` }}
          />
        </div>

        {!dodoConfigured && (
          <p className="text-xs text-amber-700 dark:text-amber-400 bg-amber-500/10 border border-amber-500/20 rounded-lg px-3 py-2">
            Dodo Payments checkout is in setup mode ({dodoEnv}). Set <code className="font-mono">DODO_PAYMENTS_API_KEY</code>,{' '}
            <code className="font-mono">DODO_PAYMENTS_WEBHOOK_KEY</code>, and product IDs in <code className="font-mono">.env.local</code> to accept payments.
          </p>
        )}

        {error && (
          <p role="alert" className="text-xs text-destructive bg-destructive/10 border border-destructive/20 rounded-lg px-3 py-2">
            {error}
          </p>
        )}
      </section>

      {/* Top-up packs */}
      <section className="rounded-xl border border-border/70 bg-card p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-foreground">Top up this hackathon</h3>
            <p className="text-xs text-muted-foreground">
              Need more submissions mid-event? Add +{TOP_UP_PACK.submissions} AI-reviewed projects per pack (${TOP_UP_PACK.priceUsd}/pack).
            </p>
          </div>
          {hackathon.planId === 'sandbox' ? (
            <span className="text-xs text-muted-foreground">Available after upgrading from Sandbox</span>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-1 rounded-full border border-border/70 p-0.5 bg-background">
                {[1, 2, 4].map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => setTopUpQty(q)}
                    className={`h-7 px-2.5 rounded-full text-xs font-medium tabular-nums transition-colors ${
                      topUpQty === q ? 'bg-[#1E66F5] text-white' : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    +{q * TOP_UP_PACK.submissions}
                  </button>
                ))}
              </div>
              <ColoredButton
                type="button"
                color="blue"
                size="lg"
                className="h-9"
                disabled={busyKey !== null}
                onClick={() => startCheckout({ kind: 'topup', quantity: topUpQty })}
              >
                {busyKey === 'topup' ? (
                  <Loader2 className="size-3.5 animate-spin" aria-hidden />
                ) : (
                  <Plus className="size-3.5" aria-hidden />
                )}
                <span>Add +{topUpQty * TOP_UP_PACK.submissions} reviews (${topUpQty * TOP_UP_PACK.priceUsd})</span>
              </ColoredButton>
            </div>
          )}
        </div>
      </section>

      {/* Upgrade options */}
      {upgradeOptions.length > 0 && (
        <section className="space-y-3">
          <h3 className="text-sm font-semibold text-foreground">Upgrade this hackathon</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {upgradeOptions.map((plan) => (
              <div
                key={plan.id}
                className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 ${
                  plan.recommended ? 'border-[#1E66F5]/60 bg-[#1E66F5]/[0.03]' : 'border-border/70 bg-card'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-foreground">{plan.name}</span>
                    <span className="font-mono text-lg font-extrabold text-foreground tabular-nums">${plan.priceUsd}</span>
                  </div>
                  <ul className="space-y-1.5 text-xs text-muted-foreground">
                    {plan.features.slice(0, 4).map((f) => (
                      <li key={f} className="flex items-start gap-2">
                        <CheckCircle2 className="size-3.5 mt-0.5 shrink-0 text-[#1E66F5] dark:text-blue-400" aria-hidden />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <ColoredButton
                  type="button"
                  color={plan.recommended ? 'blue' : 'neutral'}
                  size="lg"
                  className="w-full text-xs font-semibold"
                  disabled={busyKey !== null}
                  onClick={() => startCheckout({ kind: 'plan', planId: plan.id as Exclude<PlanId, 'sandbox'> })}
                >
                  {busyKey === `plan:${plan.id}` ? (
                    <Loader2 className="size-3.5 animate-spin" aria-hidden />
                  ) : (
                    <Sparkles className="size-3.5" aria-hidden />
                  )}
                  <span>Upgrade to {plan.name} · ${plan.priceUsd}</span>
                </ColoredButton>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Payment history */}
      <section className="rounded-xl border border-border/70 bg-card overflow-hidden">
        <header className="px-4 py-3 border-b border-border/60 flex items-center gap-2">
          <CreditCard className="size-4 text-muted-foreground" aria-hidden />
          <h3 className="text-sm font-semibold text-foreground">Payment history</h3>
        </header>
        {loadingHistory ? (
          <div className="px-4 py-6 text-xs text-muted-foreground">Loading payments…</div>
        ) : payments.length === 0 ? (
          <div className="px-4 py-6 text-xs text-muted-foreground">No payments recorded for this hackathon yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="border-b border-border/60 text-muted-foreground">
                <tr>
                  <th className="py-2.5 pl-4 font-medium">Item</th>
                  <th className="py-2.5 font-medium">Status</th>
                  <th className="py-2.5 font-medium text-right">Amount</th>
                  <th className="py-2.5 pr-4 font-medium text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {payments.map((p) => {
                  const st = PAY_STATUS[p.status] ?? { label: p.status, tone: 'bg-muted text-muted-foreground' };
                  const itemLabel =
                    p.kind === 'topup'
                      ? `Top-up (+${p.quantity * TOP_UP_PACK.submissions} reviews)`
                      : `${(p.planId || 'event').replace(/^\w/, (c) => c.toUpperCase())} pass`;
                  return (
                    <tr key={p.id}>
                      <td className="py-2.5 pl-4 font-medium text-foreground">{itemLabel}</td>
                      <td className="py-2.5">
                        <span className={`inline-flex h-5 px-2 items-center rounded-full text-[11px] font-medium ${st.tone}`}>
                          {st.label}
                        </span>
                      </td>
                      <td className="py-2.5 text-right font-mono tabular-nums text-foreground">
                        {formatAmount(p.amountCents, p.currency)}
                      </td>
                      <td className="py-2.5 pr-4 text-right text-muted-foreground tabular-nums">
                        {new Date(p.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

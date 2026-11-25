'use client';

import { useEffect, useState } from 'react';
import { Loader2, Plus, Sparkles } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ColoredButton } from '@/components/ui/colored-button';
import type { Hackathon } from '@/lib/hackathon-types';
import { PLANS, TOP_UP_PACK, type PlanId } from '@/lib/open-innovation/plans';

export type CheckoutTarget =
  | { kind: 'plan'; planId: Exclude<PlanId, 'sandbox'> }
  | { kind: 'topup' };

interface ManagedHackathon extends Hackathon {
  canManage?: boolean;
}

const RANK: Record<PlanId, number> = { sandbox: 0, starter: 1, event: 2, scale: 3 };

export function PlanCheckoutDialog({
  target,
  onClose,
}: {
  target: CheckoutTarget | null;
  onClose: () => void;
}) {
  const [hackathons, setHackathons] = useState<ManagedHackathon[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedId, setSelectedId] = useState<string>('');
  const [creatingNew, setCreatingNew] = useState(false);
  const [newName, setNewName] = useState('');
  const [newBrief, setNewBrief] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!target) return;
    setError(null);
    setQuantity(1);
    setCreatingNew(false);
    setNewName('');
    setNewBrief('');
    setLoading(true);
    fetch('/api/hackathons')
      .then((r) => r.json())
      .then((d) => {
        if (!d.success || !Array.isArray(d.hackathons)) return;
        const mine = (d.hackathons as ManagedHackathon[]).filter((h) => h.canManage);
        setHackathons(mine);
        const eligible = mine.find((h) =>
          target.kind === 'plan' ? RANK[target.planId] > RANK[h.planId] : h.planId !== 'sandbox',
        );
        setSelectedId(eligible?.id ?? mine[0]?.id ?? '');
        if (mine.length === 0 && target.kind === 'plan') setCreatingNew(true);
      })
      .catch(() => setError('Could not load your hackathons.'))
      .finally(() => setLoading(false));
  }, [target]);

  const startCheckout = async () => {
    if (!target) return;
    setError(null);
    setBusy(true);
    try {
      let hackathonId = selectedId;
      if (creatingNew) {
        if (!newName.trim()) {
          setError('Enter a name for your new hackathon.');
          setBusy(false);
          return;
        }
        const createRes = await fetch('/api/hackathons', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: newName.trim(), description: newBrief.trim() }),
        });
        const createData = await createRes.json();
        if (!createRes.ok || !createData.success) {
          throw new Error(createData.error || 'Could not create hackathon.');
        }
        hackathonId = createData.hackathon.id;
      }

      if (!hackathonId) {
        setError('Select a hackathon first.');
        setBusy(false);
        return;
      }

      const res = await fetch('/api/billing/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          target.kind === 'plan'
            ? { hackathonId, kind: 'plan', planId: target.planId }
            : { hackathonId, kind: 'topup', quantity },
        ),
      });
      const data = await res.json();
      if (!res.ok || !data.success || !data.checkoutUrl) {
        throw new Error(data.error || 'Could not start Dodo Payments checkout.');
      }
      window.location.href = data.checkoutUrl;
    } catch (err) {
      setError((err as Error).message || 'Checkout failed.');
      setBusy(false);
    }
  };

  if (!target) return null;

  const isPlan = target.kind === 'plan';
  const plan = isPlan ? PLANS[target.planId] : null;
  const totalUsd = isPlan ? plan!.priceUsd : TOP_UP_PACK.priceUsd * quantity;

  return (
    <Dialog open={!!target} onOpenChange={(open) => !open && !busy && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isPlan ? `Apply ${plan!.name} pass ($${plan!.priceUsd})` : 'Top up hackathon reviews'}
          </DialogTitle>
          <DialogDescription>
            {isPlan
              ? `Each pass covers one hackathon (up to ${plan!.includedSubmissions} AI-reviewed projects). Choose which hackathon to upgrade.`
              : `Add +${TOP_UP_PACK.submissions} AI-reviewed projects per pack ($${TOP_UP_PACK.priceUsd}/pack) to an existing paid hackathon.`}
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="py-8 text-center text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin inline mr-2" aria-hidden />
            Loading your hackathons
          </div>
        ) : (
          <div className="space-y-4">
            {!creatingNew && hackathons.length > 0 && (
              <div className="space-y-2">
                <span className="block text-xs font-medium text-muted-foreground">Select hackathon</span>
                <div className="max-h-56 overflow-y-auto space-y-2 pr-1">
                  {hackathons.map((h) => {
                    const ineligible = isPlan
                      ? RANK[target.planId] <= RANK[h.planId]
                      : h.planId === 'sandbox';
                    const reason = isPlan
                      ? `Already on ${h.quota.planName}`
                      : 'Upgrade from Sandbox first';
                    const active = selectedId === h.id;
                    return (
                      <button
                        key={h.id}
                        type="button"
                        disabled={ineligible}
                        onClick={() => setSelectedId(h.id)}
                        className={`w-full text-left rounded-xl border px-3.5 py-2.5 transition-colors ${
                          ineligible
                            ? 'border-border/50 bg-muted/30 opacity-55 cursor-not-allowed'
                            : active
                              ? 'border-[#1E66F5] bg-[#1E66F5]/5'
                              : 'border-border/70 hover:bg-muted/40'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-foreground truncate">{h.name}</span>
                          <span className="shrink-0 text-[11px] font-mono px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                            {h.quota.planName}
                          </span>
                        </div>
                        <div className="mt-1 flex items-center justify-between text-xs text-muted-foreground tabular-nums">
                          <span>
                            {h.quota.used} / {h.quota.limit} reviews used
                          </span>
                          {ineligible && <span className="text-[11px]">{reason}</span>}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {isPlan && (
              <div className="space-y-2">
                {hackathons.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setCreatingNew((v) => !v)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1E66F5] dark:text-blue-400 hover:underline"
                  >
                    <Plus className="size-3.5" aria-hidden />
                    {creatingNew ? 'Choose an existing hackathon instead' : 'Or create a new hackathon for this pass'}
                  </button>
                )}

                {creatingNew && (
                  <div className="rounded-xl border border-border/70 bg-muted/20 p-3.5 space-y-3">
                    <label className="block space-y-1">
                      <span className="text-xs font-medium text-muted-foreground">New hackathon name</span>
                      <input
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        placeholder="Spring Builders Hackathon"
                        maxLength={80}
                        className="w-full h-9 px-3 rounded-lg border border-border/70 bg-background text-sm text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E66F5]/40"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-xs font-medium text-muted-foreground">One-line brief (optional)</span>
                      <input
                        value={newBrief}
                        onChange={(e) => setNewBrief(e.target.value)}
                        placeholder="Open innovation: build anything"
                        maxLength={400}
                        className="w-full h-9 px-3 rounded-lg border border-border/70 bg-background text-sm text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E66F5]/40"
                      />
                    </label>
                  </div>
                )}
              </div>
            )}

            {!isPlan && (
              <div className="rounded-xl border border-border/70 bg-muted/20 p-3.5 flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold text-foreground">Top-up packs</div>
                  <div className="text-[11px] text-muted-foreground tabular-nums">
                    +{quantity * TOP_UP_PACK.submissions} AI-reviewed projects
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {[1, 2, 4].map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => setQuantity(q)}
                      className={`h-7 px-2.5 rounded-full text-xs font-medium border transition-colors tabular-nums ${
                        quantity === q
                          ? 'border-[#1E66F5] bg-[#1E66F5]/10 text-[#1E66F5] dark:text-blue-400'
                          : 'border-border/70 bg-background text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {q}× (+{q * TOP_UP_PACK.submissions})
                    </button>
                  ))}
                </div>
              </div>
            )}

            {error && (
              <p role="alert" className="text-xs text-destructive rounded-lg bg-destructive/10 border border-destructive/20 px-3 py-2">
                {error}
              </p>
            )}
          </div>
        )}

        <DialogFooter className="gap-2 sm:gap-0">
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            className="h-9 px-4 rounded-full text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors"
          >
            Cancel
          </button>
          <ColoredButton
            type="button"
            color="blue"
            size="lg"
            disabled={busy || loading || (!creatingNew && !selectedId)}
            onClick={startCheckout}
          >
            {busy ? (
              <>
                <Loader2 className="size-3.5 animate-spin" aria-hidden />
                <span>Redirecting…</span>
              </>
            ) : (
              <>
                <Sparkles className="size-3.5" aria-hidden />
                <span>Continue to checkout · ${totalUsd}</span>
              </>
            )}
          </ColoredButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

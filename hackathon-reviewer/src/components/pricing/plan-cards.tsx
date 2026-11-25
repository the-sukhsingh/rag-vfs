'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2, Plus } from 'lucide-react';
import { useAuth } from '@/components/auth-context';
import { ColoredButton } from '@/components/ui/colored-button';
import { PLAN_LIST, TOP_UP_PACK, type PlanSpec } from '@/lib/open-innovation/plans';
import { PlanCheckoutDialog, type CheckoutTarget } from './plan-checkout-dialog';

function Feature({ children, inverted }: { children: React.ReactNode; inverted?: boolean }) {
  return (
    <li className="flex items-start gap-2">
      <CheckCircle2
        className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${inverted ? 'text-white' : 'text-[#1E66F5] dark:text-blue-400'}`}
        aria-hidden
      />
      <span>{children}</span>
    </li>
  );
}

export function PlanCards({
  showTopUpStrip = true,
}: {
  showTopUpStrip?: boolean;
}) {
  const router = useRouter();
  const { user } = useAuth();
  const [checkoutTarget, setCheckoutTarget] = useState<CheckoutTarget | null>(null);

  const handlePlanClick = (plan: PlanSpec) => {
    if (plan.id === 'sandbox') {
      if (user?.role === 'organizer') {
        router.push('/organize#new');
      } else {
        router.push('/login?mode=signup&role=organizer&next=/organize%23new');
      }
      return;
    }

    if (user?.role === 'organizer') {
      setCheckoutTarget({ kind: 'plan', planId: plan.id });
    } else {
      router.push('/login?mode=signup&role=organizer&next=/pricing');
    }
  };

  const handleTopUpClick = () => {
    if (user?.role === 'organizer') {
      setCheckoutTarget({ kind: 'topup' });
    } else {
      router.push('/login?role=organizer&next=/pricing');
    }
  };

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 items-stretch">
        {PLAN_LIST.map((plan) => {
          const inverted = !!plan.recommended;
          return (
            <div
              key={plan.id}
              className={
                inverted
                  ? 'rounded-[26px] bg-[#1E66F5] text-white p-6 sm:p-7 flex flex-col justify-between gap-6 relative overflow-hidden shadow-[0_0_8px_4px_rgba(255,255,255,0.3)_inset]'
                  : 'rounded-[26px] border border-slate-200/90 dark:border-white/10 bg-white dark:bg-card p-6 sm:p-7 flex flex-col justify-between gap-6 shadow-xs'
              }
            >
              <div className="space-y-4 relative z-10">
                <div className="flex items-center justify-between gap-2">
                  <h3 className={`text-sm font-semibold ${inverted ? 'text-white' : 'text-slate-900 dark:text-slate-100'}`}>
                    {plan.name}
                  </h3>
                  {inverted && (
                    <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-white/20 text-white font-medium">
                      Most popular
                    </span>
                  )}
                </div>

                <div>
                  <div
                    className={`text-3xl sm:text-4xl font-extrabold tracking-tight tabular-nums ${
                      inverted ? 'text-white' : 'text-slate-900 dark:text-slate-100'
                    }`}
                  >
                    ${plan.priceUsd}
                  </div>
                  <div className={`text-xs mt-1 ${inverted ? 'text-blue-100' : 'text-slate-500 dark:text-slate-400'}`}>
                    {plan.billingLabel}
                  </div>
                </div>

                <ul
                  className={`space-y-2.5 pt-4 border-t text-xs leading-relaxed ${
                    inverted
                      ? 'border-white/20 text-white'
                      : 'border-slate-100 dark:border-white/10 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {plan.features.map((f) => (
                    <Feature key={f} inverted={inverted}>
                      {f}
                    </Feature>
                  ))}
                </ul>
              </div>

              <div className="relative z-10">
                {inverted ? (
                  <button
                    type="button"
                    onClick={() => handlePlanClick(plan)}
                    className="w-full h-10 rounded-full bg-white hover:bg-slate-100 text-[#1E66F5] font-bold text-xs tracking-tight transition-[background-color,transform] duration-150 shadow-md active:scale-[0.98] inline-flex items-center justify-center"
                  >
                    {plan.ctaLabel}
                  </button>
                ) : (
                  <ColoredButton
                    type="button"
                    color="neutral"
                    size="lg"
                    onClick={() => handlePlanClick(plan)}
                    className="w-full font-semibold text-xs tracking-tight"
                  >
                    <span>{plan.ctaLabel}</span>
                  </ColoredButton>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {showTopUpStrip && (
        <div className="rounded-2xl border border-border/80 bg-muted/30 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-0.5">
            <p className="text-xs font-semibold text-foreground">
              Every pass covers one hackathon · Top up anytime for ${TOP_UP_PACK.priceUsd} per +{TOP_UP_PACK.submissions} projects
            </p>
            <p className="text-xs text-muted-foreground">
              Already running an event and expecting more teams? Add review packs to any Starter, Event, or Scale hackathon in seconds.
            </p>
          </div>
          <button
            type="button"
            onClick={handleTopUpClick}
            className="shrink-0 inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-full border border-border/80 bg-card text-xs font-semibold text-foreground hover:bg-muted/60 active:scale-[0.97] transition-[background-color,transform] duration-150"
          >
            <Plus className="size-3.5 text-[#1E66F5] dark:text-blue-400" aria-hidden />
            Top up a hackathon
          </button>
        </div>
      )}

      <PlanCheckoutDialog target={checkoutTarget} onClose={() => setCheckoutTarget(null)} />
    </>
  );
}

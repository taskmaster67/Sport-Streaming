import { useRef, useState } from 'react';
import { Check, X } from 'lucide-react';
import { SUBSCRIPTION_PLANS } from '../data/sportsData';
import { SubscriptionPlan } from '../types/sports';
import { backdropClose, useModal } from '../hooks/useModal';

const inr = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`;
/** Saving of annual billing versus paying quarterly for a year. */
const annualSavingPct = (plan: SubscriptionPlan) =>
  Math.round((1 - plan.annualPrice / (plan.quarterlyPrice * 4)) * 100);

interface SubscribeModalProps {
  activePlanId: SubscriptionPlan['id'] | null;
  onConfirmPlan: (planId: SubscriptionPlan['id'], billingCycle: 'quarterly' | 'annual') => void;
  onClose: () => void;
}

export function SubscribeModal({
  activePlanId,
  onConfirmPlan,
  onClose,
}: SubscribeModalProps) {
  const [billing, setBilling] = useState<'quarterly' | 'annual'>('annual');
  const [selectedId, setSelectedId] = useState<SubscriptionPlan['id']>(
    activePlanId ?? 'super'
  );
  const [confirmed, setConfirmed] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  useModal(dialogRef, onClose);
  const maxSaving = Math.max(...SUBSCRIPTION_PLANS.map(annualSavingPct));

  const selectedPlan =
    SUBSCRIPTION_PLANS.find((p) => p.id === selectedId) ?? SUBSCRIPTION_PLANS[1];
  const amount =
    billing === 'annual' ? selectedPlan.annualPrice : selectedPlan.quarterlyPrice;

  const handleSubmit = () => {
    onConfirmPlan(selectedId, billing);
    setConfirmed(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm animate-fade-in"
      onClick={backdropClose(onClose)}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="plans-title"
        tabIndex={-1}
        className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-white/12 bg-surface-sunken p-6 md:p-8">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close plans"
          className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-lg text-text-secondary hover:bg-white/10 hover:text-white"
        >
          <X className="h-4.5 w-4.5" />
        </button>

        {confirmed ? (
          <div className="py-10 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-600/20 text-emerald-400">
              <Check className="h-6 w-6" />
            </div>
            <h2 id="plans-title" className="mt-4 font-display text-2xl font-bold text-white">
              {selectedPlan.name} plan selected
            </h2>
            <p className="mt-2 text-sm md:text-base text-text-secondary">
              Your demo viewing preference is set to {selectedPlan.name} ({selectedPlan.resolution}) at {inr(amount)}/{billing === 'annual' ? 'year' : '3 months'}.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 inline-flex h-11 items-center rounded-xl bg-accent px-6 text-sm font-bold text-canvas hover:bg-accent-hover"
            >
              Back to Live Sports
            </button>
          </div>
        ) : (
          <>
            <div className="pr-10">
              <h2 id="plans-title" className="font-display text-2xl font-bold tracking-tight text-white md:text-3xl">
                {activePlanId ? 'Manage your Ciel Stream plan' : 'Choose your Ciel Stream plan'}
              </h2>
              <p className="mt-1.5 text-sm md:text-base text-text-secondary">
                Stream live cricket, PKL, ISL, hockey, and Formula 1 with multi-language commentary.
              </p>
            </div>

            {/* Quarterly vs Annual Toggle */}
            <div className="mt-6 inline-flex items-center rounded-lg bg-surface-elevated p-1" role="group" aria-label="Billing cycle">
              <button
                type="button"
                onClick={() => setBilling('quarterly')}
                aria-pressed={billing === 'quarterly'}
                className={`h-11 rounded-md px-4 text-sm font-medium whitespace-nowrap transition-colors ${
                  billing === 'quarterly'
                    ? 'bg-white text-canvas'
                    : 'text-text-subtle hover:text-white'
                }`}
              >
                Quarterly
              </button>
              <button
                type="button"
                onClick={() => setBilling('annual')}
                aria-pressed={billing === 'annual'}
                className={`h-11 rounded-md px-4 text-sm font-medium whitespace-nowrap transition-colors ${
                  billing === 'annual'
                    ? 'bg-white text-canvas'
                    : 'text-text-subtle hover:text-white'
                }`}
              >
                Annual · Save up to {maxSaving}%
              </button>
            </div>

            {/* Plan Cards */}
            <div className="mt-8 grid gap-5 md:grid-cols-3">
              {SUBSCRIPTION_PLANS.map((plan) => {
                const isSelected = selectedId === plan.id;
                const price = billing === 'annual' ? plan.annualPrice : plan.quarterlyPrice;
                const perMonth = billing === 'annual' ? plan.annualPrice / 12 : plan.quarterlyPrice / 3;
                const isCurrent = activePlanId === plan.id;
                return (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() => setSelectedId(plan.id)}
                    aria-pressed={isSelected}
                    className={`min-h-11 relative flex flex-col rounded-xl border p-5 text-left transition-[color,background-color,border-color,box-shadow,transform] ${
                      isSelected
                        ? 'border-white bg-surface-elevated'
                        : 'border-white/10 bg-surface hover:border-white/25'
                    }`}
                  >
                    {plan.highlighted && (
                      <span className="absolute -top-3 left-5 rounded-full bg-white px-3 py-1 text-xs font-bold text-canvas shadow-lg">
                        Most popular
                      </span>
                    )}
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-lg font-bold text-white">{plan.name}</h3>
                      {isCurrent && (
                        <span className="rounded-full border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
                          Current plan
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm text-text-secondary">{plan.tagline}</p>

                    <div className="mt-5 flex items-baseline gap-1">
                      <span className="font-score text-3xl font-bold text-white">{inr(price)}</span>
                      <span className="text-xs text-text-secondary">
                        /{billing === 'annual' ? 'year' : '3 mo'}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-text-secondary">
                      ≈ {inr(perMonth)}/month
                      {billing === 'annual' && (
                        <span className="ml-1.5 font-semibold text-emerald-300">
                          · Save {annualSavingPct(plan)}% ({inr(plan.quarterlyPrice * 4 - plan.annualPrice)}/yr)
                        </span>
                      )}
                    </p>

                    <p className="mt-3 border-t border-white/[0.08] pt-3 text-sm text-text-subtle">
                      {plan.resolution} · {plan.devices}
                    </p>
                    <p className="mt-0.5 text-sm text-text-muted">{plan.ads}</p>

                    <ul className="mt-4 space-y-2 text-sm text-text-subtle">
                      {plan.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2">
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-white/80" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </button>
                );
              })}
            </div>

            <div className="mt-6 flex flex-col items-start justify-between gap-4 border-t border-white/[0.08] pt-5 sm:flex-row sm:items-center">
              <p className="text-sm text-text-secondary">
                UPI, RuPay, cards, and netbanking supported · Cancel anytime.
              </p>
              <button
                type="button"
                onClick={handleSubmit}
                className="inline-flex h-11 items-center rounded-xl bg-accent px-6 text-sm font-bold text-canvas hover:bg-accent-hover whitespace-nowrap"
              >
                {activePlanId === selectedId ? `Keep ${selectedPlan.name}` : `Continue with ${selectedPlan.name} · ${inr(amount)}`}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

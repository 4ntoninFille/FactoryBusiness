'use client';

import NumberFlow from '@number-flow/react';
import type { Money } from '@factory/contracts';
import type { ReactNode } from 'react';
import { NUMBER_FLOW_LOCALE } from '@/lib/format';
import { cn } from '@/lib/utils';

/** Montant animé : les chiffres roulent jusqu'à la nouvelle valeur au lieu de sauter. */
export function MoneyFlow({
  money,
  signed = false,
  cents,
}: {
  money: Money;
  signed?: boolean;
  cents?: boolean;
}) {
  const value = money.cents / 100;
  const showCents = cents ?? Math.abs(value) < 100;
  return (
    <NumberFlow
      value={value}
      locales={NUMBER_FLOW_LOCALE}
      format={{
        style: 'currency',
        currency: money.currency,
        minimumFractionDigits: showCents ? 2 : 0,
        maximumFractionDigits: showCents ? 2 : 0,
        signDisplay: signed ? 'exceptZero' : 'auto',
      }}
    />
  );
}

export function CountFlow({ value }: { value: number }) {
  return <NumberFlow value={value} locales={NUMBER_FLOW_LOCALE} />;
}

/** Cellule chiffre clé : libellé, valeur en mono, ligne de contexte. */
export function Stat({
  label,
  value,
  hint,
  hintTone = 'muted',
  children,
  size = 'md',
}: {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  hintTone?: 'muted' | 'success' | 'warning' | 'danger';
  children?: ReactNode;
  size?: 'md' | 'sm';
}) {
  return (
    <div className="min-w-0 px-5 py-[18px]">
      <p className="text-[13px] text-muted-foreground">{label}</p>
      <p
        className={cn('mt-1.5 font-mono leading-tight', size === 'md' ? 'text-2xl' : 'text-[22px]')}
      >
        {value}
      </p>
      {hint && (
        <p
          className={cn(
            'mt-1 text-xs',
            hintTone === 'muted' && 'text-muted-foreground',
            hintTone === 'success' && 'text-success',
            hintTone === 'warning' && 'text-warning',
            hintTone === 'danger' && 'text-danger',
          )}
        >
          {hint}
        </p>
      )}
      {children}
    </div>
  );
}

/** Rangée de chiffres clés séparés par des filets. */
export function StatRow({ children }: { children: ReactNode }) {
  return (
    <div className="grid grid-cols-2 rounded-[14px] border border-border lg:grid-cols-4 [&>*]:border-border max-lg:[&>*:nth-child(-n+2)]:border-b max-lg:[&>*:nth-child(odd)]:border-r lg:[&>*:not(:last-child)]:border-r">
      {children}
    </div>
  );
}

/** Jauge fine (budget du jour). */
export function Meter({ value, max, label }: { value: number; max: number; label: string }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  const over = max > 0 && value > max;
  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      className="mt-2.5 h-1 rounded-full bg-line"
    >
      <div
        className={cn(
          'h-1 rounded-full transition-[width] duration-500',
          over ? 'bg-danger' : 'bg-primary',
        )}
        style={{ width: `${over ? 100 : pct}%` }}
      />
    </div>
  );
}

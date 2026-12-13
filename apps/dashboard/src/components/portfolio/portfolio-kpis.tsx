'use client';

import type { PortfolioOverview } from '@factory/contracts';
import { Meter, MoneyFlow, Stat, StatRow } from '@/components/factory/stat';
import { Skeleton } from '@/components/ui/skeleton';
import { formatMoney, formatPct } from '@/lib/format';

export function PortfolioKpis({ overview }: { overview: PortfolioOverview }) {
  const { revenue30d, revenuePrev30d, net30d, marginPct, budgetToday, pending } = overview;
  const change =
    revenuePrev30d.cents > 0
      ? Math.round(((revenue30d.cents - revenuePrev30d.cents) / revenuePrev30d.cents) * 1000) / 10
      : null;
  const pendingParts = [
    pending.siteChanges && `${pending.siteChanges} PR`,
    pending.orders && `${pending.orders} commande${pending.orders > 1 ? 's' : ''}`,
    pending.expenses && `${pending.expenses} dépense${pending.expenses > 1 ? 's' : ''}`,
  ].filter(Boolean);

  return (
    <StatRow>
      <Stat
        label="CA · 30 jours"
        value={<MoneyFlow money={revenue30d} />}
        hint={
          change === null
            ? 'pas de mois précédent'
            : `${formatPct(change, { signed: true })} vs mois précédent`
        }
        hintTone={change === null ? 'muted' : change >= 0 ? 'success' : 'danger'}
      />
      <Stat
        label="Résultat net · 30 jours"
        value={<MoneyFlow money={net30d} signed />}
        hint={marginPct === null ? 'pas encore de ventes' : `marge ${formatPct(marginPct)}`}
        hintTone={net30d.cents < 0 ? 'danger' : 'muted'}
      />
      <Stat
        label="Budget du jour"
        value={
          <>
            {formatMoney(budgetToday.spent, { cents: false }).replace(/\s?€/, '')} /{' '}
            {formatMoney(budgetToday.cap, { cents: false })}
          </>
        }
      >
        <Meter
          value={budgetToday.spent.cents}
          max={budgetToday.cap.cents}
          label="Dépensé aujourd'hui sur le plafond du jour"
        />
      </Stat>
      <Stat
        label="En attente de toi"
        value={pending.total}
        hint={pendingParts.length > 0 ? pendingParts.join(' · ') : 'rien à décider'}
        hintTone={pending.total > 0 ? 'warning' : 'muted'}
      />
    </StatRow>
  );
}

export function PortfolioKpisSkeleton() {
  return (
    <StatRow>
      {Array.from({ length: 4 }, (_, i) => (
        <div key={i} className="flex flex-col gap-2.5 px-5 py-[18px]">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-6 w-28" />
          <Skeleton className="h-2.5 w-32" />
        </div>
      ))}
    </StatRow>
  );
}

'use client';

import type { BusinessDetail } from '@factory/contracts';
import { Bar, BarChart, CartesianGrid, XAxis } from 'recharts';
import { MoneyFlow, Stat, StatRow } from '@/components/factory/stat';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart';
import { formatMoney, formatPct, formatShortWhen } from '@/lib/format';

const chartConfig = {
  sales: { label: 'Ventes', color: 'var(--chart-1)' },
  expenses: { label: 'Dépenses', color: 'var(--chart-2)' },
} satisfies ChartConfig;

/** Numéro de semaine ISO ("S49"). */
function isoWeek(iso: string) {
  const date = new Date(iso);
  const target = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate() + 3));
  const firstThursday = new Date(Date.UTC(target.getUTCFullYear(), 0, 4));
  return (
    1 +
    Math.round(
      ((target.getTime() - firstThursday.getTime()) / 86_400_000 -
        3 +
        ((firstThursday.getUTCDay() + 6) % 7)) /
        7,
    )
  );
}

export function BusinessOverview({ business }: { business: BusinessDetail }) {
  const { kpis } = business;
  const adDelta =
    kpis.adCostPerOrder && kpis.adCostPerOrderPrev
      ? {
          cents: kpis.adCostPerOrder.cents - kpis.adCostPerOrderPrev.cents,
          currency: kpis.adCostPerOrder.currency,
        }
      : null;
  const data = business.weeks.map((w) => ({
    week: `S${isoWeek(w.weekStart)}`,
    sales: w.sales.cents / 100,
    expenses: w.expenses.cents / 100,
  }));
  const currency = business.kpis.revenue30d.currency;

  return (
    <div className="flex flex-col gap-5">
      <StatRow>
        <Stat
          size="sm"
          label="CA · 30 jours"
          value={<MoneyFlow money={kpis.revenue30d} />}
          hint={
            kpis.revenueChangePct === null
              ? 'pas de mois précédent'
              : formatPct(kpis.revenueChangePct, { signed: true })
          }
          hintTone={
            kpis.revenueChangePct === null
              ? 'muted'
              : kpis.revenueChangePct >= 0
                ? 'success'
                : 'danger'
          }
        />
        <Stat
          size="sm"
          label="Résultat net"
          value={<MoneyFlow money={kpis.net30d} signed />}
          hint={
            kpis.marginPct === null ? 'pas encore de ventes' : `marge ${formatPct(kpis.marginPct)}`
          }
          hintTone={kpis.net30d.cents < 0 ? 'danger' : 'muted'}
        />
        <Stat
          size="sm"
          label="Commandes"
          value={kpis.orders30d}
          hint={
            kpis.averageOrder
              ? `panier moyen ${formatMoney(kpis.averageOrder, { cents: false })}`
              : 'aucune sur 30 jours'
          }
        />
        <Stat
          size="sm"
          label="Coût pub par vente"
          value={kpis.adCostPerOrder ? formatMoney(kpis.adCostPerOrder, { cents: true }) : '—'}
          hint={
            adDelta
              ? `${formatMoney(adDelta, { signed: true, cents: true })} vs mois préc.`
              : kpis.adCostPerOrder
                ? 'pas de mois précédent'
                : 'pas de vente à rapporter'
          }
          hintTone={adDelta ? (adDelta.cents <= 0 ? 'success' : 'danger') : 'muted'}
        />
      </StatRow>

      <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
        <section
          className="flex min-w-0 flex-1 flex-col gap-3 rounded-[14px] border border-border p-5"
          aria-labelledby="ventes"
        >
          <div className="flex items-center justify-between">
            <h2 id="ventes" className="text-[15px] font-semibold">
              Ventes et dépenses
            </h2>
            <div className="flex gap-3.5 text-xs text-[#525252]">
              <span className="flex items-center gap-1.5">
                <span className="size-2.5 rounded-[3px] bg-chart-1" />
                Ventes
              </span>
              <span className="flex items-center gap-1.5">
                <span className="size-2.5 rounded-[3px] bg-chart-2" />
                Dépenses
              </span>
            </div>
          </div>
          <ChartContainer config={chartConfig} className="aspect-auto h-[250px] w-full">
            <BarChart data={data} barGap={2} margin={{ left: 0, right: 0, top: 8 }}>
              <CartesianGrid vertical={false} stroke="var(--line)" />
              <XAxis
                dataKey="week"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                fontSize={12}
              />
              <ChartTooltip
                cursor={{ fill: 'var(--subtle)' }}
                content={
                  <ChartTooltipContent
                    formatter={(value, name) => (
                      <div className="flex w-full justify-between gap-4">
                        <span className="text-muted-foreground">
                          {chartConfig[name as keyof typeof chartConfig]?.label}
                        </span>
                        <span className="font-mono">
                          {formatMoney(
                            { cents: Math.round(Number(value) * 100), currency },
                            { cents: false },
                          )}
                        </span>
                      </div>
                    )}
                  />
                }
              />
              <Bar dataKey="sales" fill="var(--color-sales)" radius={3} maxBarSize={28} />
              <Bar dataKey="expenses" fill="var(--color-expenses)" radius={3} maxBarSize={28} />
            </BarChart>
          </ChartContainer>
        </section>

        <div className="flex w-full flex-col gap-4 lg:w-[340px]">
          <section
            className="flex flex-col gap-2.5 rounded-[14px] border border-border px-5 py-[18px] text-[13px]"
            aria-labelledby="infra"
          >
            <h2 id="infra" className="text-[15px] font-semibold">
              Infrastructure
            </h2>
            <InfoRow label="Domaine">{business.domain ?? '—'}</InfoRow>
            <InfoRow label="Repo">
              <span className="font-mono text-xs">{business.repoFullName ?? '—'}</span>
            </InfoRow>
            <InfoRow label="Fabrication">{business.fulfillmentLabel ?? '—'}</InfoRow>
            <InfoRow label="Plafond de dépense">
              <span className="font-mono text-xs">
                {formatMoney(business.dailyBudgetCap, { cents: false })} / jour
              </span>
            </InfoRow>
            <InfoRow label="Validation au-delà de">
              <span className="font-mono text-xs">
                {formatMoney(business.approvalThreshold, { cents: false })}
              </span>
            </InfoRow>
          </section>
          <section
            className="flex flex-col gap-2.5 rounded-[14px] border border-border px-5 py-[18px] text-[13px]"
            aria-labelledby="agent"
          >
            <h2 id="agent" className="text-[15px] font-semibold">
              Dernières actions de l&apos;agent
            </h2>
            {business.recentEvents.length === 0 ? (
              <p className="text-muted-foreground">Rien pour l&apos;instant.</p>
            ) : (
              <ol className="flex flex-col gap-2.5">
                {business.recentEvents.map((event) => (
                  <li key={event.id} className="flex gap-2.5">
                    <time
                      dateTime={event.occurredAt}
                      className="w-11 shrink-0 font-mono text-xs leading-5 text-muted-foreground"
                    >
                      {formatShortWhen(event.occurredAt)}
                    </time>
                    <span>{event.summary}</span>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

function InfoRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <span className="text-muted-foreground">{label}</span>
      <span className="truncate text-right">{children}</span>
    </div>
  );
}

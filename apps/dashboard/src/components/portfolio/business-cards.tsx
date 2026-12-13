'use client';

import type { BusinessSummary } from '@factory/contracts';
import Link from 'next/link';
import { BusinessIllustration } from '@/components/factory/illustration';
import { Sparkline } from '@/components/factory/sparkline';
import { BusinessStatusBadge } from '@/components/factory/status-badge';
import { formatMoney } from '@/lib/format';
import { cn } from '@/lib/utils';
import { rowAction } from './row-action';

/** Vue cartes : la même information, plus visuelle, pour un petit portefeuille. */
export function BusinessCards({ businesses }: { businesses: BusinessSummary[] }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {businesses.map((b) => {
        const action = rowAction(b);
        return (
          <li key={b.id}>
            <Link
              href={action.href}
              className="group flex h-full flex-col gap-3 rounded-2xl border border-border bg-background p-3.5 no-underline transition-shadow hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)]"
            >
              <span className="flex h-[110px] items-center justify-center rounded-[10px] bg-tile">
                <BusinessIllustration
                  svg={b.illustrationSvg}
                  name={b.name}
                  size={88}
                  className="bg-transparent"
                />
              </span>
              <span className="flex flex-col items-start gap-1.5">
                <span className="w-full min-w-0">
                  <span className="block truncate text-sm font-semibold">{b.name}</span>
                  {b.tagline && (
                    <span className="block truncate text-xs text-muted-foreground">
                      {b.tagline}
                    </span>
                  )}
                </span>
                <BusinessStatusBadge status={b.status} attention={b.attention} />
              </span>
              <span className="mt-auto flex items-end justify-between gap-2">
                <span>
                  <span className="block font-mono text-lg">
                    {formatMoney(b.revenue30d, { cents: false })}
                  </span>
                  <span
                    className={cn(
                      'block font-mono text-xs',
                      b.net30d.cents > 0
                        ? 'text-success'
                        : b.net30d.cents < 0
                          ? 'text-danger'
                          : 'text-muted-foreground',
                    )}
                  >
                    {formatMoney(b.net30d, { signed: true, cents: false })} · {b.orders30d} cmd
                  </span>
                </span>
                {b.orders30d > 0 && <Sparkline values={b.trend30d} width={80} height={24} />}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

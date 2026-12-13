import type { Attention } from '@factory/contracts';

/** Statuts de commande qui ne comptent pas dans le chiffre d'affaires. */
export const NON_REVENUE_STATUSES = ['CANCELLED', 'REFUNDED'] as const;

export interface OrderLike {
  businessId: string;
  totalCents: number;
  status: string;
  placedAt: Date;
}

export const countsAsRevenue = (order: Pick<OrderLike, 'status'>): boolean =>
  !(NON_REVENUE_STATUSES as readonly string[]).includes(order.status);

export function sumCents<T>(rows: T[], pick: (row: T) => number): number {
  return rows.reduce((total, row) => total + pick(row), 0);
}

/** Variation en %, arrondie à 0,1 ; `null` quand la base est nulle. */
export function changePct(current: number, previous: number): number | null {
  if (previous === 0) return null;
  return Math.round(((current - previous) / previous) * 1000) / 10;
}

/** Marge nette en %, arrondie à 0,1 ; `null` sans chiffre d'affaires. */
export function marginPct(net: number, revenue: number): number | null {
  if (revenue === 0) return null;
  return Math.round((net / revenue) * 1000) / 10;
}

/**
 * Ce qui demande l'opérateur, par ordre de priorité : une PR à relire bloque la mise en ligne,
 * une dépense attend un feu vert, puis une commande à traiter.
 */
export function attentionFor(counts: {
  openSiteChanges: number;
  pendingExpenses: number;
  ordersNeedingAttention: number;
}): Attention | null {
  if (counts.openSiteChanges > 0) return { kind: 'site_change', count: counts.openSiteChanges };
  if (counts.pendingExpenses > 0)
    return { kind: 'expense_approval', count: counts.pendingExpenses };
  if (counts.ordersNeedingAttention > 0)
    return { kind: 'order', count: counts.ordersNeedingAttention };
  return null;
}

/** Répartit des montants dans `buckets` cases selon un index calculé par l'appelant. */
export function bucketize<T>(
  rows: T[],
  buckets: number,
  indexOf: (row: T) => number,
  amountOf: (row: T) => number,
): number[] {
  const series = Array.from({ length: buckets }, () => 0);
  for (const row of rows) {
    const index = indexOf(row);
    if (index >= 0 && index < buckets) series[index] = (series[index] ?? 0) + amountOf(row);
  }
  return series;
}

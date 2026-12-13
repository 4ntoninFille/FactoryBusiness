import { describe, expect, it } from 'vitest';
import { attentionFor, bucketize, changePct, countsAsRevenue, marginPct } from './metrics.js';

describe('metrics', () => {
  it("n'inclut pas les commandes annulées ou remboursées dans le CA", () => {
    expect(countsAsRevenue({ status: 'PAID' })).toBe(true);
    expect(countsAsRevenue({ status: 'REFUNDED' })).toBe(false);
    expect(countsAsRevenue({ status: 'CANCELLED' })).toBe(false);
  });

  it('calcule variation et marge sans diviser par zéro', () => {
    expect(changePct(118, 100)).toBe(18);
    expect(changePct(10, 0)).toBeNull();
    expect(marginPct(1503, 7210)).toBe(20.8);
    expect(marginPct(-84, 0)).toBeNull();
  });

  it('priorise la PR à relire, puis la dépense, puis la commande', () => {
    expect(
      attentionFor({ openSiteChanges: 1, pendingExpenses: 2, ordersNeedingAttention: 3 }),
    ).toEqual({ kind: 'site_change', count: 1 });
    expect(
      attentionFor({ openSiteChanges: 0, pendingExpenses: 2, ordersNeedingAttention: 3 }),
    ).toEqual({ kind: 'expense_approval', count: 2 });
    expect(
      attentionFor({ openSiteChanges: 0, pendingExpenses: 0, ordersNeedingAttention: 0 }),
    ).toBeNull();
  });

  it('range les montants par case et ignore ce qui sort de la fenêtre', () => {
    const rows = [
      { i: 0, v: 5 },
      { i: 2, v: 3 },
      { i: 2, v: 4 },
      { i: 9, v: 100 },
      { i: -1, v: 100 },
    ];
    expect(
      bucketize(
        rows,
        3,
        (r) => r.i,
        (r) => r.v,
      ),
    ).toEqual([5, 0, 7]);
  });
});

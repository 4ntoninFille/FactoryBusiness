import type { BusinessSummary } from '@factory/contracts';
import { describe, expect, it } from 'vitest';
import { rowAction } from './row-action';

const business = (attention: BusinessSummary['attention']) =>
  ({ id: 'b1', attention }) as BusinessSummary;

describe('rowAction', () => {
  it('propose « Relire » pour une PR ouverte', () => {
    expect(rowAction(business({ kind: 'site_change', count: 2 }))).toEqual({
      label: 'Relire',
      href: '/boutiques/b1?onglet=evolutions',
      strong: true,
    });
  });

  it('propose « Décider » pour une dépense à valider', () => {
    expect(rowAction(business({ kind: 'expense_approval', count: 1 })).href).toBe(
      '/boutiques/b1?onglet=depenses',
    );
  });

  it('propose « Traiter » pour une commande bloquée', () => {
    expect(rowAction(business({ kind: 'order', count: 1 })).label).toBe('Traiter');
  });

  it('propose « Ouvrir », sans mise en avant, sinon', () => {
    expect(rowAction(business(null))).toEqual({
      label: 'Ouvrir',
      href: '/boutiques/b1',
      strong: false,
    });
  });
});

import { describe, expect, it } from 'vitest';
import { formatMoney, formatPct, formatShortWhen } from './format';

// Intl insère des espaces insécables : on les normalise pour comparer.
const plain = (value: string) => value.replace(/[\u202f\u00a0]/g, ' ');

describe('formatMoney', () => {
  it('affiche les centimes sous 100 €', () => {
    expect(plain(formatMoney({ cents: 1460, currency: 'EUR' }))).toBe('14,60 €');
  });

  it('arrondit à l’euro au-delà', () => {
    expect(plain(formatMoney({ cents: 721_049, currency: 'EUR' }))).toBe('7 210 €');
  });

  it('utilise le vrai signe moins et le signe + sur demande', () => {
    expect(plain(formatMoney({ cents: -2500, currency: 'EUR' }))).toBe('−25,00 €');
    expect(plain(formatMoney({ cents: 2500, currency: 'EUR' }, { signed: true }))).toBe('+25,00 €');
  });
});

describe('formatPct', () => {
  it('formate avec une décimale et un signe', () => {
    expect(plain(formatPct(12.34, { signed: true }))).toBe('+12,3 %');
    expect(plain(formatPct(-4))).toBe('−4 %');
  });
});

describe('formatShortWhen', () => {
  const now = new Date(2026, 11, 13, 18, 0);

  it("donne l'heure pour aujourd'hui", () => {
    expect(formatShortWhen(new Date(2026, 11, 13, 16, 5).toISOString(), now)).toBe('16:05');
  });

  it('dit « hier » pour la veille', () => {
    expect(formatShortWhen(new Date(2026, 11, 12, 9, 0).toISOString(), now)).toBe('hier');
  });

  it('donne la date au-delà', () => {
    expect(formatShortWhen(new Date(2026, 11, 2, 9, 0).toISOString(), now)).toBe('2 déc.');
  });
});

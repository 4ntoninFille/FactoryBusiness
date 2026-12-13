import { describe, expect, it } from 'vitest';
import { dayIndex, startOfDay, startOfWeek } from './time.js';

describe('time', () => {
  it('borne le jour dans le fuseau du workspace', () => {
    // 23:30 UTC le 13 déc. = 00:30 le 14 déc. à Paris.
    const at = new Date('2026-12-13T23:30:00Z');
    expect(startOfDay(at, 'Europe/Paris').toISOString()).toBe('2026-12-13T23:00:00.000Z');
    expect(startOfDay(at, 'UTC').toISOString()).toBe('2026-12-13T00:00:00.000Z');
  });

  it("gère le passage à l'heure d'été", () => {
    const at = new Date('2026-03-29T12:00:00Z');
    expect(startOfDay(at, 'Europe/Paris').toISOString()).toBe('2026-03-28T23:00:00.000Z');
  });

  it('trouve le lundi de la semaine', () => {
    const sunday = new Date('2026-12-13T10:00:00Z');
    expect(startOfWeek(sunday, 'Europe/Paris').toISOString()).toBe('2026-12-06T23:00:00.000Z');
  });

  it('compte les jours entre deux instants', () => {
    const from = new Date('2026-11-14T10:00:00Z');
    expect(dayIndex(from, new Date('2026-12-13T22:00:00Z'), 'Europe/Paris')).toBe(29);
  });
});

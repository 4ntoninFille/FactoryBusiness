import { describe, expect, it } from 'vitest';
import { safeNext } from './safe-next';

describe('safeNext', () => {
  it('garde un chemin interne', () => {
    expect(safeNext('/boutiques/abc?onglet=commandes')).toBe('/boutiques/abc?onglet=commandes');
  });

  it.each([
    null,
    '',
    'https://exemple.com',
    '//exemple.com',
    '/\\exemple.com',
    'javascript:alert(1)',
  ])('renvoie / pour %s', (value) => {
    expect(safeNext(value)).toBe('/');
  });
});

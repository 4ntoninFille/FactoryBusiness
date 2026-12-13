import { describe, expect, it } from 'vitest';
import { validateEnv } from './env.js';

const base = {
  DATABASE_URL: 'postgresql://factory:factory@localhost:5432/factory',
  DBOS_SYSTEM_DATABASE_URL: 'postgresql://factory:factory@localhost:5432/factory_dbos',
  BETTER_AUTH_SECRET: 'x'.repeat(32),
  BETTER_AUTH_URL: 'http://localhost:4000',
  DASHBOARD_URL: 'http://localhost:3000',
  FACTORY_MASTER_KEY: Buffer.alloc(32).toString('base64'),
};

describe('validateEnv', () => {
  it('accepte une configuration complète et applique les défauts', () => {
    expect(validateEnv(base)).toMatchObject({ PORT: 4000, FACTORY_MASTER_KEY_VERSION: 1 });
  });

  it('exige une clé maître', () => {
    expect(() => validateEnv({ ...base, FACTORY_MASTER_KEY: undefined })).toThrow(/MASTER_KEY/);
  });

  it('rejette une URL de base invalide', () => {
    expect(() => validateEnv({ ...base, DATABASE_URL: 'pas-une-url' })).toThrow();
  });
});

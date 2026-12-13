import { z } from 'zod';

/**
 * Configuration d'infrastructure du processus serveur uniquement.
 * Aucune donnée métier ni clé de fournisseur ici : celles-ci sont stockées par workspace,
 * chiffrées en base (voir SecretsService).
 */
/** Variable facultative : vide dans le .env vaut absente. */
const optionalString = z
  .string()
  .optional()
  .transform((value) => value || undefined);

export const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace']).default('info'),

  DATABASE_URL: z.url(),
  /** Base système de DBOS (même serveur PostgreSQL, base dédiée). */
  DBOS_SYSTEM_DATABASE_URL: z.url(),

  BETTER_AUTH_SECRET: z.string().min(32),
  BETTER_AUTH_URL: z.url(),
  DASHBOARD_URL: z.url(),
  /** App OAuth GitHub de l'instance pour « Continuer avec GitHub » (optionnelle). */
  GITHUB_CLIENT_ID: optionalString,
  GITHUB_CLIENT_SECRET: optionalString,

  /** Clé maître AES-256 (32 octets en base64), ou chemin d'un fichier qui la contient. */
  FACTORY_MASTER_KEY: z.string().optional(),
  FACTORY_MASTER_KEY_FILE: z.string().optional(),
  FACTORY_MASTER_KEY_VERSION: z.coerce.number().int().positive().default(1),
});

export type Env = z.infer<typeof envSchema>;

export function validateEnv(raw: Record<string, unknown>): Env {
  const parsed = envSchema.safeParse(raw);
  if (!parsed.success) {
    throw new Error(`Configuration invalide :\n${z.prettifyError(parsed.error)}`);
  }
  const env = parsed.data;
  if (!env.FACTORY_MASTER_KEY && !env.FACTORY_MASTER_KEY_FILE) {
    throw new Error('FACTORY_MASTER_KEY ou FACTORY_MASTER_KEY_FILE est requis');
  }
  if (Boolean(env.GITHUB_CLIENT_ID) !== Boolean(env.GITHUB_CLIENT_SECRET)) {
    throw new Error('GITHUB_CLIENT_ID et GITHUB_CLIENT_SECRET vont ensemble');
  }
  return env;
}

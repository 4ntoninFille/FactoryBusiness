import { config } from 'dotenv';
import { defineConfig } from 'prisma/config';

// Un seul .env à la racine du monorepo (infra locale uniquement, jamais de données métier).
config({ path: new URL('../../.env', import.meta.url).pathname, quiet: true });

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  // `prisma generate` n'a pas besoin de base : l'URL n'est exigée que par migrate/studio.
  datasource: { url: process.env.DATABASE_URL ?? '' },
});

import { execSync } from 'node:child_process';

/** Remet les données d'exemple dans un état connu avant chaque campagne. */
export default function globalSetup() {
  if (process.env.E2E_SKIP_SEED) return;
  execSync('corepack pnpm --filter @factory/server db:seed', { stdio: 'inherit' });
}

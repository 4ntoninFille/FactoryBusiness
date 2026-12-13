import { defineConfig, devices } from '@playwright/test';

/**
 * Tests de bout en bout : vrai serveur NestJS + vrai dashboard + base locale seedée.
 * Ports dédiés (3100 / 4100) pour ne pas gêner une instance de dev déjà lancée sur 3000 / 4000.
 */
const DASHBOARD_PORT = Number(process.env.E2E_DASHBOARD_PORT ?? 3100);
const API_PORT = Number(process.env.E2E_API_PORT ?? 4100);
const BASE_URL = `http://localhost:${DASHBOARD_PORT}`;
/** `E2E_VIDEO=1` : vidéo et capture de chaque test, ralenties pour être regardées. */
const RECORD = Boolean(process.env.E2E_VIDEO);

export default defineConfig({
  testDir: './e2e',
  globalSetup: './e2e/global-setup.ts',
  fullyParallel: false,
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: BASE_URL,
    locale: 'fr-FR',
    timezoneId: 'Europe/Paris',
    viewport: { width: 1440, height: 900 },
    trace: 'retain-on-failure',
    video: RECORD ? { mode: 'on', size: { width: 1440, height: 900 } } : 'retain-on-failure',
    screenshot: RECORD ? 'on' : 'only-on-failure',
    launchOptions: { slowMo: RECORD ? 250 : 0 },
  },
  projects: [
    { name: 'setup', testMatch: /auth\.setup\.ts/ },
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
      dependencies: ['setup'],
    },
  ],
  webServer: [
    {
      command: 'corepack pnpm --filter @factory/server build && node ../server/dist/main.js',
      url: `http://localhost:${API_PORT}/api/health`,
      reuseExistingServer: !process.env.CI,
      timeout: 180_000,
      env: { PORT: String(API_PORT), BETTER_AUTH_URL: BASE_URL, DASHBOARD_URL: BASE_URL },
    },
    {
      command: `next dev --port ${DASHBOARD_PORT}`,
      url: `${BASE_URL}/connexion`,
      reuseExistingServer: !process.env.CI,
      timeout: 180_000,
      env: { API_INTERNAL_URL: `http://localhost:${API_PORT}` },
    },
  ],
});

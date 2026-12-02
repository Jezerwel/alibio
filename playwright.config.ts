import { defineConfig } from '@playwright/test';

// End-to-end tests of the Direct channel against the local stack: `npx supabase start`, then `npm run e2e`.
// They use the installed Chrome and the dev server (started here unless one already runs on :3000).
process.loadEnvFile('.env.local');

export default defineConfig({
  testDir: 'e2e',
  timeout: 90_000,
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  use: { baseURL: 'http://localhost:3000', channel: 'chrome', trace: 'retain-on-failure' },
  webServer: { command: 'npm run dev', url: 'http://localhost:3000', reuseExistingServer: true, timeout: 120_000 },
});

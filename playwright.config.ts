import { defineConfig } from '@playwright/test';

// End-to-end tests of the Direct channel against the local stack: `npx supabase start`, then `npm run e2e`.
// They use the installed Chrome and the dev server (started here unless one already runs on :3000).
process.loadEnvFile('.env.local');

// The tests delete stays, blocks and mail. They must never reach a hosted Supabase project.
const supabaseHost = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? 'http://missing').hostname;
if (!['127.0.0.1', 'localhost'].includes(supabaseHost)) {
  throw new Error(`e2e refuses to run against Supabase at "${supabaseHost}": point NEXT_PUBLIC_SUPABASE_URL at the local stack`);
}

export default defineConfig({
  testDir: 'e2e',
  timeout: 90_000,
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  use: { baseURL: 'http://localhost:3000', channel: 'chrome', trace: 'retain-on-failure' },
  webServer: { command: 'npm run dev', url: 'http://localhost:3000', reuseExistingServer: true, timeout: 120_000 },
});

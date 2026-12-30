import { defineConfig, devices } from '@playwright/test';

const port = 4173;
const ci = Boolean(process.env['CI']);

/**
 * End-to-end tests of the demo, against its production build (`pnpm build` first).
 * The files end in `.e2e.ts` so that Vitest, which looks for `.test` and `.spec`, leaves them be.
 */
export default defineConfig({
  testDir: 'e2e',
  testMatch: '**/*.e2e.ts',
  fullyParallel: true,
  forbidOnly: ci,
  // No retries: a test that only passes the second time is a problem to fix, not to hide.
  retries: 0,
  reporter: ci ? [['github'], ['html', { open: 'never' }]] : 'list',
  timeout: 30_000,
  use: {
    ...devices['Desktop Chrome'],
    baseURL: `http://localhost:${port}`,
    colorScheme: 'light',
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium' }],
  webServer: {
    command: `pnpm exec vite preview --port ${port} --strictPort`,
    url: `http://localhost:${port}`,
    reuseExistingServer: !ci,
    timeout: 30_000,
  },
});

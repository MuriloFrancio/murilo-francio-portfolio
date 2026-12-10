import { defineConfig } from '@playwright/test';

const previewUrl = 'http://127.0.0.1:4173/murilo-francio-portfolio/';
const devUrl = 'http://127.0.0.1:4174/';

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 35_000,
  expect: { timeout: 7_000 },
  forbidOnly: Boolean(process.env.CI),
  workers: process.env.CI ? 2 : 3,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: previewUrl,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    browserName: 'chromium',
    viewport: { width: 1366, height: 768 },
  },
  webServer: [
    { command: 'npm run preview -- --port 4173 --strictPort', url: previewUrl, reuseExistingServer: !process.env.CI },
    { command: 'npm run dev -- --port 4174 --strictPort', url: devUrl, reuseExistingServer: !process.env.CI },
  ],
});

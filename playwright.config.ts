import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: './tests/e2e',
  outputDir: './work/browser-tests',
  timeout: 45000,
  expect: { timeout: 10000 },
  workers: 1,
  forbidOnly: !!process.env.CI,
  reporter: [
    ['list'],
    ['html', { outputFolder: 'work/browser-report', open: 'never' }],
  ],
  use: {
    baseURL: process.env.E2E_ORIGIN || 'http://localhost:3000',
    launchOptions: {
      executablePath: process.env.COLLECTOR_CHROME || '/usr/bin/google-chrome',
      chromiumSandbox: true,
    },
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1280, height: 900 } } },
    {
      name: 'mobile-reduced-motion',
      use: {
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
        reducedMotion: 'reduce',
      },
    },
  ],
});

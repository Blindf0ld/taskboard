import { defineConfig } from '@playwright/test';

declare const process: { env: Record<string, string | undefined> };

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  outputDir: './reports/artifacts',
  reporter: [
    ['list'],
    ['junit', { outputFile: './reports/junit.xml' }],
    ['html', { outputFolder: './reports/html', open: 'never' }],
  ],
  use: {
    baseURL: process.env.BASE_URL ?? 'http://localhost:8000',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
});
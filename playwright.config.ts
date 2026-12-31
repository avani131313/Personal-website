import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  timeout: 180_000,
  /* Computers without a graphics card draw the room slowly, so be patient. */
  expect: { timeout: 30_000 },
  use: { baseURL: 'http://localhost:4173', ...(process.env.CHROMIUM_PATH ? { launchOptions: { executablePath: process.env.CHROMIUM_PATH, args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader', '--disable-dev-shm-usage'] } } : { channel: 'chrome' }) },
  webServer: { command: 'npm run build && npm run preview', port: 4173, reuseExistingServer: true },
});

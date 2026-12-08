// Release-Test für OKR-1 (E01-REQ-18, E02-REQ-28): Playwright in Chromium gegen die veröffentlichte index.html (vite preview im Hauptverzeichnis).
// Aufruf: npm run test:release. Nicht Teil von npm test (Vitest sucht nur tests/**/*.test.ts).
import { defineConfig, devices } from '@playwright/test';

// Eigener Port und --bypass-lock, damit ein laufendes `npm run preview` (Port 4173) nicht stört.
const PORT = 4317;

export default defineConfig({
  testDir: 'tests/release',
  testMatch: '**/*.spec.ts',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  forbidOnly: !!process.env.CI,
  reporter: 'list',
  timeout: 180_000,
  use: {
    baseURL: `http://127.0.0.1:${PORT}/`,
    ...devices['Desktop Chrome'],
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: `npm run build && npm run preview -- --host 127.0.0.1 --port ${PORT} --strictPort --bypass-lock`,
    url: `http://127.0.0.1:${PORT}/`,
    reuseExistingServer: false,
    timeout: 120_000,
  },
});

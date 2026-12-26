import { defineConfig, devices } from '@playwright/test';

const PORT = 3210;

// Runs against the production build: `npm run build` first.
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  workers: 4,
  use: { baseURL: `http://localhost:${PORT}` },
  webServer: { command: `npx next start -p ${PORT}`, port: PORT, reuseExistingServer: false },
  projects: [
    { name: 'chrome', use: { ...devices['Desktop Chrome'] } },
    { name: 'iphone', use: { ...devices['iPhone 14'] } },
  ],
});

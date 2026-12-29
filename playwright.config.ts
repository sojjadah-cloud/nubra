import { defineConfig } from "@playwright/test";

/* Tests run against the production build and server: `npm run build` first. */
export default defineConfig({
  testDir: "tests/e2e", fullyParallel: true, workers: 4, reporter: "line", timeout: 60_000,
  use: { timezoneId: "Asia/Muscat", baseURL: "http://localhost:4173", launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROMIUM || undefined } },
  webServer: { command: "PORT=4173 npm start", url: "http://localhost:4173/healthz", reuseExistingServer: false },
});

import { existsSync } from "node:fs";
import { defineConfig } from "@playwright/test";

// Optional: point at an installed Chromium instead of the one Playwright downloads.
const executablePath = process.env.CHROMIUM_PATH;
if (executablePath && !existsSync(executablePath)) throw new Error(`CHROMIUM_PATH does not exist: ${executablePath}`);

export default defineConfig({
  testDir: "./tests",
  timeout: 20000,
  retries: process.env.CI ? 1 : 0,
  fullyParallel: true,
  use: {
    baseURL: "http://localhost:4321",
    browserName: "chromium",
    launchOptions: executablePath ? { executablePath } : {},
  },
  // Tests run against the built site, which is what visitors get.
  webServer: {
    command: "npm run build && npm run preview -- --ignore-lock",
    port: 4321,
    timeout: 90000,
    reuseExistingServer: true,
  },
});

import { defineConfig } from "@playwright/test";

import { disposableGuard } from "./src/db/disposable.mjs";
if (process.env.TEST_RUNTIME_URL || process.env.DATABASE_URL) {
  disposableGuard(
    process.env.TEST_RUNTIME_URL,
    process.env.DARSBAR_DISPOSABLE,
    "runtime_test",
  );
  disposableGuard(
    process.env.DATABASE_URL,
    process.env.DARSBAR_DISPOSABLE,
    "fixture",
  );
}
const baseURL = "http://127.0.0.1:3108";

export default defineConfig({
  timeout: 60000,
  testDir: "./tests/e2e",
  webServer: {
    env: process.env.TEST_RUNTIME_URL
      ? {
          DATABASE_URL: process.env.TEST_RUNTIME_URL,
          DARSBAR_BROWSER_TEST: "1",
        }
      : { DARSBAR_BROWSER_TEST: "1" },
    command: "npm start -- --hostname 127.0.0.1 --port 3108",
    url: baseURL,
  },
  use: {
    baseURL,
    serviceWorkers: "block",
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
  },
  projects: [
    {
      name: "mobile",
      use: { viewport: { width: 390, height: 844 }, isMobile: true },
    },
    { name: "desktop", use: { viewport: { width: 1280, height: 800 } } },
  ],
});

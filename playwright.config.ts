import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:3108";

export default defineConfig({
  timeout: 60000,
  testDir: "./tests/e2e",
  webServer: {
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

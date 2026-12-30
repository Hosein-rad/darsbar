import { defineConfig } from "@playwright/test";

if (process.env.TEST_RUNTIME_URL) {
  const target = new URL(process.env.TEST_RUNTIME_URL);
  if (
    target.hostname !== "127.0.0.1" ||
    target.port !== "55432" ||
    target.pathname !== "/darsbar_test" ||
    target.username !== "runtime_test" ||
    target.search
  )
    throw new Error("Expected isolated test runtime");
}
const baseURL = "http://127.0.0.1:3108";

export default defineConfig({
  timeout: 60000,
  testDir: "./tests/e2e",
  webServer: {
    env: process.env.TEST_RUNTIME_URL
      ? { DATABASE_URL: process.env.TEST_RUNTIME_URL }
      : undefined,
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

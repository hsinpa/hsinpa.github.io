import { defineConfig } from "@playwright/test";

// Visual review: screenshots of the built site, run with `pnpm visual`.
export default defineConfig({
  testDir: "./visual",
  globalSetup: "./visual/clearScreenshots.ts",
  use: { baseURL: "http://localhost:4173", browserName: "chromium" },
  webServer: {
    command: "pnpm start --port 4173 --strictPort",
    url: "http://localhost:4173",
  },
  projects: [
    { name: "mobile", use: { viewport: { width: 390, height: 844 } } },
    { name: "tablet", use: { viewport: { width: 768, height: 1024 } } },
    { name: "desktop", use: { viewport: { width: 1440, height: 900 } } },
  ],
});

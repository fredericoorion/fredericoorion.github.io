import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: ".",
  forbidOnly: !!process.env.CI,
  // One at a time, so the speed check isn't slowed down by the others
  workers: 1,
  reporter: process.env.CI ? [["list"], ["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: "http://127.0.0.1:4173",
    screenshot: "only-on-failure",
  },
  webServer: {
    command: "node server.mjs",
    url: "http://127.0.0.1:4173/",
    reuseExistingServer: !process.env.CI,
  },
});

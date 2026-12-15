import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["line"], ["html", { open: "never" }]] : "line",
  use: {
    baseURL: "http://127.0.0.1:4173",
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
    video: "retain-on-failure"
  },
  projects: [
    { name: "phone-webkit", testMatch: /phone\.spec\.js$/, grep: /Parker keeps|wallpaper persists|single home page|Rise glass|stack gestures|live app opening|lock resists taps/, use: { browserName: "webkit", viewport: { width:390, height:844 }, hasTouch:true, isMobile:true } },
    { name: "macbook-air", use: { browserName: "chromium", viewport: { width: 1440, height: 900 } } },
    { name: "compact-mac", use: { browserName: "chromium", viewport: { width: 1280, height: 800 } } }
  ],
  webServer: {
    command: "node scripts/serve.mjs",
    url: "http://127.0.0.1:4173",
    reuseExistingServer: !process.env.CI,
    timeout: 15_000
  }
});


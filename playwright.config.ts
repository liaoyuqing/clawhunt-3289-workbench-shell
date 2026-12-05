import { defineConfig } from "@playwright/test";

const HOST = "127.0.0.1";

export default defineConfig({
  testDir: "e2e",
  timeout: 60_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  workers: 1,
  reporter: [["list"]],
  use: {
    headless: true,
    viewport: { width: 1280, height: 860 },
    baseURL: "http://" + HOST + ":4391",
  },
  // 统一用 439x 冷门口，避免和机器上其他项目的 dev/preview 服务抢 4173。
  webServer: [
    {
      command: "pnpm preview --port 4391 --host 127.0.0.1",
      url: "http://" + HOST + ":4391/login",
      reuseExistingServer: false,
      timeout: 120_000,
    },
    {
      command: "node scripts/serve-subpath.mjs 4392",
      url: "http://" + HOST + ":4392/console/login",
      reuseExistingServer: false,
      timeout: 60_000,
    },
    {
      // Vite 默认只监听 localhost（Windows 上解析为 ::1），Playwright 用 127.0.0.1 探测会连不上。
      command: "pnpm exec vite --port 4393 --strictPort --host 127.0.0.1",
      url: "http://" + HOST + ":4393/login",
      env: { VITE_ROUTE_CONFLICT_DEMO: "1" },
      reuseExistingServer: false,
      timeout: 120_000,
    },
  ],
});

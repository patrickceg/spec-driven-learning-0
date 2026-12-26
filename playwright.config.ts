import { defineConfig } from "@playwright/test";

// GPU flags for headless WebGPU on Linux per README §4 (flag choice: research.md R4)
const chromiumGpuFlags = [
  "--enable-gpu",
  "--use-angle=vulkan",
  "--enable-unsafe-webgpu",
  "--ignore-gpu-blocklist",
];

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 30_000,
  retries: 0,
  workers: 1,
  use: {
    baseURL: "http://localhost:5173",
    browserName: "chromium",
    headless: true,
    launchOptions: {
      args: chromiumGpuFlags,
    },
  },
  webServer: {
    command: "npm run dev -- --port 5173 --strictPort",
    url: "http://localhost:5173",
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});

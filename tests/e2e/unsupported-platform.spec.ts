import { expect, test } from "@playwright/test";

// E2E: unsupported platform — launch with WebGPU unavailable → the
// requirements message is visible (contracts/platform-support.md §3–4;
// quickstart V2c, partially automated per quickstart §3).

test("shows the requirements message when WebGPU is unavailable", async ({ page }) => {
  // Simulate a browser without WebGPU by removing navigator.gpu before any
  // page script runs — the WebGPU check (§1 check 1) must fail.
  await page.addInitScript(() => {
    Object.defineProperty(Navigator.prototype, "gpu", {
      get: () => undefined,
      configurable: true,
    });
  });

  await page.goto("/");

  const message = page.locator("#message-container");
  await expect(message).toBeVisible();

  // The message must state all three requirements regardless of which
  // check failed (contracts/platform-support.md §3).
  const text = message;
  await expect(text).toContainText("Unsupported platform");
  await expect(text).toContainText("Chromium");
  await expect(text).toContainText("Linux");
  await expect(text).toContainText("WebGPU");

  // Instead of the game: no canvas is ever created (no silent WebGL fallback).
  await expect(page.locator("#app canvas")).toHaveCount(0);
});

test("logs the failed detection check to the console without blocking the message", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(Navigator.prototype, "gpu", {
      get: () => undefined,
      configurable: true,
    });
  });

  const consoleErrors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error" || msg.type() === "warning") {
      consoleErrors.push(msg.text());
    }
  });

  await page.goto("/");

  // Message still appears…
  await expect(page.locator("#message-container")).toBeVisible();
  // …and the failure is logged for support/debugging (§3, SHOULD).
  expect(
    consoleErrors.some((entry) => /webgpu/i.test(entry)),
    `expected a WebGPU-related console entry, got: ${JSON.stringify(consoleErrors)}`,
  ).toBe(true);
});

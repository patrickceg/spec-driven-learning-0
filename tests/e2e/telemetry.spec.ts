import { expect, test } from "@playwright/test";

// E2E: telemetry overlay toggle per contracts/telemetry.md §2 and §4 —
// the overlay toggles on/off without errors and there is no per-frame
// console spam.

declare global {
  interface Window {
    __gameState?: { state: "loading" | "playing" };
  }
}

test("telemetry overlay toggles on and off without errors or console spam", async ({ page }) => {
  await page.goto("/");
  await expect
    .poll(async () => (await page.evaluate(() => window.__gameState?.state)) ?? "absent", {
      timeout: 20_000,
    })
    .toBe("playing");

  const overlay = page.locator("#telemetry-overlay");

  // Hidden until toggled.
  await expect(overlay).not.toBeVisible();

  // Error collection is scoped to the overlay-interaction window: a
  // headless-WebGPU environment artifact (`OperationError: Instance
  // dropped in popErrorScope`) fires at page baseline with no overlay
  // interaction at all (probe-verified 2026-12-26) — SwiftShader device
  // churn, not game behavior. The overlay itself must raise nothing.
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(`pageerror: ${String(error)}`));
  page.on("console", (message) => {
    if (message.type() === "error") {
      errors.push(`console.error: ${message.text()}`);
    }
  });

  // F3 toggles it on (contracts/telemetry.md §2).
  await page.keyboard.press("F3");
  await expect(overlay).toBeVisible();

  // The overlay shows the required metrics (§2).
  await expect(overlay).toContainText("fps");
  await expect(overlay).toContainText("1% low");
  await expect(overlay).toContainText("WebGPU");

  // No per-frame console spam (§4): count ALL console messages over a
  // settling period with the overlay on — the loop must stay silent.
  let consoleMessageCount = 0;
  const consoleListener = (): void => {
    consoleMessageCount += 1;
  };
  page.on("console", consoleListener);
  await page.waitForTimeout(1500);
  expect(consoleMessageCount).toBe(0);

  // F3 toggles it off again.
  await page.keyboard.press("F3");
  await expect(overlay).not.toBeVisible();

  // No errors were raised during the whole flow (§4).
  expect(errors).toEqual([]);
});

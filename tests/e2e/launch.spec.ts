import { expect, test } from "@playwright/test";

// E2E: supported launch — the game canvas appears and GameState reaches
// `playing` (contracts/platform-support.md §2, §4; quickstart V1/SC-001).
// The Playwright Chromium launch uses the GPU flags from playwright.config.ts
// (README §4; research.md R4).

declare global {
  interface Window {
    // Test hook installed by src/main.ts so e2e can observe the minimal run
    // state (data-model.md §4).
    __gameState?: { state: "loading" | "playing" };
  }
}

test("launches to interactive gameplay on a supported platform", async ({ page }) => {
  await page.goto("/");

  // Loading indicator shows while the scene initializes (§2 step 1)…
  // then the game canvas appears (renderer created only after the gate).
  await expect(page.locator("#app canvas")).toBeVisible({ timeout: 20_000 });

  // …and GameState transitions loading → playing (data-model.md §4).
  await expect
    .poll(
      async () => (await page.evaluate(() => window.__gameState?.state)) ?? "absent",
      { timeout: 20_000 },
    )
    .toBe("playing");

  // The requirements message must NOT be shown on the supported path.
  await expect(page.locator("#message-container")).not.toBeVisible();
});

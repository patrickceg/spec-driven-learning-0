import { expect, test } from "@playwright/test";

// E2E smoke for the US2 encounter scene (spec US2, FR-002, FR-003):
// the arena and the placeholder enemy render and the game is in the
// `playing` state. The Playwright Chromium launch uses the GPU flags from
// playwright.config.ts (README §4; research.md R4).
//
// No physical controller exists in CI, so the controller-driven combat
// itself is covered by unit tests plus manual scenario V3 (quickstart.md);
// this e2e proves the encounter scene boots and renders (spec edge case:
// the game still reaches `playing` with no pad connected).

declare global {
  interface Window {
    // Test hook installed by src/main.ts (data-model.md §4).
    __gameState?: { state: "loading" | "playing" };
    // Test hook installed by src/main.ts for the encounter scene (US2).
    __encounter?: { enemyVisible: boolean; playerVisible: boolean };
  }
}

test("renders the arena encounter scene with the placeholder enemy", async ({ page }) => {
  await page.goto("/");

  // The renderer is created only after the platform gate passes.
  await expect(page.locator("#app canvas")).toBeVisible({ timeout: 20_000 });

  // The game reaches the playing state — reachable without a controller
  // (spec edge case: launch path testable without a pad).
  await expect
    .poll(async () => (await page.evaluate(() => window.__gameState?.state)) ?? "absent", {
      timeout: 20_000,
    })
    .toBe("playing");

  // The placeholder enemy and the player render in the arena (FR-002/FR-003).
  await expect
    .poll(async () => (await page.evaluate(() => window.__encounter?.enemyVisible)) ?? false, {
      timeout: 10_000,
    })
    .toBe(true);
  await expect
    .poll(async () => (await page.evaluate(() => window.__encounter?.playerVisible)) ?? false, {
      timeout: 10_000,
    })
    .toBe(true);

  // With no controller connected, the connect prompt is shown (spec edge
  // case; contracts/input-mapping.md §1).
  await expect(page.locator("#controller-prompt")).toBeVisible();
});

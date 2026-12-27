import { expect, test } from "@playwright/test";

// E2E: supported launch + frame-1 composition (contracts/platform-support.md
// §2, §4; quickstart V1; SC-001, SC-007; tasks T011/T014). The Playwright
// Chromium launch uses the GPU flags from playwright.config.ts (README §4).
//
// Pixel-size measurements (~78 px tower / ~31 px boiler / ~69 px character
// at 720p) are manual visual validation (documented Test-First exception,
// plan.md Testing (a)) — this spec asserts the automated smoke: the POI
// projects inside the viewport on frame 1 without input.

declare global {
  interface Window {
    // Test hook installed by src/main.ts so e2e can observe the minimal run
    // state (data-model.md §8).
    __gameState?: { state: "loading" | "playing" };
    __slice?: {
      readonly playerPosition: { x: number; y: number; z: number };
      readonly valveState: "unturned" | "turning" | "turned";
      readonly liftState: "bottom" | "rising" | "top";
      readonly waystationVisibleOnFrame1: boolean;
    };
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

test("shows the waystation point of interest on frame 1 without input (SC-001)", async ({
  page,
}) => {
  await page.goto("/");

  await expect
    .poll(
      async () =>
        (await page.evaluate(() => window.__slice?.waystationVisibleOnFrame1)) ?? false,
      { timeout: 20_000 },
    )
    .toBe(true);

  // The player spawns at the map-doc v2 spawn point, on the ground.
  const position = await page.evaluate(() => window.__slice?.playerPosition);
  expect(position).toBeDefined();
  expect(position!.x).toBeCloseTo(75, 0);
  expect(position!.z).toBeCloseTo(132, 0);
  expect(position!.y).toBeCloseTo(0, 1);

  // Slice state starts at the beginning of the progression axis.
  const slice = await page.evaluate(() => ({
    valveState: window.__slice?.valveState,
    liftState: window.__slice?.liftState,
  }));
  expect(slice.valveState).toBe("unturned");
  expect(slice.liftState).toBe("bottom");
});

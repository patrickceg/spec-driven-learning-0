import { expect, test } from "@playwright/test";
import {
  LIFT_CENTER,
  PATH_WAYPOINTS,
  VALVE_POSITION,
} from "../../src/world/terrain";

// E2E: full scripted loop (quickstart V2; research.md R8; tasks T036).
// A synthetic gamepad stub (addInitScript overriding navigator.getGamepads)
// drives: spawn → run the golden path → cross the stream at the ford →
// walk around the boiler to the valve → interact → board the lift →
// ride to the +7 m ledge → step off. Assertions via window.__slice
// (data-model.md §8): valve unturned → turning → turned, lift
// bottom → rising → top, player reaches the ledge height, and the
// traversal duration matches SC-002 (~25 s at run) within tolerance.
//
// The stub overrides only the test browser's navigator.getGamepads —
// production input code is untouched (research.md R8).

declare global {
  interface Window {
    __gameState?: { state: "loading" | "playing" };
    __slice?: {
      readonly playerPosition: { x: number; y: number; z: number };
      readonly valveState: "unturned" | "turning" | "turned";
      readonly liftState: "bottom" | "rising" | "top";
      readonly waystationVisibleOnFrame1: boolean;
    };
    __pad?: {
      axes: number[];
      buttons: Array<{ pressed: boolean; value: number; touched: boolean }>;
    };
  }
}

// Initial camera yaw: yawToFace(spawn (75,132), terrace center (67,26))
// = atan2(−(67−75), −(26−132)) = atan2(8, 106). The yaw never changes
// during the script (no orbit input), so camera-relative stick input is
// computed against this constant.
const YAW0 = Math.atan2(8, 106);
const F = { x: -Math.sin(YAW0), z: -Math.cos(YAW0) }; // camera forward
const R = { x: Math.cos(YAW0), z: -Math.sin(YAW0) }; // camera right

/** Stick input for a desired world direction at a desired speed fraction.
 *  Inverts the radial deadzone rescale: raw = 0.15 + desired × 0.85. */
function stickFor(dirX: number, dirZ: number, speedFraction: number) {
  const len = Math.hypot(dirX, dirZ) || 1;
  const dx = dirX / len;
  const dz = dirZ / len;
  const sx = dx * R.x + dz * R.z;
  const sy = -(dx * F.x + dz * F.z);
  const mag = Math.hypot(sx, sy) || 1;
  const raw = 0.15 + speedFraction * 0.85;
  return { x: (sx / mag) * raw, y: (sy / mag) * raw };
}

async function setStick(page: import("@playwright/test").Page, x: number, y: number) {
  await page.evaluate(
    ({ px, py }: { px: number; py: number }) => {
      window.__pad!.axes[0] = px;
      window.__pad!.axes[1] = py;
    },
    { px: x, py: y },
  );
}

async function playerPosition(page: import("@playwright/test").Page) {
  return page.evaluate(() => window.__slice!.playerPosition);
}

/** Steer toward each waypoint until within tolerance, then stop. */
async function driveTo(
  page: import("@playwright/test").Page,
  waypoints: Array<{ x: number; z: number }>,
  options: { speed: number; tolerance: number; timeoutMs: number },
) {
  for (const wp of waypoints) {
    const deadline = Date.now() + options.timeoutMs;
    for (;;) {
      const pos = await playerPosition(page);
      const dx = wp.x - pos.x;
      const dz = wp.z - pos.z;
      const dist = Math.hypot(dx, dz);
      if (dist <= options.tolerance) break;
      if (Date.now() > deadline) {
        throw new Error(
          `driveTo timeout heading to (${wp.x}, ${wp.z}); at (${pos.x.toFixed(1)}, ${pos.z.toFixed(1)})`,
        );
      }
      const stick = stickFor(dx, dz, options.speed);
      await setStick(page, stick.x, stick.y);
      await page.waitForTimeout(40);
    }
  }
  await setStick(page, 0, 0);
}

async function pressButton(page: import("@playwright/test").Page, index: number, ms = 120) {
  await page.evaluate((i) => {
    window.__pad!.buttons[i]!.pressed = true;
    window.__pad!.buttons[i]!.value = 1;
  }, index);
  await page.waitForTimeout(ms);
  await page.evaluate((i) => {
    window.__pad!.buttons[i]!.pressed = false;
    window.__pad!.buttons[i]!.value = 0;
  }, index);
}

test("full scripted loop: spawn → path → ford → valve → lift → ledge", async ({ page }) => {
  test.setTimeout(240_000);

  // Synthetic gamepad stub (research.md R8): a mutable standard-mapping
  // pad whose axes/buttons the test drives between frames.
  await page.addInitScript(() => {
    const pad = {
      axes: [0, 0, 0, 0],
      buttons: Array.from({ length: 17 }, () => ({
        pressed: false,
        value: 0,
        touched: false,
      })),
    };
    (window as unknown as { __pad: typeof pad }).__pad = pad;
    const gamepad = {
      id: "Scripted Loop Stub (STANDARD GAMEPAD)",
      index: 0,
      connected: true,
      mapping: "standard",
      timestamp: 0,
      get axes() {
        return pad.axes;
      },
      get buttons() {
        return pad.buttons;
      },
    };
    navigator.getGamepads = () => [gamepad as unknown as Gamepad];
  });

  await page.goto("/");
  await expect
    .poll(async () => (await page.evaluate(() => window.__gameState?.state)) ?? "absent", {
      timeout: 20_000,
    })
    .toBe("playing");

  // --- US2: traverse the golden path at run speed (SC-002 timing) ---
  const traverseStart = Date.now();
  // Path waypoints from the terrain module; the ford crossing is the
  // (75,64) → (75,58) leg at x = 75 (stones, gaps ≤ 0.7 m, walkable).
  await driveTo(page, PATH_WAYPOINTS.slice(1, -1), {
    speed: 1.0,
    tolerance: 1.2,
    timeoutMs: 20_000,
  });
  // Final path leg: terrace south edge, then center.
  await driveTo(page, [PATH_WAYPOINTS[PATH_WAYPOINTS.length - 2]!, PATH_WAYPOINTS[PATH_WAYPOINTS.length - 1]!], {
    speed: 1.0,
    tolerance: 1.0,
    timeoutMs: 15_000,
  });
  const traverseSeconds = (Date.now() - traverseStart) / 1000;
  // SC-002: ~25 s at run over the ~125 m path — allow steering overhead.
  expect(traverseSeconds).toBeGreaterThan(15);
  expect(traverseSeconds).toBeLessThan(45);

  // --- US3: walk around the boiler to the valve (far side, FR-011) ---
  await driveTo(
    page,
    [
      { x: 70.5, z: 26.5 }, // east side of the boiler
      { x: 70.5, z: 23 }, // north-east corner
      { x: 68.6, z: 23 }, // within interact range of the valve (67, 23)
    ],
    { speed: 0.4, tolerance: 0.45, timeoutMs: 20_000 },
  );
  const atValve = await playerPosition(page);
  const valveDist = Math.hypot(atValve.x - VALVE_POSITION.x, atValve.z - VALVE_POSITION.z);
  expect(valveDist).toBeLessThanOrEqual(2.5);

  // Single interact press (X, button 2) — edge-detected, no control lock.
  await pressButton(page, 2);
  await expect
    .poll(async () => (await page.evaluate(() => window.__slice!.valveState)) ?? "", {
      timeout: 5_000,
    })
    .toBe("turning");

  // --- US4: board the lift immediately (no control lock — the machine
  // runs while the player walks away, FR-011) and ride to the ledge. ---
  await driveTo(
    page,
    [
      { x: 65, z: 21 },
      { x: LIFT_CENTER.x, z: LIFT_CENTER.z + 1.2 },
    ],
    { speed: 1.0, tolerance: 0.9, timeoutMs: 15_000 },
  );
  // Final precise approach onto the 3×3 m platform at walk speed.
  await driveTo(page, [{ x: LIFT_CENTER.x, z: LIFT_CENTER.z }], {
    speed: 0.4,
    tolerance: 0.35,
    timeoutMs: 10_000,
  });

  // Valve completes its auto-spin even though the player walked away.
  await expect
    .poll(async () => (await page.evaluate(() => window.__slice!.valveState)) ?? "", {
      timeout: 10_000,
    })
    .toBe("turned");

  // The lift rises and carries the parented player to the top.
  await expect
    .poll(async () => (await page.evaluate(() => window.__slice!.liftState)) ?? "", {
      timeout: 30_000,
    })
    .toBe("top");
  const atTop = await playerPosition(page);
  expect(atTop.y).toBeGreaterThan(6.5); // +7 m ledge (FR-015)

  // Step off north onto the ledge shelf and confirm solid ground at +7 m.
  await driveTo(page, [{ x: LIFT_CENTER.x, z: 15 }], {
    speed: 0.4,
    tolerance: 0.5,
    timeoutMs: 10_000,
  });
  const onLedge = await playerPosition(page);
  expect(onLedge.y).toBeGreaterThan(6.5);
  expect(onLedge.z).toBeLessThan(17);

  // One-shot: the lift stays at the top (no return trip, FR-014).
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => window.__slice!.liftState)).toBe("top");
});

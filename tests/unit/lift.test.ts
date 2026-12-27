import { describe, expect, it } from "vitest";
import { createEventBus } from "../../src/core/events";
import {
  createLift,
  LIFT_HEIGHT,
  LIFT_RIDE_MS,
  LIFT_SPEED,
  liftHeightAt,
  liftVerticalVelocityAt,
} from "../../src/game/lift";
import { createPlayer, JUMP_V0 } from "../../src/game/player";
import { createSliceState, LIFT_START_DELAY_MS, TURN_DURATION_MS } from "../../src/slice/state";
import { createWorldQuery, LIFT_CENTER, LIFT_PLATFORM_SIZE } from "../../src/world/terrain";

// Lift (data-model.md §5; research.md R3; contracts/slice-state.md §3;
// tasks T030/T032): kinematic moving platform, position a pure function
// of elapsed time (1.0 m/s, 0.5 s ease-in/ease-out, +7 m, ~7.5 s ride),
// one-shot bottom → rising → top, player parenting with control retained,
// step-off anytime, jump while riding adds the lift vertical velocity
// (unit-test-only per spec clarification). Spec FR-014, FR-015.

const DT = 16;

function activatedState() {
  const sliceState = createSliceState();
  sliceState.pressInteract(true);
  sliceState.update(TURN_DURATION_MS); // → turned
  return sliceState;
}

describe("lift kinematics — pure position function (data-model.md §5)", () => {
  it("pins +7 m at 1.0 m/s with a ~7.5 s ride (FR-014, FR-015)", () => {
    expect(LIFT_HEIGHT).toBeCloseTo(7, 6);
    expect(LIFT_SPEED).toBeCloseTo(1.0, 6);
    expect(LIFT_RIDE_MS).toBeGreaterThanOrEqual(7000);
    expect(LIFT_RIDE_MS).toBeLessThanOrEqual(8000);
  });

  it("eases in over 0.5 s: quadratic height, ramping velocity", () => {
    expect(liftHeightAt(0)).toBe(0);
    expect(liftHeightAt(250)).toBeCloseTo(0.0625, 6); // t² at t=0.25
    expect(liftVerticalVelocityAt(250)).toBeCloseTo(0.5, 6);
    expect(liftHeightAt(500)).toBeCloseTo(0.25, 6);
    expect(liftVerticalVelocityAt(500)).toBeCloseTo(1.0, 6);
  });

  it("cruises at 1.0 m/s through the middle", () => {
    expect(liftVerticalVelocityAt(3000)).toBeCloseTo(1.0, 6);
    expect(liftHeightAt(3000)).toBeCloseTo(0.25 + 2.5, 6);
  });

  it("eases out over the final 0.5 s and stops exactly at +7 m", () => {
    expect(liftHeightAt(7250)).toBeCloseTo(7 - 0.0625, 6);
    expect(liftVerticalVelocityAt(7250)).toBeCloseTo(0.5, 6);
    expect(liftHeightAt(7500)).toBeCloseTo(7, 6);
    expect(liftVerticalVelocityAt(7500)).toBeCloseTo(0, 6);
    expect(liftHeightAt(9000)).toBeCloseTo(7, 6); // stays at the top
  });

  it("is monotonic non-decreasing over the whole ride", () => {
    let prev = -Infinity;
    for (let t = 0; t <= 8000; t += 50) {
      const h = liftHeightAt(t);
      expect(h).toBeGreaterThanOrEqual(prev - 1e-9);
      prev = h;
    }
  });
});

describe("Lift state and events (contracts/slice-state.md §3)", () => {
  it("mirrors the slice-state lift state and platform position", () => {
    const sliceState = createSliceState();
    const bus = createEventBus();
    const lift = createLift({ sliceState, eventBus: bus });
    expect(lift.liftState).toBe("bottom");
    expect(lift.platformTop()).toBeCloseTo(0, 6);

    sliceState.pressInteract(true);
    sliceState.update(TURN_DURATION_MS + LIFT_START_DELAY_MS);
    expect(lift.liftState).toBe("rising");

    sliceState.update(LIFT_RIDE_MS);
    expect(lift.liftState).toBe("top");
    expect(lift.platformTop()).toBeCloseTo(LIFT_HEIGHT, 6);
    expect(lift.verticalVelocity()).toBeCloseTo(0, 6);
  });

  it("publishes liftArrived exactly once on arrival", () => {
    const sliceState = activatedState();
    const bus = createEventBus();
    const positions: unknown[] = [];
    bus.on("liftArrived", (p) => positions.push(p.position));
    const lift = createLift({ sliceState, eventBus: bus });
    const player = createPlayer({ x: LIFT_CENTER.x, y: 0, z: LIFT_CENTER.z });
    sliceState.update(LIFT_START_DELAY_MS + LIFT_RIDE_MS);
    lift.update(player);
    lift.update(player);
    lift.update(player);
    expect(positions.length).toBe(1);
  });

  it("is one-shot: stays at the top with no return trip", () => {
    const sliceState = activatedState();
    const bus = createEventBus();
    const lift = createLift({ sliceState, eventBus: bus });
    sliceState.update(LIFT_START_DELAY_MS + LIFT_RIDE_MS + 10_000);
    expect(lift.liftState).toBe("top");
    expect(lift.platformTop()).toBeCloseTo(LIFT_HEIGHT, 6);
  });

  it("contains points within the 3×3 m platform footprint only", () => {
    const sliceState = createSliceState();
    const lift = createLift({ sliceState, eventBus: createEventBus() });
    const half = LIFT_PLATFORM_SIZE / 2;
    expect(lift.contains(LIFT_CENTER.x, LIFT_CENTER.z)).toBe(true);
    expect(lift.contains(LIFT_CENTER.x + half, LIFT_CENTER.z)).toBe(true);
    expect(lift.contains(LIFT_CENTER.x + half + 0.1, LIFT_CENTER.z)).toBe(false);
    expect(lift.contains(LIFT_CENTER.x, LIFT_CENTER.z + 10)).toBe(false);
  });
});

describe("player parenting (FR-014, research.md R3)", () => {
  function rig() {
    const sliceState = activatedState();
    const bus = createEventBus();
    const lift = createLift({ sliceState, eventBus: bus });
    const world = createWorldQuery();
    const player = createPlayer({ x: LIFT_CENTER.x, y: 0, z: LIFT_CENTER.z });
    return { sliceState, lift, world, player };
  }

  function frame(
    r: ReturnType<typeof rig>,
    input: { moveX?: number; moveY?: number; jumpPressed?: boolean } = {},
  ) {
    r.sliceState.update(DT);
    r.player.update(
      {
        moveX: input.moveX ?? 0,
        moveY: input.moveY ?? 0,
        jumpPressed: input.jumpPressed ?? false,
        cameraYaw: 0,
        platform: r.lift.platformInfo(),
      },
      DT,
      r.world,
    );
    r.lift.update(r.player);
  }

  it("carries the player up with the per-frame platform delta", () => {
    const r = rig();
    // Wait out the chain delay, then ride ~2 s.
    for (let i = 0; i < Math.ceil(LIFT_START_DELAY_MS / DT); i++) frame(r);
    const startY = r.player.position.y;
    for (let i = 0; i < 125; i++) frame(r); // ~2 s of rise
    expect(r.player.position.y).toBeGreaterThan(startY + 1.5);
    expect(r.player.movementState).toBe("riding");
    expect(r.lift.riderParented).toBe(true);
    // Player stays on the platform top (within a frame of delta).
    expect(Math.abs(r.player.position.y - r.lift.platformTop())).toBeLessThan(0.05);
  });

  it("keeps player control throughout the ride", () => {
    const r = rig();
    for (let i = 0; i < Math.ceil(LIFT_START_DELAY_MS / DT) + 60; i++) frame(r);
    const x0 = r.player.position.x;
    for (let i = 0; i < 60; i++) frame(r, { moveX: 1 }); // steer east on the platform
    expect(r.player.position.x).toBeGreaterThan(x0 + 0.5);
    expect(r.player.movementState).toBe("riding");
  });

  it("allows stepping off anytime mid-ride (no fall damage)", () => {
    const r = rig();
    for (let i = 0; i < Math.ceil(LIFT_START_DELAY_MS / DT) + 120; i++) frame(r);
    expect(r.player.position.y).toBeGreaterThan(1);
    // Walk south (+z) off the platform onto the terrace.
    for (let i = 0; i < 400; i++) frame(r, { moveY: 1 });
    expect(r.player.movementState).not.toBe("riding");
    expect(r.player.position.y).toBeCloseTo(0, 1); // landed on the terrace
    expect(r.lift.riderParented).toBe(false);
  });

  it("adds the lift vertical velocity to a jump while riding", () => {
    const r = rig();
    for (let i = 0; i < Math.ceil(LIFT_START_DELAY_MS / DT) + 60; i++) frame(r);
    expect(r.player.movementState).toBe("riding");
    const liftVV = r.lift.verticalVelocity();
    expect(liftVV).toBeCloseTo(LIFT_SPEED, 6); // mid-cruise
    frame(r, { jumpPressed: true });
    // JUMP_V0 + liftVV, minus one frame of gravity integration.
    expect(r.player.velocity.y).toBeCloseTo(JUMP_V0 + liftVV, 0);
    expect(r.player.movementState).toBe("airborne");
  });

  it("delivers the player to the +7 m ledge at the top", () => {
    const r = rig();
    const totalFrames = Math.ceil((LIFT_START_DELAY_MS + LIFT_RIDE_MS + 500) / DT);
    for (let i = 0; i < totalFrames; i++) frame(r);
    expect(r.lift.liftState).toBe("top");
    expect(r.player.position.y).toBeCloseTo(LIFT_HEIGHT, 1);
  });
});

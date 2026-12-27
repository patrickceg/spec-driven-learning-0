import { describe, expect, it } from "vitest";
import {
  advancePhase,
  contactFootOffset,
  limbSwingAngle,
  MAX_SWING_ANGLE,
  poseRate,
  STRIDE_LENGTH,
} from "../../src/game/character-visual";
import { RUN_SPEED, WALK_SPEED } from "../../src/game/player";

// Character pose math (spec FR-018; research.md R5/R6; tasks T019/T024):
// swing phase rate linear in speed (rate = speed / strideLength),
// invariant rate/speed ratio between walk and run, rate → 0 at rest,
// continuous through the walk→run accel ramp, contact-phase foot velocity
// matches ground velocity (no foot-sliding), angles bounded, NaN-free.

describe("poseRate (FR-018)", () => {
  it("is linear in speed: rate = speed / strideLength", () => {
    expect(poseRate(WALK_SPEED)).toBeCloseTo(WALK_SPEED / STRIDE_LENGTH, 9);
    expect(poseRate(RUN_SPEED)).toBeCloseTo(RUN_SPEED / STRIDE_LENGTH, 9);
    expect(poseRate(3.3)).toBeCloseTo(3.3 / STRIDE_LENGTH, 9);
  });

  it("keeps an invariant rate/speed ratio between walk 2.0 and run 5.0", () => {
    const walkRatio = poseRate(WALK_SPEED) / WALK_SPEED;
    const runRatio = poseRate(RUN_SPEED) / RUN_SPEED;
    expect(walkRatio).toBeCloseTo(runRatio, 9);
    expect(walkRatio).toBeCloseTo(1 / STRIDE_LENGTH, 9);
  });

  it("goes to zero at rest", () => {
    expect(poseRate(0)).toBe(0);
  });
});

describe("advancePhase (FR-018, FR-005 ramp continuity)", () => {
  it("advances the phase by rate × dt and wraps into [0, 1)", () => {
    const next = advancePhase(0.25, WALK_SPEED, 0.1);
    expect(next).toBeCloseTo((0.25 + poseRate(WALK_SPEED) * 0.1) % 1, 9);
    expect(advancePhase(0.99, RUN_SPEED, 1)).toBeGreaterThanOrEqual(0);
    expect(advancePhase(0.99, RUN_SPEED, 1)).toBeLessThan(1);
  });

  it("is continuous through the walk→run acceleration ramp", () => {
    // Accelerating 2.0 → 5.0 m/s over 0.12 s (25 m/s²): the accumulated
    // phase must equal the integral of rate(speed) — no jumps or resets.
    let phase = 0;
    let speed = WALK_SPEED;
    const dt = 0.001;
    let expectedIntegral = 0;
    for (let i = 0; i < 120; i++) {
      phase = advancePhase(phase, speed, dt);
      expectedIntegral += poseRate(speed) * dt;
      speed = Math.min(RUN_SPEED, speed + 25 * dt);
    }
    expect(phase).toBeCloseTo(expectedIntegral % 1, 6);
  });
});

describe("contactFootOffset — no foot-sliding (FR-018)", () => {
  it("moves the contact foot backward at exactly the ground speed", () => {
    // During contact (phase ∈ [0, 0.5]) the foot offset decreases linearly
    // from +stride/2 to −stride/2; d(offset)/dt = −stride × rate = −speed,
    // so the foot's world velocity (body speed + offset rate) is zero.
    for (const speed of [WALK_SPEED, 3.0, RUN_SPEED]) {
      const rate = poseRate(speed);
      const dt = 0.001;
      const phi = 0.25; // mid-contact
      const derivative =
        (contactFootOffset(phi + (rate * dt) / 2) -
          contactFootOffset(phi - (rate * dt) / 2)) /
        dt;
      expect(derivative).toBeCloseTo(-speed, 3);
    }
  });

  it("spans half a stride length across the contact phase", () => {
    // rate = speed / strideLength cycles/s → contact lasts 0.5/rate s, so a
    // planted foot travels speed × 0.5/rate = strideLength/2 relative to
    // the body during contact.
    const span = contactFootOffset(0) - contactFootOffset(0.5);
    expect(span).toBeCloseTo(STRIDE_LENGTH / 2, 9);
  });

  it("is continuous at the contact→swing boundary", () => {
    expect(contactFootOffset(0.5 - 1e-9)).toBeCloseTo(contactFootOffset(0.5 + 1e-9), 6);
    expect(contactFootOffset(1 - 1e-9)).toBeCloseTo(contactFootOffset(0), 6);
  });
});

describe("limbSwingAngle (FR-018)", () => {
  it("stays bounded within ±MAX_SWING_ANGLE", () => {
    for (let i = 0; i < 100; i++) {
      const angle = limbSwingAngle(i / 100);
      expect(Math.abs(angle)).toBeLessThanOrEqual(MAX_SWING_ANGLE + 1e-9);
    }
  });

  it("is NaN-free across the whole phase range", () => {
    for (let i = 0; i < 20; i++) {
      expect(Number.isNaN(limbSwingAngle(i / 20))).toBe(false);
    }
  });

  it("keeps the pose pipeline NaN-free at rest and at run speed", () => {
    for (const speed of [0, 0.5, WALK_SPEED, 3.7, RUN_SPEED]) {
      expect(Number.isNaN(poseRate(speed))).toBe(false);
      expect(Number.isNaN(advancePhase(0.3, speed, 0.016))).toBe(false);
      expect(Number.isNaN(contactFootOffset(0.3))).toBe(false);
    }
  });

  it("swings opposite arms against legs (contralateral gait)", () => {
    // Same phase, opposite limb pair → opposite angles.
    const leg = limbSwingAngle(0.25);
    const arm = limbSwingAngle(0.75);
    expect(Math.sign(leg)).toBe(-Math.sign(arm));
  });
});

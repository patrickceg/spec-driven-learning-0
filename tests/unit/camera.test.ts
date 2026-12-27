import { describe, expect, it } from "vitest";
import {
  CAMERA_BACK,
  CAMERA_UP,
  createCameraRig,
  FOLLOW_TAU,
  LOOK_AHEAD_MAX,
  ORBIT_MAX_RATE,
  ORBIT_RAMP_SECONDS,
  PITCH_RADIANS,
  VFOV_DEGREES,
  yawToFace,
} from "../../src/render/camera";
import { RUN_SPEED, WALK_SPEED } from "../../src/game/player";
import { spawnPoint, TERRACE_CENTER } from "../../src/world/terrain";

// Drone follow camera rig (data-model.md §2; research.md R4; tasks
// T009/T012): yaw-only orbit (max 135°/s, 0.1 s ramp), spring-smoothed
// follow (~0.2 s time constant), speed-scaled look-ahead ≤ 1.5 m, fixed
// pitch, vFOV 50°. Spec FR-016, FR-017 (no collision handling).

const DT = 16; // ms

function step(rig: ReturnType<typeof createCameraRig>, frames: number, orbit = 0, vel = { x: 0, y: 0, z: 0 }, pos = { x: 0, y: 0, z: 0 }) {
  for (let i = 0; i < frames; i++) {
    rig.update(DT, pos, vel, orbit);
  }
}

describe("camera constants (FR-016, game-feel DECIDED §1)", () => {
  it("pins 17 m back / 8.5 m up, pitch ~26.6°, vFOV 50°", () => {
    expect(CAMERA_BACK).toBeCloseTo(17, 6);
    expect(CAMERA_UP).toBeCloseTo(8.5, 6);
    expect((PITCH_RADIANS * 180) / Math.PI).toBeCloseTo(26.565, 2);
    expect(VFOV_DEGREES).toBeCloseTo(50, 6);
  });

  it("pins orbit max 135°/s with a 0.1 s ramp and 0.2 s follow constant", () => {
    expect((ORBIT_MAX_RATE * 180) / Math.PI).toBeCloseTo(135, 6);
    expect(ORBIT_RAMP_SECONDS).toBeCloseTo(0.1, 6);
    expect(FOLLOW_TAU).toBeCloseTo(0.2, 6);
    expect(LOOK_AHEAD_MAX).toBeCloseTo(1.5, 6);
  });
});

describe("CameraRig.yaw orbit (data-model.md §2)", () => {
  it("orbits at up to 135°/s at full stick deflection", () => {
    const rig = createCameraRig({ initialYaw: 0, playerPos: { x: 0, y: 0, z: 0 } });
    step(rig, 60, 1); // ~1 s at full deflection (after the 0.1 s ramp)
    const turned = rig.yaw;
    // Ramp costs ~half a ramp-interval of rate: ≈ max*(1 − 0.05) rad.
    expect(turned).toBeGreaterThan(ORBIT_MAX_RATE * 0.9);
    expect(turned).toBeLessThanOrEqual(ORBIT_MAX_RATE * 1.05);
  });

  it("ramps the orbit rate in over 0.1 s (no jerk)", () => {
    const rig = createCameraRig({ initialYaw: 0, playerPos: { x: 0, y: 0, z: 0 } });
    // One frame in: rate is still ramping, so yaw moved less than max*dt.
    rig.update(DT, { x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }, 1);
    const firstFrame = rig.yaw;
    expect(firstFrame).toBeGreaterThan(0);
    expect(firstFrame).toBeLessThan(ORBIT_MAX_RATE * (DT / 1000));
  });

  it("does not orbit without stick input", () => {
    const rig = createCameraRig({ initialYaw: 0.5, playerPos: { x: 0, y: 0, z: 0 } });
    step(rig, 60, 0);
    expect(rig.yaw).toBeCloseTo(0.5, 9);
  });

  it("orbits the other way on negative input", () => {
    const rig = createCameraRig({ initialYaw: 0, playerPos: { x: 0, y: 0, z: 0 } });
    step(rig, 60, -1);
    expect(rig.yaw).toBeLessThan(0);
  });
});

describe("CameraRig.position spring follow (data-model.md §2)", () => {
  it("starts at the ideal offset behind/above the player (frame-1 composition)", () => {
    const rig = createCameraRig({ initialYaw: 0, playerPos: { x: 75, y: 0, z: 132 } });
    expect(rig.position.x).toBeCloseTo(75, 6);
    expect(rig.position.y).toBeCloseTo(CAMERA_UP, 6);
    expect(rig.position.z).toBeCloseTo(132 + CAMERA_BACK, 6);
  });

  it("smooths toward the target with a ~0.2 s time constant, no overshoot", () => {
    const rig = createCameraRig({ initialYaw: 0, playerPos: { x: 0, y: 0, z: 0 } });
    // Player teleports 10 m north (−z); the camera must ease after it.
    const target = { x: 0, y: 0, z: -10 };
    let prevDist = Math.hypot(rig.position.x - target.x, rig.position.z - (target.z + CAMERA_BACK));
    let overshot = false;
    for (let i = 0; i < 200; i++) {
      rig.update(DT, target, { x: 0, y: 0, z: 0 }, 0);
      const dist = Math.hypot(rig.position.x - target.x, rig.position.z - (target.z + CAMERA_BACK));
      if (dist > prevDist + 1e-9) overshot = true;
      prevDist = dist;
    }
    expect(overshot).toBe(false); // critically damped: monotonic approach
    expect(prevDist).toBeLessThan(0.01); // settled within ~3 s
  });

  it("closes ~63% of the gap after one time constant (critically damped step)", () => {
    const rig = createCameraRig({ initialYaw: 0, playerPos: { x: 0, y: 0, z: 0 } });
    const target = { x: 0, y: 0, z: -10 };
    // Critically damped step response: remaining fraction at t=τ is
    // (1 + ωt·e^(−ωt)) with ω = 1/τ → (1+1)·e^−1 ≈ 0.736 remaining.
    const frames = Math.round((FOLLOW_TAU * 1000) / DT);
    for (let i = 0; i < frames; i++) {
      rig.update(DT, target, { x: 0, y: 0, z: 0 }, 0);
    }
    const remaining = Math.abs(rig.position.z - (target.z + CAMERA_BACK)) / 10;
    expect(remaining).toBeCloseTo(2 * Math.exp(-1), 1);
  });
});

describe("CameraRig.lookAheadOffset (data-model.md §2)", () => {
  it("is zero at rest", () => {
    const rig = createCameraRig({ initialYaw: 0, playerPos: { x: 0, y: 0, z: 0 } });
    step(rig, 10, 0, { x: 0, y: 0, z: 0 });
    expect(Math.hypot(rig.lookAheadOffset.x, rig.lookAheadOffset.z)).toBeCloseTo(0, 9);
  });

  it("scales linearly with speed up to the 1.5 m cap", () => {
    const rig = createCameraRig({ initialYaw: 0, playerPos: { x: 0, y: 0, z: 0 } });
    step(rig, 10, 0, { x: 0, y: 0, z: -WALK_SPEED });
    const atWalk = Math.hypot(rig.lookAheadOffset.x, rig.lookAheadOffset.z);
    expect(atWalk).toBeCloseTo((LOOK_AHEAD_MAX * WALK_SPEED) / RUN_SPEED, 6);

    const rig2 = createCameraRig({ initialYaw: 0, playerPos: { x: 0, y: 0, z: 0 } });
    step(rig2, 10, 0, { x: 0, y: 0, z: -RUN_SPEED });
    const atRun = Math.hypot(rig2.lookAheadOffset.x, rig2.lookAheadOffset.z);
    expect(atRun).toBeCloseTo(LOOK_AHEAD_MAX, 6);
  });

  it("points in the movement direction", () => {
    const rig = createCameraRig({ initialYaw: 0, playerPos: { x: 0, y: 0, z: 0 } });
    step(rig, 10, 0, { x: 3, y: 0, z: 0 }); // moving east
    expect(rig.lookAheadOffset.x).toBeGreaterThan(0);
    expect(Math.abs(rig.lookAheadOffset.z)).toBeLessThan(1e-9);
  });
});

describe("CameraRig.pitch and initial yaw (FR-002, FR-016)", () => {
  it("keeps the pitch constant", () => {
    const rig = createCameraRig({ initialYaw: 0, playerPos: { x: 0, y: 0, z: 0 } });
    expect(rig.pitch).toBeCloseTo(PITCH_RADIANS, 9);
    step(rig, 60, 1, { x: 1, y: 0, z: -1 });
    expect(rig.pitch).toBeCloseTo(PITCH_RADIANS, 9);
  });

  it("yawToFace places the camera behind the player facing the target", () => {
    // Spawn (75, 132) → terrace center (67, 26): the frame-1 composition
    // looks north-northwest toward the waystation (FR-002, SC-001).
    const yaw = yawToFace(spawnPoint, { x: TERRACE_CENTER.x, y: 0, z: TERRACE_CENTER.z });
    const rig = createCameraRig({ initialYaw: yaw, playerPos: spawnPoint });
    // Camera sits opposite the target direction, 17 m back / 8.5 m up.
    const toTargetX = TERRACE_CENTER.x - spawnPoint.x;
    const toTargetZ = TERRACE_CENTER.z - spawnPoint.z;
    const len = Math.hypot(toTargetX, toTargetZ);
    const camDirX = (rig.position.x - spawnPoint.x) / CAMERA_BACK;
    const camDirZ = (rig.position.z - spawnPoint.z) / CAMERA_BACK;
    // Camera offset direction is opposite the spawn→target direction.
    expect(camDirX).toBeCloseTo(-toTargetX / len, 6);
    expect(camDirZ).toBeCloseTo(-toTargetZ / len, 6);
    expect(rig.position.y).toBeCloseTo(CAMERA_UP, 6);
  });
});

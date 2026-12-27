// Drone follow camera rig (src/render/camera.ts per plan.md Project
// Structure). data-model.md §2; research.md R4 — custom rig, no camera
// middleware, no collision/occlusion handling (FR-017, accepted limit).
// Pure math on plain Vec3 so Vitest can test it without a GPU or DOM;
// src/main.ts applies the result to the three.js camera. All values are
// the game-feel DECIDED numbers (§1/§3): 17 m back / 8.5 m up, pitch fixed
// ~26.6° down, yaw-only orbit max 135°/s with 0.1 s ramp, follow spring
// ~0.2 s time constant, look-ahead ≤ 1.5 m scaled by speed, vFOV 50°.

import { RUN_SPEED } from "../game/player";
import type { Vec3 } from "../world/terrain";

export const CAMERA_BACK = 17;
export const CAMERA_UP = 8.5;
/** Fixed pitch: atan(8.5 / 17) ≈ 26.565° down (FR-016). */
export const PITCH_RADIANS = Math.atan2(CAMERA_UP, CAMERA_BACK);
export const VFOV_DEGREES = 50;
export const ORBIT_MAX_RATE = (135 * Math.PI) / 180; // rad/s
export const ORBIT_RAMP_SECONDS = 0.1;
export const FOLLOW_TAU = 0.2; // s — follow spring time constant
export const LOOK_AHEAD_MAX = 1.5; // m

export interface CameraRig {
  /** Orbit angle in radians; exposed for camera-relative movement (R7). */
  yaw: number;
  /** Spring-smoothed follow position. */
  readonly position: Vec3;
  /** Movement-direction look-ahead offset, ≤ LOOK_AHEAD_MAX, 0 at rest. */
  readonly lookAheadOffset: Vec3;
  /** Fixed downward pitch in radians (no pitch orbit this slice). */
  readonly pitch: number;
  update(dtMs: number, playerPos: Vec3, playerVel: Vec3, orbitInput: number): void;
}

/**
 * Yaw that places the camera behind `from`, looking toward `to`
 * (FR-002 frame-1 composition: spawn faces the waystation).
 */
export function yawToFace(from: Vec3, to: Vec3): number {
  return Math.atan2(-(to.x - from.x), -(to.z - from.z));
}

/** Ideal (unsmoothed) camera offset for a yaw: behind + above the player. */
export function cameraOffset(yaw: number): Vec3 {
  return {
    x: CAMERA_BACK * Math.sin(yaw),
    y: CAMERA_UP,
    z: CAMERA_BACK * Math.cos(yaw),
  };
}

export function createCameraRig(options: {
  initialYaw: number;
  playerPos: Vec3;
}): CameraRig {
  let yaw = options.initialYaw;
  const offset = cameraOffset(yaw);
  const position: Vec3 = {
    x: options.playerPos.x + offset.x,
    y: options.playerPos.y + offset.y,
    z: options.playerPos.z + offset.z,
  };
  const lookAheadOffset: Vec3 = { x: 0, y: 0, z: 0 };
  // Spring velocity of (position − target), per component.
  const springVel: Vec3 = { x: 0, y: 0, z: 0 };
  let orbitRate = 0;

  return {
    get yaw() {
      return yaw;
    },
    set yaw(value: number) {
      yaw = value;
    },
    get position() {
      return position;
    },
    get lookAheadOffset() {
      return lookAheadOffset;
    },
    get pitch() {
      return PITCH_RADIANS;
    },

    update(dtMs, playerPos, playerVel, orbitInput) {
      const dt = dtMs / 1000;

      // 1. Yaw orbit with a linear input ramp (0.1 s to max rate).
      const clamped = Math.min(Math.max(orbitInput, -1), 1);
      const targetRate = clamped * ORBIT_MAX_RATE;
      const slew = ORBIT_MAX_RATE / ORBIT_RAMP_SECONDS;
      if (orbitRate < targetRate) {
        orbitRate = Math.min(targetRate, orbitRate + slew * dt);
      } else {
        orbitRate = Math.max(targetRate, orbitRate - slew * dt);
      }
      yaw += orbitRate * dt;

      // 2. Spring-smoothed follow: exact critically-damped step per frame
      //    (ω = 1/τ), frame-rate independent, monotonic — no overshoot.
      const target = cameraOffset(yaw);
      target.x += playerPos.x;
      target.y += playerPos.y;
      target.z += playerPos.z;
      const omega = 1 / FOLLOW_TAU;
      const decay = Math.exp(-omega * dt);
      for (const axis of ["x", "y", "z"] as const) {
        const off = position[axis] - target[axis];
        const vel = springVel[axis];
        const newOff = (off + (vel + omega * off) * dt) * decay;
        springVel[axis] = (vel - (vel + omega * off) * omega * dt) * decay;
        position[axis] = target[axis] + newOff;
      }

      // 3. Look-ahead: movement direction, magnitude linear in speed,
      //    capped at LOOK_AHEAD_MAX, zero at rest.
      const speed = Math.hypot(playerVel.x, playerVel.z);
      if (speed > 1e-6) {
        const mag = Math.min(LOOK_AHEAD_MAX, (LOOK_AHEAD_MAX * speed) / RUN_SPEED);
        lookAheadOffset.x = (playerVel.x / speed) * mag;
        lookAheadOffset.z = (playerVel.z / speed) * mag;
      } else {
        lookAheadOffset.x = 0;
        lookAheadOffset.z = 0;
      }
    },
  };
}

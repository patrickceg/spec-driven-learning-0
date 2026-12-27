// Lift (src/game/lift.ts per plan.md Project Structure). data-model.md §5;
// research.md R3 — kinematic moving platform with manual parenting, no
// physics engine. Position is a pure function of elapsed time since the
// chain delay (1.0 m/s, 0.5 s ease-in/ease-out, +7 m, 7.5 s ride);
// one-shot bottom → rising → top (spec clarification; FR-014). The player
// is carried by the ground query snapping to the platform top (the
// per-frame platform delta), keeps full control, and can step off anytime.
// Jumping while riding adds the platform's vertical velocity (spec
// clarification; unit-tested only). Publishes `liftArrived` on arrival.

import type { EventBus } from "../core/events";
import type { PlatformInfo, PlayerCharacter } from "./player";
import type { LiftState, SliceState } from "../slice/state";
import { LIFT_RIDE_MS, LIFT_START_DELAY_MS } from "../slice/state";
import { LIFT_CENTER, LIFT_PLATFORM_SIZE, type Vec3 } from "../world/terrain";

export { LIFT_RIDE_MS, LIFT_START_DELAY_MS };

export const LIFT_HEIGHT = 7;
export const LIFT_SPEED = 1.0;
export const EASE_SECONDS = 0.5;

/** Platform height (m) at `elapsedMs` since the lift started rising.
 *  Trapezoidal velocity profile: 0.5 s ease-in (v: 0→1), cruise at 1.0 m/s,
 *  0.5 s ease-out (v: 1→0) — 7 m in 7.5 s total. */
export function liftHeightAt(elapsedMs: number): number {
  const t = elapsedMs / 1000;
  if (t <= 0) return 0;
  if (t < EASE_SECONDS) return t * t; // v = 2t → y = t²
  const cruiseEnd = LIFT_RIDE_MS / 1000 - EASE_SECONDS; // 7.0 s
  if (t < cruiseEnd) return EASE_SECONDS * EASE_SECONDS + (t - EASE_SECONDS);
  const total = LIFT_RIDE_MS / 1000; // 7.5 s
  if (t < total) {
    const remaining = total - t;
    return LIFT_HEIGHT - remaining * remaining;
  }
  return LIFT_HEIGHT;
}

/** Platform vertical velocity (m/s) at `elapsedMs` since lift start. */
export function liftVerticalVelocityAt(elapsedMs: number): number {
  const t = elapsedMs / 1000;
  if (t <= 0) return 0;
  if (t < EASE_SECONDS) return 2 * t;
  const cruiseEnd = LIFT_RIDE_MS / 1000 - EASE_SECONDS;
  if (t < cruiseEnd) return LIFT_SPEED;
  const total = LIFT_RIDE_MS / 1000;
  if (t < total) return 2 * (total - t);
  return 0;
}

export interface Lift {
  readonly liftState: LiftState;
  /** Platform center position (pure function of slice-state elapsed). */
  platformPosition(): Vec3;
  /** Platform top surface height (m). */
  platformTop(): number;
  /** Current platform vertical velocity (m/s). */
  verticalVelocity(): number;
  /** Whether (x, z) is within the platform footprint. */
  contains(x: number, z: number): boolean;
  /** True while the player is parented to the rising platform. */
  readonly riderParented: boolean;
  /** Snapshot for the player module's input (moving-platform ground). */
  platformInfo(): PlatformInfo;
  /** Edge-detect arrival (publishes liftArrived) and parenting state. */
  update(player: PlayerCharacter): void;
}

export function createLift(options: {
  sliceState: SliceState;
  eventBus: EventBus;
  center?: { x: number; z: number };
  size?: number;
}): Lift {
  const { sliceState, eventBus } = options;
  const center = options.center ?? LIFT_CENTER;
  const size = options.size ?? LIFT_PLATFORM_SIZE;
  const half = size / 2;
  let previousLiftState: LiftState = sliceState.lift;
  let riderParented = false;

  /** ms since the lift started rising; negative before the chain delay. */
  function rideElapsedMs(): number {
    const elapsed = sliceState.activationElapsed;
    if (elapsed === null) return -LIFT_START_DELAY_MS;
    return elapsed - LIFT_START_DELAY_MS;
  }

  function contains(x: number, z: number): boolean {
    return (
      Math.abs(x - center.x) <= half && Math.abs(z - center.z) <= half
    );
  }

  return {
    get liftState() {
      return sliceState.lift;
    },
    platformPosition() {
      return {
        x: center.x,
        y: liftHeightAt(Math.max(0, rideElapsedMs())),
        z: center.z,
      };
    },
    platformTop() {
      return liftHeightAt(Math.max(0, rideElapsedMs()));
    },
    verticalVelocity() {
      return liftVerticalVelocityAt(Math.max(0, rideElapsedMs()));
    },
    contains,
    get riderParented() {
      return riderParented;
    },
    platformInfo(): PlatformInfo {
      return {
        top: this.platformTop(),
        verticalVelocity: this.verticalVelocity(),
        rising: sliceState.lift === "rising",
        contains,
      };
    },
    update(player) {
      if (previousLiftState !== "top" && sliceState.lift === "top") {
        eventBus.emit("liftArrived", { position: this.platformPosition() });
      }
      previousLiftState = sliceState.lift;
      riderParented = player.movementState === "riding";
    },
  };
}

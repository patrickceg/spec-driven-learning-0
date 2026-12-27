// PlayerCharacter entity (src/game/player.ts per plan.md Project Structure).
// data-model.md §1; spec FR-004–FR-007, FR-014, FR-018. Browser-independent
// pure logic so Vitest can test it without a GPU or DOM. All values are the
// game-feel DECIDED numbers (docs/game-feel-specialist-agent/slice-feel-targets.md
// §1/§3): walk 2.0 / run 5.0 m/s, accel 25 / decel 35 m/s², jump height 1.2 m
// at gravity 22 m/s², coyote 0.12 s, buffer 0.15 s, wade clamp 1.0 m/s.

import type { EventBus } from "../core/events";
import {
  MAX_WALK_SLOPE,
  STEP_DOWN,
  STEP_UP,
  type Vec3,
  type WorldQuery,
} from "../world/terrain";

export const WALK_SPEED = 2.0;
export const RUN_SPEED = 5.0;
export const GROUND_ACCEL = 25;
export const GROUND_DECEL = 35;
export const GRAVITY = 22;
export const JUMP_HEIGHT = 1.2;
/** Fixed full-height impulse: v₀ = √(2·g·h) — no variable jump height. */
export const JUMP_V0 = Math.sqrt(2 * GRAVITY * JUMP_HEIGHT);
/** Derived airtime and horizontal jump distances (exact: air speed locked). */
export const AIRTIME = (2 * JUMP_V0) / GRAVITY;
export const RUN_JUMP_DISTANCE = RUN_SPEED * AIRTIME;
export const WALK_JUMP_DISTANCE = WALK_SPEED * AIRTIME;
export const COYOTE_TIME = 0.12;
export const JUMP_BUFFER = 0.15;
export const WADE_SPEED = 1.0;

/** Horizontal probe distance for the terrain slope/penetration rules (m). */
const PROBE = 0.5;

export type MovementState = "grounded" | "airborne" | "wading" | "riding";

/** Dynamic moving-platform snapshot supplied by src/game/lift.ts. */
export interface PlatformInfo {
  readonly top: number;
  readonly verticalVelocity: number;
  /** True while the lift is rising (drives the `riding` state + jump boost). */
  readonly rising: boolean;
  contains(x: number, z: number): boolean;
}

export interface PlayerInput {
  /** Post-deadzone stick X (right positive). */
  moveX: number;
  /** Post-deadzone stick Y (up = −1 = forward). */
  moveY: number;
  /** Edge-detected jump press (contracts/input-mapping.md §3). */
  jumpPressed: boolean;
  /** Camera yaw in radians (CameraRig.yaw) for camera-relative movement. */
  cameraYaw: number;
  /** Moving platform under the player, when any (lift). */
  platform?: PlatformInfo;
}

export interface PlayerCharacter {
  readonly position: Vec3;
  readonly velocity: Vec3;
  /** Movement direction in radians; visual only (data-model.md §1). */
  facing: number;
  readonly movementState: MovementState;
  readonly coyoteTimer: number;
  readonly jumpBufferTimer: number;
  /** Horizontal speed locked at takeoff (DECIDED air-control rule). */
  readonly airSpeedMagnitude: number;
  update(input: PlayerInput, dtMs: number, world: WorldQuery): void;
}

export function createPlayer(
  spawn: Vec3,
  options: { eventBus?: EventBus } = {},
): PlayerCharacter {
  const position: Vec3 = { ...spawn };
  const velocity: Vec3 = { x: 0, y: 0, z: 0 };
  let facing = Math.PI; // facing north (−z) at spawn, toward the waystation
  let grounded = true;
  let riding = false;
  let movementState: MovementState = "grounded";
  let coyoteTimer = 0;
  let jumpBufferTimer = 0;
  let airSpeedMagnitude = 0;

  /** Terrain probe rule: may the player move one PROBE step along (dx, dz)?
   *  Grounded: blocks slopes steeper than MAX_WALK_SLOPE (cliff faces, river
   *  banks — visible boundaries, FR-008). Airborne: blocks moving into
   *  terrain above the feet, which keeps every boundary out of jump reach
   *  (SC-006 margins hold because cliff slope 3.0 × PROBE 0.5 m > 1.2 m). */
  function canMove(world: WorldQuery, dx: number, dz: number): boolean {
    const h = world.terrainHeight(position.x + dx * PROBE, position.z + dz * PROBE);
    if (grounded) {
      return (h - position.y) / PROBE <= MAX_WALK_SLOPE;
    }
    return h <= position.y + 0.01;
  }

  function tryMove(world: WorldQuery, dt: number): void {
    const speed = Math.hypot(velocity.x, velocity.z);
    if (speed < 1e-9) {
      world.resolveCollisions(position, position.y);
      world.resolveTerrainPenetration(position);
      return;
    }
    const nx = velocity.x / speed;
    const nz = velocity.z / speed;
    if (canMove(world, nx, nz)) {
      position.x += velocity.x * dt;
      position.z += velocity.z * dt;
    } else if (Math.abs(velocity.x) > 1e-9 && canMove(world, Math.sign(velocity.x), 0)) {
      position.x += velocity.x * dt; // slide along the obstacle
    } else if (Math.abs(velocity.z) > 1e-9 && canMove(world, 0, Math.sign(velocity.z))) {
      position.z += velocity.z * dt;
    }
    world.resolveCollisions(position, position.y);
    world.resolveTerrainPenetration(position);
  }

  return {
    get position() {
      return position;
    },
    get velocity() {
      return velocity;
    },
    get facing() {
      return facing;
    },
    set facing(value: number) {
      facing = value;
    },
    get movementState() {
      return movementState;
    },
    get coyoteTimer() {
      return coyoteTimer;
    },
    get jumpBufferTimer() {
      return jumpBufferTimer;
    },
    get airSpeedMagnitude() {
      return airSpeedMagnitude;
    },

    update(input, dtMs, world) {
      const dt = dtMs / 1000;

      // 1. Timers (data-model.md §1).
      if (input.jumpPressed) {
        jumpBufferTimer = JUMP_BUFFER;
      } else {
        jumpBufferTimer = Math.max(0, jumpBufferTimer - dt);
      }
      if (!grounded) {
        coyoteTimer = Math.max(0, coyoteTimer - dt);
      }

      // 2. Camera-relative wish direction (FR-005; contracts/input-mapping.md
      //    §2). Camera forward f = (−sin yaw, −cos yaw), right r = (cos yaw,
      //    −sin yaw); stick-up (moveY = −1) maps to forward.
      const mag = Math.hypot(input.moveX, input.moveY);
      let wishX = 0;
      let wishZ = 0;
      let targetSpeed = 0;
      if (mag > 1e-6) {
        const sx = input.moveX / mag;
        const sy = input.moveY / mag;
        const fx = -Math.sin(input.cameraYaw);
        const fz = -Math.cos(input.cameraYaw);
        const rx = Math.cos(input.cameraYaw);
        const rz = -Math.sin(input.cameraYaw);
        wishX = fx * -sy + rx * sx;
        wishZ = fz * -sy + rz * sx;
        const wl = Math.hypot(wishX, wishZ);
        wishX /= wl;
        wishZ /= wl;
        targetSpeed = mag * RUN_SPEED; // linear mapping, full deflection = run
      }

      // 3. Wade clamp (FR-007): inside stream water, speed caps at 1.0 m/s.
      const waterY = world.waterSurfaceAt(position.x, position.z);
      const inWater = grounded && waterY > position.y + 0.05;
      if (inWater) {
        targetSpeed = Math.min(targetSpeed, WADE_SPEED);
      }

      // 4. Horizontal velocity.
      if (grounded) {
        if (mag < 1e-6) {
          const sp = Math.hypot(velocity.x, velocity.z);
          const next = Math.max(0, sp - GROUND_DECEL * dt);
          if (sp > 1e-9) {
            velocity.x *= next / sp;
            velocity.z *= next / sp;
          } else {
            velocity.x = 0;
            velocity.z = 0;
          }
        } else {
          const sp = Math.hypot(velocity.x, velocity.z);
          if (sp > 1e-9 && velocity.x * wishX + velocity.z * wishZ < 0) {
            // Instant direction reversal (DECIDED; no turn radius).
            velocity.x = wishX * sp;
            velocity.z = wishZ * sp;
          }
          const tx = wishX * targetSpeed;
          const tz = wishZ * targetSpeed;
          const dx = tx - velocity.x;
          const dz = tz - velocity.z;
          const dl = Math.hypot(dx, dz);
          const maxDelta = GROUND_ACCEL * dt;
          if (dl <= maxDelta) {
            velocity.x = tx;
            velocity.z = tz;
          } else {
            velocity.x += (dx / dl) * maxDelta;
            velocity.z += (dz / dl) * maxDelta;
          }
        }
      } else if (mag > 1e-6) {
        // Air control: stick steers direction only; magnitude locked at
        // takeoff (DECIDED — makes jump distances exactly decidable).
        velocity.x = wishX * airSpeedMagnitude;
        velocity.z = wishZ * airSpeedMagnitude;
      }

      // 5. Jump: fixed full-height impulse; coyote time + input buffer;
      //    jumping while riding adds the lift's vertical velocity
      //    (spec clarification; unit-tested only).
      if (jumpBufferTimer > 0 && (grounded || coyoteTimer > 0)) {
        velocity.y =
          JUMP_V0 + (riding && input.platform ? input.platform.verticalVelocity : 0);
        grounded = false;
        riding = false;
        airSpeedMagnitude = Math.hypot(velocity.x, velocity.z);
        coyoteTimer = 0;
        jumpBufferTimer = 0;
      }

      // 6. Integrate horizontal movement with terrain/collider blocking.
      tryMove(world, dt);

      // 7. Vertical integration.
      if (!grounded) {
        velocity.y -= GRAVITY * dt;
        position.y += velocity.y * dt;
      }

      // 8. Ground resolution (terrain + walkable collider tops + platform).
      let groundH = world.groundHeight(position.x, position.z, position.y);
      let onPlatform = false;
      const platform = input.platform;
      if (platform && platform.contains(position.x, position.z)) {
        if (platform.top <= position.y + STEP_UP && platform.top > groundH - 1e-9) {
          groundH = Math.max(groundH, platform.top);
          onPlatform = Math.abs(position.y - platform.top) < 0.05 || !grounded;
        }
      }
      if (!grounded) {
        // Land only on reachable ground (never snap up a wall face).
        if (position.y <= groundH && groundH - position.y <= STEP_UP) {
          position.y = groundH;
          velocity.y = 0;
          grounded = true;
          coyoteTimer = 0;
          options.eventBus?.emit("landed", { position: { ...position } });
        }
      } else if (groundH > position.y + STEP_UP) {
        // Step too high to mount (wall-like): hold position. The probe
        // rules normally prevent approaching this; this is the safety net
        // that keeps steep terrain unclimbable (SC-006 margins hold).
      } else if (groundH >= position.y - STEP_DOWN) {
        // Snap up/down — this is what carries the player on the rising
        // lift platform (per-frame platform delta via the ground query).
        position.y = groundH;
      } else {
        // Walked off a ledge: airborne with coyote time.
        grounded = false;
        velocity.y = 0;
        coyoteTimer = COYOTE_TIME;
      }

      // 9. Riding state (data-model.md §1): grounded on a rising platform.
      riding =
        grounded &&
        onPlatform &&
        platform !== undefined &&
        platform.rising &&
        Math.abs(position.y - platform.top) < 0.05;

      // 10. Movement state + facing.
      const waterNow = world.waterSurfaceAt(position.x, position.z);
      movementState = !grounded
        ? "airborne"
        : riding
          ? "riding"
          : waterNow > position.y + 0.05
            ? "wading"
            : "grounded";
      const hSpeed = Math.hypot(velocity.x, velocity.z);
      if (hSpeed > 0.01) {
        facing = Math.atan2(velocity.x, velocity.z);
      }
    },
  };
}

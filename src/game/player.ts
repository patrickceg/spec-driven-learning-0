// PlayerCharacter entity (src/game/player.ts per plan.md Project Structure).
// data-model.md §1: `position` clamped inside `Arena.bounds` every frame;
// `facing` driven by movement input direction; `movementState`
// `idle | moving`; `attackState` `none → windup → active → recovery → none`
// on attack input — no chain window in this slice. Browser-independent
// pure logic so Vitest can test it without a GPU or DOM.

import { type ArenaBounds, type Vec3 } from "../world/arena";

export type MovementState = "idle" | "moving";
export type AttackState = "none" | "windup" | "active" | "recovery";

/**
 * Damage per landed hit *(tunable)* — initial default recorded in
 * data-model.md §1 during implementation: 25 (four hits defeat the default
 * 100-health enemy). Subject to playtest tuning.
 */
export const PLAYER_DAMAGE_PER_HIT = 25;

/** Attack-state durations *(tunable)*; a hit is evaluated during `active`. */
export const ATTACK_WINDUP_MS = 120;
export const ATTACK_ACTIVE_MS = 100;
export const ATTACK_RECOVERY_MS = 240;

/** Movement speed in arena units per second *(tunable)*. */
export const PLAYER_MOVE_SPEED = 6;

/** Post-deadzone movement input (the gamepad layer zeroes sub-deadzone sticks). */
export interface MovementInput {
  moveX: number;
  moveY: number;
}

export interface PlayerCharacter {
  readonly id: string;
  readonly position: Vec3;
  facing: number;
  readonly movementState: MovementState;
  readonly attackState: AttackState;
  /** Increments on every `startAttack` — lets combat hit once per attack. */
  readonly attackId: number;
  readonly damagePerHit: number;
  /**
   * Start the basic attack: `none → windup`. Returns false (and does
   * nothing) when an attack is already in progress — no chain window in
   * this slice (data-model.md §1).
   */
  startAttack(): boolean;
  /**
   * Advance one frame: attack-state progression, movement, facing, and
   * position clamped inside `bounds` every frame (data-model.md §1).
   */
  update(input: MovementInput, deltaMs: number, bounds: ArenaBounds): void;
}

export function createPlayer(spawnPoint: Vec3, damagePerHit = PLAYER_DAMAGE_PER_HIT): PlayerCharacter {
  const id = "player"; // constant (data-model.md §1; single-player only, FR-007)
  const position: Vec3 = { ...spawnPoint };
  let facing = 0;
  let movementState: MovementState = "idle";
  let attackState: AttackState = "none";
  let attackElapsedMs = 0;
  let attackId = 0;
  return {
    id,
    get position() {
      return position;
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
    get attackState() {
      return attackState;
    },
    get attackId() {
      return attackId;
    },
    damagePerHit,
    startAttack() {
      if (attackState !== "none") {
        return false; // no chain window in this slice
      }
      attackState = "windup";
      attackElapsedMs = 0;
      attackId += 1;
      return true;
    },
    update(input, deltaMs, bounds) {
      // 1. Attack-state progression: none → windup → active → recovery → none
      if (attackState !== "none") {
        attackElapsedMs += deltaMs;
        // A large delta may span several states; consume it fully.
        while (attackState !== "none") {
          if (attackState === "windup" && attackElapsedMs >= ATTACK_WINDUP_MS) {
            attackState = "active";
            attackElapsedMs -= ATTACK_WINDUP_MS;
          } else if (attackState === "active" && attackElapsedMs >= ATTACK_ACTIVE_MS) {
            attackState = "recovery";
            attackElapsedMs -= ATTACK_ACTIVE_MS;
          } else if (attackState === "recovery" && attackElapsedMs >= ATTACK_RECOVERY_MS) {
            attackState = "none";
            attackElapsedMs = 0;
          } else {
            break;
          }
        }
      }

      // 2. Movement: input past the deadzone drives movementState + facing
      //    (the gamepad layer zeroes sub-deadzone input, contracts §2).
      const magnitude = Math.hypot(input.moveX, input.moveY);
      const moving = magnitude > 0;
      movementState = moving ? "moving" : "idle";
      if (moving) {
        facing = Math.atan2(input.moveX, input.moveY);
        const dt = deltaMs / 1000;
        position.x += (input.moveX / magnitude) * PLAYER_MOVE_SPEED * dt;
        position.z += (input.moveY / magnitude) * PLAYER_MOVE_SPEED * dt;
      }

      // 3. Clamp inside bounds every frame (data-model.md §1).
      position.x = Math.min(Math.max(position.x, bounds.min.x), bounds.max.x);
      position.y = Math.min(Math.max(position.y, bounds.min.y), bounds.max.y);
      position.z = Math.min(Math.max(position.z, bounds.min.z), bounds.max.z);
    },
  };
}

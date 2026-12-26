// Placeholder enemy entity (src/game/enemy.ts per plan.md Project
// Structure). data-model.md §2: `health` with `0 ≤ current ≤ max`,
// `current = 0` → `defeated`; `behaviorState` `idle | defeated`; passive —
// never chases or attacks (spec FR-003); on defeat, stops acting and is
// removed from the arena after a brief defeat display. Browser-independent
// pure logic so Vitest can test it without a GPU or DOM.

import type { Vec3 } from "../world/arena";

export type EnemyBehaviorState = "idle" | "defeated";

/**
 * Default max health *(tunable)* — initial default recorded in
 * data-model.md §2 during implementation: 100 (four hits at the default
 * 25 damage-per-hit). Subject to playtest tuning.
 */
export const ENEMY_MAX_HEALTH_DEFAULT = 100;

/**
 * Defeat-display duration *(tunable)* — initial default recorded in
 * data-model.md §2 during implementation: 500 ms. The defeated enemy
 * remains visible for this long, then is removed from the arena.
 */
export const ENEMY_DEFEAT_DISPLAY_MS = 500;

export interface Enemy {
  readonly id: string;
  readonly position: Vec3;
  readonly health: { readonly current: number; readonly max: number };
  readonly behaviorState: EnemyBehaviorState;
  /** True once the defeat display has elapsed — the enemy leaves the arena. */
  readonly removed: boolean;
  /**
   * Apply damage (data-model.md §2): reduces `current`, clamped to
   * `0 ≤ current ≤ max`; `current = 0` triggers the `defeated` transition.
   * Negative amounts are rejected — damage cannot heal.
   */
  applyDamage(amount: number): void;
  /**
   * Advance one frame. Passive (spec FR-003): NEVER moves, chases, or
   * attacks — only the defeat-display timer runs.
   */
  update(deltaMs: number): void;
}

export function createEnemy(
  id: string,
  position: Vec3,
  maxHealth: number = ENEMY_MAX_HEALTH_DEFAULT,
): Enemy {
  if (maxHealth <= 0) {
    throw new Error(`Enemy "${id}" invalid: maxHealth must be > 0`);
  }
  const pos: Vec3 = { ...position };
  let current = maxHealth;
  let behaviorState: EnemyBehaviorState = "idle";
  let defeatDisplayElapsedMs = 0;
  let removed = false;

  return {
    id,
    get position() {
      return pos;
    },
    get health() {
      return { current, max: maxHealth };
    },
    get behaviorState() {
      return behaviorState;
    },
    get removed() {
      return removed;
    },
    applyDamage(amount: number) {
      if (amount < 0) {
        throw new Error(`Enemy "${id}": damage must be ≥ 0 (got ${amount})`);
      }
      if (behaviorState === "defeated") {
        return; // a defeated enemy stays at 0 — no further change
      }
      current = Math.max(current - amount, 0);
      if (current === 0) {
        behaviorState = "defeated"; // stops acting (data-model.md §2)
        defeatDisplayElapsedMs = 0;
      }
    },
    update(deltaMs: number) {
      // Passive placeholder (spec FR-003): no movement, no attacks — ever.
      if (behaviorState === "defeated" && !removed) {
        defeatDisplayElapsedMs += deltaMs;
        if (defeatDisplayElapsedMs >= ENEMY_DEFEAT_DISPLAY_MS) {
          removed = true; // removed from the arena after the defeat display
        }
      }
    },
  };
}

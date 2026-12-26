// Combat: hit detection and damage application (src/game/combat.ts per
// plan.md Project Structure). data-model.md §1–2: a hit is evaluated
// during `PlayerCharacter.attackState: active`; a landed hit reduces
// `Enemy.health.current` by the damage-per-hit default; defeat produces the
// `defeated` transition and the `enemyDefeated` event — the complete
// hit/defeat feedback for this slice (data-model.md §2). Pure logic,
// unit-testable without a GPU or DOM.

import type { EventBus } from "../core/events";
import type { Enemy } from "./enemy";
import type { PlayerCharacter } from "./player";

/**
 * Melee reach in arena units *(tunable)*: the enemy must be within this
 * distance (ground plane, x/z) of the player for an active hit to land.
 */
export const ATTACK_RANGE = 1.5;

export interface Combat {
  /**
   * Evaluate and apply the basic-attack hit for the current frame.
   * Lands at most once per attack (`attackId`-guarded), only while the
   * player's `attackState` is `active` (data-model.md §1), only against a
   * live enemy within `ATTACK_RANGE`. On a landed hit: applies damage,
   * emits `hitLanded`, and on defeat emits `enemyDefeated`
   * (the complete hit/defeat feedback per data-model.md §2).
   *
   * @returns true if a hit landed this call.
   */
  resolveActiveHit(player: PlayerCharacter, enemy: Enemy, events: EventBus): boolean;
}

export function createCombat(): Combat {
  let lastHitAttackId: number | undefined;

  return {
    resolveActiveHit(player, enemy, events) {
      // A hit is evaluated ONLY during the active window (data-model.md §1).
      if (player.attackState !== "active") {
        return false;
      }
      // One hit per attack: the guard is reset by each new attackId.
      if (lastHitAttackId === player.attackId) {
        return false;
      }
      // Never hit an already-defeated enemy (data-model.md §2).
      if (enemy.behaviorState === "defeated") {
        return false;
      }
      // Ground-plane distance check (the slice is a flat arena).
      const dx = enemy.position.x - player.position.x;
      const dz = enemy.position.z - player.position.z;
      if (Math.hypot(dx, dz) > ATTACK_RANGE) {
        return false;
      }

      // Landed hit: apply damage — the hit feedback (data-model.md §2).
      enemy.applyDamage(player.damagePerHit);
      events.emit("hitLanded", { damage: player.damagePerHit, enemyId: enemy.id });
      lastHitAttackId = player.attackId;

      // Defeat: the defeated transition + enemyDefeated event
      // (data-model.md §2) — the enemy stops acting and is removed after
      // the defeat display. `current = 0` → `defeated` (data-model.md §2).
      if (enemy.health.current === 0) {
        events.emit("enemyDefeated", { enemyId: enemy.id });
      }
      return true;
    },
  };
}

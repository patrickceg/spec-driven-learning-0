import { describe, expect, it } from "vitest";
import { createEventBus } from "../../src/core/events";
import { createCombat } from "../../src/game/combat";
import { createEnemy, ENEMY_MAX_HEALTH_DEFAULT } from "../../src/game/enemy";
import {
  ATTACK_ACTIVE_MS,
  ATTACK_RECOVERY_MS,
  ATTACK_WINDUP_MS,
  createPlayer,
  PLAYER_DAMAGE_PER_HIT,
} from "../../src/game/player";

// Hit detection and damage per data-model.md §1–2: a hit is evaluated
// during `PlayerCharacter.attackState: active`; a landed hit reduces
// `Enemy.health.current` by the damage-per-hit default; defeat produces
// the `defeated` transition and the `enemyDefeated` event.

const BOUNDS = { min: { x: -5, y: 0, z: -5 }, max: { x: 5, y: 0, z: 5 } };

function startActiveAttack(player: ReturnType<typeof createPlayer>): void {
  player.startAttack();
  player.update({ moveX: 0, moveY: 0 }, ATTACK_WINDUP_MS, BOUNDS);
  expect(player.attackState).toBe("active");
}

describe("hit evaluation timing (data-model.md §1)", () => {
  it("does NOT land a hit outside the active window", () => {
    const combat = createCombat();
    const player = createPlayer({ x: 0, y: 0, z: 0 });
    const enemy = createEnemy("enemy-1", { x: 0.5, y: 0, z: 0 });
    const bus = createEventBus();

    // none
    expect(combat.resolveActiveHit(player, enemy, bus)).toBe(false);
    // windup
    player.startAttack();
    expect(combat.resolveActiveHit(player, enemy, bus)).toBe(false);
    // recovery
    player.update({ moveX: 0, moveY: 0 }, ATTACK_WINDUP_MS + ATTACK_ACTIVE_MS, BOUNDS);
    expect(player.attackState).toBe("recovery");
    expect(combat.resolveActiveHit(player, enemy, bus)).toBe(false);
    expect(enemy.health.current).toBe(enemy.health.max);
  });

  it("lands a hit during the active window when the enemy is in range", () => {
    const combat = createCombat();
    const player = createPlayer({ x: 0, y: 0, z: 0 });
    const enemy = createEnemy("enemy-1", { x: 0.5, y: 0, z: 0 });
    const bus = createEventBus();
    const hits: unknown[] = [];
    bus.on("hitLanded", (payload) => hits.push(payload));

    startActiveAttack(player);
    expect(combat.resolveActiveHit(player, enemy, bus)).toBe(true);
    expect(enemy.health.current).toBe(ENEMY_MAX_HEALTH_DEFAULT - PLAYER_DAMAGE_PER_HIT);
    expect(hits).toEqual([{ damage: PLAYER_DAMAGE_PER_HIT, enemyId: "enemy-1" }]);
  });

  it("lands at most ONE hit per attack (no double damage in one active window)", () => {
    const combat = createCombat();
    const player = createPlayer({ x: 0, y: 0, z: 0 });
    const enemy = createEnemy("enemy-1", { x: 0.5, y: 0, z: 0 });
    const bus = createEventBus();

    startActiveAttack(player);
    expect(combat.resolveActiveHit(player, enemy, bus)).toBe(true);
    expect(combat.resolveActiveHit(player, enemy, bus)).toBe(false);
    expect(enemy.health.current).toBe(ENEMY_MAX_HEALTH_DEFAULT - PLAYER_DAMAGE_PER_HIT);
  });

  it("does not land a hit when the enemy is out of attack range", () => {
    const combat = createCombat();
    const player = createPlayer({ x: 0, y: 0, z: 0 });
    const enemy = createEnemy("enemy-1", { x: 4, y: 0, z: 0 });
    const bus = createEventBus();

    startActiveAttack(player);
    expect(combat.resolveActiveHit(player, enemy, bus)).toBe(false);
    expect(enemy.health.current).toBe(enemy.health.max);
  });

  it("allows a fresh hit on the NEXT attack (attackId-based once-per-attack)", () => {
    const combat = createCombat();
    const player = createPlayer({ x: 0, y: 0, z: 0 });
    const enemy = createEnemy("enemy-1", { x: 0.5, y: 0, z: 0 });
    const bus = createEventBus();

    startActiveAttack(player);
    expect(combat.resolveActiveHit(player, enemy, bus)).toBe(true);

    // finish recovery, attack again
    player.update(
      { moveX: 0, moveY: 0 },
      ATTACK_ACTIVE_MS + ATTACK_RECOVERY_MS,
      BOUNDS,
    );
    expect(player.attackState).toBe("none");
    startActiveAttack(player);
    expect(combat.resolveActiveHit(player, enemy, bus)).toBe(true);
    expect(enemy.health.current).toBe(ENEMY_MAX_HEALTH_DEFAULT - 2 * PLAYER_DAMAGE_PER_HIT);
  });
});

describe("defeat (data-model.md §2)", () => {
  it("produces the defeated transition and the enemyDefeated event on the final hit", () => {
    const combat = createCombat();
    const player = createPlayer({ x: 0, y: 0, z: 0 });
    const enemy = createEnemy("enemy-1", { x: 0.5, y: 0, z: 0 });
    enemy.applyDamage(enemy.health.max - PLAYER_DAMAGE_PER_HIT); // one hit from defeat
    const bus = createEventBus();
    const defeats: unknown[] = [];
    bus.on("enemyDefeated", (payload) => defeats.push(payload));

    startActiveAttack(player);
    expect(combat.resolveActiveHit(player, enemy, bus)).toBe(true);
    expect(enemy.health.current).toBe(0);
    expect(enemy.behaviorState).toBe("defeated");
    expect(defeats).toEqual([{ enemyId: "enemy-1" }]);
  });

  it("never damages an already-defeated enemy", () => {
    const combat = createCombat();
    const player = createPlayer({ x: 0, y: 0, z: 0 });
    const enemy = createEnemy("enemy-1", { x: 0.5, y: 0, z: 0 });
    enemy.applyDamage(enemy.health.max);
    const bus = createEventBus();

    startActiveAttack(player);
    expect(combat.resolveActiveHit(player, enemy, bus)).toBe(false);
  });
});

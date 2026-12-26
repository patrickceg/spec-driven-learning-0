import { describe, expect, it } from "vitest";
import {
  createEnemy,
  ENEMY_DEFEAT_DISPLAY_MS,
  ENEMY_MAX_HEALTH_DEFAULT,
} from "../../src/game/enemy";

// Enemy behavior per data-model.md §2 and spec FR-003:
// - `health` with `0 ≤ current ≤ max`; `current = 0` → `defeated`
// - `behaviorState` enum `idle | defeated`
// - passive — never chases or attacks (FR-003)

describe("Enemy.health (data-model.md §2)", () => {
  it("starts at full health: current === max, within [0, max]", () => {
    const enemy = createEnemy("enemy-1", { x: 3, y: 0, z: 0 });
    expect(enemy.health.max).toBe(ENEMY_MAX_HEALTH_DEFAULT);
    expect(enemy.health.current).toBe(enemy.health.max);
    expect(enemy.health.current).toBeGreaterThanOrEqual(0);
    expect(enemy.health.current).toBeLessThanOrEqual(enemy.health.max);
  });

  it("reduces current health on damage, still idle", () => {
    const enemy = createEnemy("enemy-1", { x: 3, y: 0, z: 0 });
    enemy.applyDamage(25);
    expect(enemy.health.current).toBe(enemy.health.max - 25);
    expect(enemy.behaviorState).toBe("idle");
  });

  it("clamps health at 0 — never negative — and becomes defeated", () => {
    const enemy = createEnemy("enemy-1", { x: 3, y: 0, z: 0 });
    enemy.applyDamage(enemy.health.max + 999);
    expect(enemy.health.current).toBe(0);
    expect(enemy.behaviorState).toBe("defeated");
  });

  it("never exceeds max (damage cannot heal)", () => {
    const enemy = createEnemy("enemy-1", { x: 3, y: 0, z: 0 });
    expect(() => enemy.applyDamage(-10)).toThrow();
    expect(enemy.health.current).toBe(enemy.health.max);
  });

  it("a defeated enemy stays defeated and at 0 health", () => {
    const enemy = createEnemy("enemy-1", { x: 3, y: 0, z: 0 });
    enemy.applyDamage(enemy.health.max);
    enemy.applyDamage(25); // extra hit after defeat changes nothing
    expect(enemy.health.current).toBe(0);
    expect(enemy.behaviorState).toBe("defeated");
  });
});

describe("Enemy passivity (spec FR-003)", () => {
  it("never chases or attacks: update() leaves position and state unchanged", () => {
    const enemy = createEnemy("enemy-1", { x: 3, y: 0, z: 2 });
    const before = { ...enemy.position };
    enemy.update(1000);
    enemy.update(1000);
    expect(enemy.position).toEqual(before);
    expect(enemy.behaviorState).toBe("idle");
  });
});

describe("Enemy defeat display (data-model.md §2)", () => {
  it("remains visible for the defeat-display duration after defeat", () => {
    const enemy = createEnemy("enemy-1", { x: 3, y: 0, z: 0 });
    enemy.applyDamage(enemy.health.max);
    expect(enemy.removed).toBe(false);
    enemy.update(ENEMY_DEFEAT_DISPLAY_MS - 1);
    expect(enemy.removed).toBe(false);
  });

  it("is removed from the arena after the defeat display", () => {
    const enemy = createEnemy("enemy-1", { x: 3, y: 0, z: 0 });
    enemy.applyDamage(enemy.health.max);
    enemy.update(ENEMY_DEFEAT_DISPLAY_MS);
    expect(enemy.removed).toBe(true);
  });

  it("exposes the tunable defaults (recorded in data-model.md §2)", () => {
    expect(ENEMY_MAX_HEALTH_DEFAULT).toBeGreaterThan(0);
    expect(ENEMY_DEFEAT_DISPLAY_MS).toBeGreaterThan(0);
  });

  it("carries its placement id", () => {
    const enemy = createEnemy("placeholder-enemy-1", { x: 1, y: 0, z: 1 });
    expect(enemy.id).toBe("placeholder-enemy-1");
  });
});

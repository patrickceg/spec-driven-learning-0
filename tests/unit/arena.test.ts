import { describe, expect, it } from "vitest";
import {
  ARENA_BOUNDS_DEFAULT,
  createArena,
  createDefaultArena,
  isInsideBounds,
} from "../../src/world/arena";

// Arena validation per data-model.md §3 and spec FR-002: `Arena.spawnPoint`
// and `Arena.enemyPlacement.position` inside `Arena.bounds`; exactly one
// enemy placement.

describe("arena (data-model.md §3)", () => {
  it("has spawnPoint inside bounds", () => {
    const arena = createDefaultArena();
    expect(isInsideBounds(arena.spawnPoint, arena.bounds)).toBe(true);
  });

  it("has enemyPlacement.position inside bounds", () => {
    const arena = createDefaultArena();
    expect(isInsideBounds(arena.enemyPlacement.position, arena.bounds)).toBe(true);
  });

  it("has exactly one enemy placement (spec FR-002)", () => {
    const arena = createDefaultArena();
    // `enemyPlacement` is a single object (not a list): exactly one enemy.
    expect(arena.enemyPlacement).toBeDefined();
    expect(typeof arena.enemyPlacement.enemyId).toBe("string");
    expect(arena.enemyPlacement.enemyId.length).toBeGreaterThan(0);
    // Structural: the Arena type carries one placement, one spawn point.
    expect(Object.keys(arena)).toEqual(
      expect.arrayContaining(["bounds", "spawnPoint", "enemyPlacement"]),
    );
  });

  it("rejects a spawn point outside bounds", () => {
    const bounds = { min: { x: -1, y: 0, z: -1 }, max: { x: 1, y: 0, z: 1 } };
    expect(() =>
      createArena(bounds, { x: 2, y: 0, z: 0 }, { enemyId: "e", position: { x: 0, y: 0, z: 0 } }),
    ).toThrow(/spawn/i);
  });

  it("rejects an enemy placement outside bounds", () => {
    const bounds = { min: { x: -1, y: 0, z: -1 }, max: { x: 1, y: 0, z: 1 } };
    expect(() =>
      createArena(bounds, { x: 0, y: 0, z: 0 }, { enemyId: "e", position: { x: 0, y: 0, z: 5 } }),
    ).toThrow(/placement/i);
  });

  it("accepts a fully valid custom arena", () => {
    const bounds = { min: { x: -4, y: 0, z: -4 }, max: { x: 4, y: 0, z: 4 } };
    const arena = createArena(
      bounds,
      { x: -2, y: 0, z: 0 },
      { enemyId: "custom-enemy", position: { x: 2, y: 0, z: 0 } },
    );
    expect(arena.spawnPoint).toEqual({ x: -2, y: 0, z: 0 });
    expect(arena.enemyPlacement.enemyId).toBe("custom-enemy");
  });

  it("isInsideBounds treats bounds as inclusive", () => {
    const bounds = { min: { x: -1, y: 0, z: -1 }, max: { x: 1, y: 0, z: 1 } };
    expect(isInsideBounds({ x: -1, y: 0, z: -1 }, bounds)).toBe(true);
    expect(isInsideBounds({ x: 1, y: 0, z: 1 }, bounds)).toBe(true);
    expect(isInsideBounds({ x: 1.0001, y: 0, z: 0 }, bounds)).toBe(false);
  });

  it("records a tunable initial bounds default (data-model.md §3)", () => {
    // Initial default recorded in data-model.md §3 during implementation.
    expect(ARENA_BOUNDS_DEFAULT).toBeDefined();
    expect(ARENA_BOUNDS_DEFAULT.min).toBeDefined();
    expect(ARENA_BOUNDS_DEFAULT.max).toBeDefined();
    const arena = createDefaultArena();
    expect(arena.bounds).toEqual(ARENA_BOUNDS_DEFAULT);
  });
});

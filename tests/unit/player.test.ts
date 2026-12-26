import { describe, expect, it } from "vitest";
import {
  ATTACK_ACTIVE_MS,
  ATTACK_RECOVERY_MS,
  ATTACK_WINDUP_MS,
  createPlayer,
  PLAYER_DAMAGE_PER_HIT,
} from "../../src/game/player";

// Player state machines per data-model.md §1:
// - `movementState` enum `idle | moving` driven by movement input past deadzone
// - `attackState` transition `none → windup → active → recovery → none`
// - `position` clamped inside `Arena.bounds` every frame

const BOUNDS = { min: { x: -5, y: 0, z: -5 }, max: { x: 5, y: 0, z: 5 } };

describe("PlayerCharacter.movementState (data-model.md §1)", () => {
  it("starts idle at the spawn point", () => {
    const player = createPlayer({ x: 0, y: 0, z: 0 });
    expect(player.movementState).toBe("idle");
    expect(player.position).toEqual({ x: 0, y: 0, z: 0 });
  });

  it("is idle when input is below the deadzone (zeroed input)", () => {
    const player = createPlayer({ x: 0, y: 0, z: 0 });
    // The gamepad layer zeroes sub-deadzone input (contracts §2), so the
    // player only ever sees zero input when the stick is inside the zone.
    player.update({ moveX: 0, moveY: 0 }, 16, BOUNDS);
    expect(player.movementState).toBe("idle");
  });

  it("switches to moving on input past the deadzone and back to idle on release", () => {
    const player = createPlayer({ x: 0, y: 0, z: 0 });
    player.update({ moveX: 0.5, moveY: 0 }, 16, BOUNDS);
    expect(player.movementState).toBe("moving");
    player.update({ moveX: 0, moveY: 0 }, 16, BOUNDS);
    expect(player.movementState).toBe("idle");
  });
});

describe("PlayerCharacter.facing (data-model.md §1)", () => {
  it("is driven by the movement input direction", () => {
    const player = createPlayer({ x: 0, y: 0, z: 0 });
    player.update({ moveX: 1, moveY: 0 }, 16, BOUNDS);
    expect(player.facing).toBe(Math.atan2(1, 0));
    player.update({ moveX: 0, moveY: -1 }, 16, BOUNDS);
    expect(player.facing).toBe(Math.atan2(0, -1));
  });

  it("does not change facing while idle", () => {
    const player = createPlayer({ x: 0, y: 0, z: 0 });
    const before = player.facing;
    player.update({ moveX: 0, moveY: 0 }, 16, BOUNDS);
    expect(player.facing).toBe(before);
  });
});

describe("PlayerCharacter.attackState (data-model.md §1)", () => {
  it("transitions none → windup → active → recovery → none on attack input", () => {
    const player = createPlayer({ x: 0, y: 0, z: 0 });
    expect(player.attackState).toBe("none");
    expect(player.startAttack()).toBe(true);
    expect(player.attackState).toBe("windup");

    player.update({ moveX: 0, moveY: 0 }, ATTACK_WINDUP_MS, BOUNDS);
    expect(player.attackState).toBe("active");

    player.update({ moveX: 0, moveY: 0 }, ATTACK_ACTIVE_MS, BOUNDS);
    expect(player.attackState).toBe("recovery");

    player.update({ moveX: 0, moveY: 0 }, ATTACK_RECOVERY_MS, BOUNDS);
    expect(player.attackState).toBe("none");
  });

  it("rejects a new attack while one is already in progress (no chain window)", () => {
    const player = createPlayer({ x: 0, y: 0, z: 0 });
    player.startAttack();
    expect(player.startAttack()).toBe(false);
    expect(player.attackState).toBe("windup");
  });

  it("assigns a fresh attackId per attack (used by combat to hit once)", () => {
    const player = createPlayer({ x: 0, y: 0, z: 0 });
    const first = player.attackId;
    player.update({ moveX: 0, moveY: 0 }, ATTACK_WINDUP_MS + ATTACK_ACTIVE_MS + ATTACK_RECOVERY_MS, BOUNDS);
    player.startAttack();
    expect(player.attackId).toBeGreaterThan(first);
  });

  it("exposes the damage-per-hit tunable default (recorded in data-model.md §1)", () => {
    expect(PLAYER_DAMAGE_PER_HIT).toBeGreaterThan(0);
    expect(createPlayer({ x: 0, y: 0, z: 0 }).damagePerHit).toBe(PLAYER_DAMAGE_PER_HIT);
  });
});

describe("PlayerCharacter.position clamping (data-model.md §1)", () => {
  it("is clamped inside Arena.bounds every frame", () => {
    const player = createPlayer({ x: 0, y: 0, z: 0 });
    // Huge delta would shoot far past the wall without clamping.
    player.update({ moveX: 1, moveY: 0 }, 60_000, BOUNDS);
    expect(player.position.x).toBe(BOUNDS.max.x);
    expect(isInside(player.position, BOUNDS)).toBe(true);
  });

  it("clamps on the negative side too", () => {
    const player = createPlayer({ x: 0, y: 0, z: 0 });
    player.update({ moveX: -1, moveY: 0 }, 60_000, BOUNDS);
    expect(player.position.x).toBe(BOUNDS.min.x);
  });

  it("moves continuously with per-frame deltas", () => {
    const player = createPlayer({ x: 0, y: 0, z: 0 });
    player.update({ moveX: 1, moveY: 0 }, 100, BOUNDS);
    player.update({ moveX: 1, moveY: 0 }, 100, BOUNDS);
    expect(player.position.x).toBeGreaterThan(0);
    expect(isInside(player.position, BOUNDS)).toBe(true);
  });
});

function isInside(
  p: { x: number; y: number; z: number },
  b: { min: { x: number; y: number; z: number }; max: { x: number; y: number; z: number } },
): boolean {
  return (
    p.x >= b.min.x && p.x <= b.max.x && p.y >= b.min.y && p.y <= b.max.y &&
    p.z >= b.min.z && p.z <= b.max.z
  );
}

// Minimal placeholder arena (src/world/arena.ts per plan.md Project
// Structure). data-model.md §3: `Arena.bounds`, `Arena.spawnPoint`,
// `Arena.enemyPlacement` — exactly one placement (spec FR-002), spawn point
// and placement validated inside bounds. Placeholder geometry is generated
// in code (research.md R7) — no art assets in this module.

/** Shared 3-component vector (data-model.md field type). */
export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface ArenaBounds {
  min: Vec3;
  max: Vec3;
}

export interface EnemyPlacement {
  enemyId: string;
  position: Vec3;
}

export interface Arena {
  readonly bounds: ArenaBounds;
  readonly spawnPoint: Vec3;
  readonly enemyPlacement: EnemyPlacement;
}

/**
 * Initial bounds default *(tunable)* — recorded in data-model.md §3:
 * a 20×20 ground plane (x/z from −10 to +10, y 0). Subject to playtest
 * tuning during implementation.
 */
export const ARENA_BOUNDS_DEFAULT: ArenaBounds = {
  min: { x: -10, y: 0, z: -10 },
  max: { x: 10, y: 0, z: 10 },
};

/** Bounds are inclusive on every axis. */
export function isInsideBounds(position: Vec3, bounds: ArenaBounds): boolean {
  return (
    position.x >= bounds.min.x &&
    position.x <= bounds.max.x &&
    position.y >= bounds.min.y &&
    position.y <= bounds.max.y &&
    position.z >= bounds.min.z &&
    position.z <= bounds.max.z
  );
}

/**
 * Create an arena, validating data-model.md §3's rules: spawn point and
 * the (single) enemy placement must be inside bounds; exactly one
 * placement per arena (spec FR-002).
 */
export function createArena(
  bounds: ArenaBounds,
  spawnPoint: Vec3,
  enemyPlacement: EnemyPlacement,
): Arena {
  if (!isInsideBounds(spawnPoint, bounds)) {
    throw new Error(
      `Arena invalid: spawn point ${JSON.stringify(spawnPoint)} is outside bounds`,
    );
  }
  if (!isInsideBounds(enemyPlacement.position, bounds)) {
    throw new Error(
      `Arena invalid: enemy placement ${JSON.stringify(enemyPlacement.position)} is outside bounds`,
    );
  }
  return { bounds, spawnPoint, enemyPlacement };
}

/** The default placeholder arena for the slice-1 encounter (FR-002). */
export function createDefaultArena(): Arena {
  return createArena(
    ARENA_BOUNDS_DEFAULT,
    { x: 0, y: 0, z: 0 },
    { enemyId: "placeholder-enemy-1", position: { x: 3, y: 0, z: 0 } },
  );
}

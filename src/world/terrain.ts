// Analytic terrain (src/world/terrain.ts per plan.md Project Structure).
// data-model.md §3; research.md R2 — analytic height function + analytic
// colliders, no physics engine. The height function is the single source
// for both collision and the visible surface (src/world/terrain-mesh.ts
// samples it). Layout per docs/map-designer-agent/slice-map-size-recommendation.md
// (v2): map (x, y) → world (x, z), north = −z. Spec FR-001, FR-007,
// FR-008, FR-009, FR-025, FR-026.

/** Shared 3-component vector (data-model.md field type). */
export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

// ---------------------------------------------------------------------------
// Layout constants (map-doc v2 §2–§3)
// ---------------------------------------------------------------------------

/** Total slice area: 150 m (E–W) × 160 m (N–S) ≈ 2.4 ha (FR-001). */
export const AREA = { minX: 0, maxX: 150, minZ: 0, maxZ: 160 } as const;

/** Playable bowl floor between the boundary terrain. */
export const BOWL = { minX: 15, maxX: 138, minZ: 20, maxZ: 150 } as const;

/** Waystation terrace footprint, 14 × 12 m at the cliff base (FR-009). */
export const TERRACE = { minX: 60, maxX: 74, minZ: 20, maxZ: 32 } as const;
export const TERRACE_CENTER = { x: 67, z: 26 } as const;

/** Spawn point (map-doc v2 §3.3), facing the waystation (FR-002). */
export const spawnPoint: Vec3 = { x: 75, y: 0, z: 132 };

/** Boundary heights and water levels. */
export const CLIFF_TOP_Y = 12;
export const LEDGE_Y = 7;
export const RIVER_BED_Y = -2;
export const RIVER_WIDTH = 10;
export const STREAM_BED_Y = -0.6;
export const STREAM_WATER_Y = 0;
export const STREAM_WIDTH = 2.5;
export const FORD_STONE_TOP = 0.2;

/** Stream water band (z) and its walkable bank slopes. */
export const STREAM = { waterMinZ: 60, waterMaxZ: 62.5, bankMinZ: 59, bankMaxZ: 63.5 } as const;

/** River channel (x) at the east boundary. */
export const RIVER = { bankX: 138, farX: 148 } as const;

/** Town band along the south boundary (wall + rooftops). */
export const TOWN = { wallMinZ: 150, wallMaxZ: 151, bandMaxZ: 160 } as const;

/** Lift ledge shelf carved into the north cliff (+7 m). */
export const LEDGE = { minX: 58, maxX: 64, minZ: 13, maxZ: 17 } as const;

/** Lift shaft notch cut into the cliff base (boardable from the terrace). */
export const LIFT_SHAFT = { minX: 59.5, maxX: 62.5, minZ: 17, maxZ: 20 } as const;
export const LIFT_CENTER = { x: 61, z: 18.5 } as const;
export const LIFT_PLATFORM_SIZE = 3;

/** Saddle band in the north cliff behind the lift tower — keeps a sky gap
 *  along the spawn sightline so the POI reads on the skyline (SC-001). */
export const CLIFF_SADDLE = { minX: 56, maxX: 66, capY: 8 } as const;

/** Boiler (cylinder collider) and valve position on the terrace. */
export const BOILER = { x: 67, z: 26.5, radius: 1.5, height: 4 } as const;
export const VALVE_POSITION: Vec3 = { x: 67, y: 0, z: 23 };

// ---------------------------------------------------------------------------
// Movement tolerances (cartoon kinematic model, research.md R2)
// ---------------------------------------------------------------------------

/** Max ledge height the player can step up onto (m). */
export const STEP_UP = 0.6;
/** Max drop the player snaps down instead of going airborne (m). */
export const STEP_DOWN = 1.0;
/** Player collision radius (m) — bridges ford gaps ≤ 0.7 m (map-doc §3.4). */
export const PLAYER_RADIUS = 0.4;
/** Player height used for collider vertical overlap (m, FR-004 character). */
export const PLAYER_HEIGHT = 1.7;
/** Max walkable terrain slope (rise/run). Stream banks (0.6) are walkable;
 *  cliff faces (3.0) and river banks (4.0) are not — visible boundaries,
 *  never invisible walls (FR-008). */
export const MAX_WALK_SLOPE = 1.0;

// ---------------------------------------------------------------------------
// Colliders (data-model.md §3)
// ---------------------------------------------------------------------------

export interface BoxCollider {
  readonly kind: "box";
  readonly minX: number;
  readonly maxX: number;
  readonly minZ: number;
  readonly maxZ: number;
  readonly bottom: number;
  readonly top: number;
  /** Walkable tops (ford stones, lift platform) carry the player instead of
   *  pushing out when within STEP_UP of the feet. */
  readonly walkable: boolean;
}

export interface CylinderCollider {
  readonly kind: "cylinder";
  readonly x: number;
  readonly z: number;
  readonly radius: number;
  readonly bottom: number;
  readonly top: number;
  readonly walkable: boolean;
}

export type Collider = BoxCollider | CylinderCollider;

function fordStone(minZ: number, maxZ: number): BoxCollider {
  return {
    kind: "box",
    minX: 74.2,
    maxX: 75.8,
    minZ,
    maxZ,
    bottom: STREAM_BED_Y,
    top: FORD_STONE_TOP,
    walkable: true,
  };
}

/** Static analytic solids (data-model.md §3). The lift platform is a
 *  dynamic box supplied per-frame by src/game/lift.ts. */
export const colliders: readonly Collider[] = [
  {
    kind: "cylinder",
    x: BOILER.x,
    z: BOILER.z,
    radius: BOILER.radius,
    bottom: 0,
    top: BOILER.height,
    walkable: false,
  },
  // Stepping-stone ford on the golden path (gaps 0.2 m ≤ 0.7 m, FR-007).
  fordStone(59.2, 60.2),
  fordStone(60.4, 61.4),
  fordStone(61.6, 62.6),
  fordStone(62.8, 63.8),
  // Town wall at the south boundary (visible barrier, FR-008).
  {
    kind: "box",
    minX: AREA.minX,
    maxX: AREA.maxX,
    minZ: TOWN.wallMinZ,
    maxZ: TOWN.wallMaxZ,
    bottom: 0,
    top: 6,
    walkable: false,
  },
  // River bank edge at the east boundary (visible steep bank, FR-008/FR-026).
  {
    kind: "box",
    minX: RIVER.bankX,
    maxX: RIVER.bankX + 0.5,
    minZ: AREA.minZ,
    maxZ: AREA.maxZ,
    bottom: RIVER_BED_Y,
    top: CLIFF_TOP_Y,
    walkable: false,
  },
];

// ---------------------------------------------------------------------------
// Golden path (FR-025: path length floor ~125 m; ford crossing at x ≈ 75)
// ---------------------------------------------------------------------------

export const PATH_WAYPOINTS: readonly { x: number; z: number }[] = [
  { x: 75, z: 132 }, // spawn
  { x: 85, z: 116 },
  { x: 65, z: 100 },
  { x: 83, z: 84 },
  { x: 73, z: 68 },
  { x: 75, z: 64 }, // ford south approach
  { x: 75, z: 58 }, // ford north exit (crosses the stream at x = 75)
  { x: 69, z: 45 },
  { x: 67, z: 32 }, // terrace south edge
  { x: 67, z: 30.5 }, // terrace arrival (south of the boiler)
];

/** Length of the walkable golden path in meters (FR-025 floor: ~125 m). */
export function pathLength(): number {
  let total = 0;
  for (let i = 1; i < PATH_WAYPOINTS.length; i++) {
    const a = PATH_WAYPOINTS[i - 1]!;
    const b = PATH_WAYPOINTS[i]!;
    total += Math.hypot(b.x - a.x, b.z - a.z);
  }
  return total;
}

// ---------------------------------------------------------------------------
// Analytic height function (data-model.md §3, research.md R2)
// ---------------------------------------------------------------------------

function clamp01(t: number): number {
  return Math.min(Math.max(t, 0), 1);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp01(t);
}

/**
 * Analytic ground height at (x, z). Piecewise regions, in precedence order:
 * lift shaft notch → ledge shelf → river channel → west cliff → north cliff
 * (with the saddle band behind the lift tower) → town band → stream channel
 * → bowl floor. Boundary terrain is visible geometry, never an invisible
 * wall (FR-008); steep faces are unwalkable via the slope/step rules in the
 * movement code, and the jump math keeps every boundary out of reach
 * (SC-006 margins).
 */
export function terrainHeight(x: number, z: number): number {
  // Lift shaft notch: boardable floor at terrace level (carve precedence).
  if (
    x >= LIFT_SHAFT.minX &&
    x <= LIFT_SHAFT.maxX &&
    z >= LIFT_SHAFT.minZ &&
    z <= LIFT_SHAFT.maxZ
  ) {
    return 0;
  }
  // Lift ledge shelf carved into the north cliff (+7 m, FR-015).
  if (x >= LEDGE.minX && x <= LEDGE.maxX && z >= LEDGE.minZ && z <= LEDGE.maxZ) {
    return LEDGE_Y;
  }
  // River channel at the east boundary (unreachable; visual + margin math).
  if (x > RIVER.bankX - 0.5) {
    if (x <= RIVER.bankX) {
      // steep visible bank: 0 → −2 over 0.5 m
      return lerp(0, RIVER_BED_Y, (x - (RIVER.bankX - 0.5)) / 0.5);
    }
    if (x <= RIVER.farX) {
      return RIVER_BED_Y;
    }
    return lerp(RIVER_BED_Y, 0, (x - RIVER.farX) / 2);
  }
  // West cliff (x < 15): steep face rising to the +12 m cliff top.
  if (x < BOWL.minX) {
    return Math.min(CLIFF_TOP_Y, (BOWL.minX - x) * 3);
  }
  // North cliff (z < 20): steep face; saddle band behind the lift tower
  // caps at 8 m so the tower reads against the sky from spawn (SC-001).
  if (z < BOWL.minZ) {
    const cap =
      x >= CLIFF_SADDLE.minX && x <= CLIFF_SADDLE.maxX
        ? CLIFF_SADDLE.capY
        : CLIFF_TOP_Y;
    return Math.min(cap, (BOWL.minZ - z) * 3);
  }
  // Town band along the south boundary: flat ground behind the wall.
  if (z >= TOWN.wallMinZ) {
    return 0;
  }
  // Interior stream: 2.5 m water band with walkable banks both sides.
  if (z >= STREAM.bankMinZ && z <= STREAM.bankMaxZ) {
    if (z < STREAM.waterMinZ) {
      return lerp(0, STREAM_BED_Y, (z - STREAM.bankMinZ) / (STREAM.waterMinZ - STREAM.bankMinZ));
    }
    if (z <= STREAM.waterMaxZ) {
      return STREAM_BED_Y;
    }
    return lerp(STREAM_BED_Y, 0, (z - STREAM.waterMaxZ) / (STREAM.bankMaxZ - STREAM.waterMaxZ));
  }
  // Bowl floor and waystation terrace.
  return 0;
}

/** Water surface height at (x, z); −Infinity where there is no water. */
export function waterSurfaceAt(x: number, z: number): number {
  if (
    x >= BOWL.minX &&
    x <= BOWL.maxX &&
    z >= STREAM.bankMinZ &&
    z <= STREAM.bankMaxZ
  ) {
    return STREAM_WATER_Y;
  }
  return Number.NEGATIVE_INFINITY;
}

/**
 * Water depth at (x, z) over the bare terrain (data-model.md §3).
 * Drives the wading state; the stream is wadeable anywhere (FR-007,
 * FR-026 — never a boundary). The player module composes this with the
 * ground query so ford stone tops read as dry.
 */
export function wadeDepth(x: number, z: number): number {
  const surface = waterSurfaceAt(x, z);
  if (surface === Number.NEGATIVE_INFINITY) {
    return 0;
  }
  return Math.max(0, surface - terrainHeight(x, z));
}

// ---------------------------------------------------------------------------
// Ground query and collision resolution (research.md R2)
// ---------------------------------------------------------------------------

const SAMPLE_OFFSETS: readonly [number, number][] = [
  [0, 0],
  [PLAYER_RADIUS, 0],
  [-PLAYER_RADIUS, 0],
  [0, PLAYER_RADIUS],
  [0, -PLAYER_RADIUS],
  [PLAYER_RADIUS * 0.707, PLAYER_RADIUS * 0.707],
  [-PLAYER_RADIUS * 0.707, PLAYER_RADIUS * 0.707],
  [PLAYER_RADIUS * 0.707, -PLAYER_RADIUS * 0.707],
  [-PLAYER_RADIUS * 0.707, -PLAYER_RADIUS * 0.707],
];

function boxContains(c: BoxCollider, x: number, z: number): boolean {
  return x >= c.minX && x <= c.maxX && z >= c.minZ && z <= c.maxZ;
}

function cylinderContains(c: CylinderCollider, x: number, z: number): boolean {
  return Math.hypot(x - c.x, z - c.z) <= c.radius;
}

function colliderContains(c: Collider, x: number, z: number): boolean {
  return c.kind === "box" ? boxContains(c, x, z) : cylinderContains(c, x, z);
}

/**
 * Walkable ground height at (x, z) for a player whose feet are at feetY.
 * Terrain is sampled at the center point only — radius sampling terrain
 * would let the player ratchet up steep faces (the movement probe rules
 * keep those unclimbable, SC-006). Walkable collider tops (ford stones,
 * lift platform) are sampled over a ring at PLAYER_RADIUS, which bridges
 * ford gaps ≤ 0.7 m so the ford is walkable at full walk speed
 * (map-doc v2 §3.4 "forgiving, deterministic collision").
 * `extra` carries dynamic colliders (the lift platform box).
 */
export function groundHeightAt(
  x: number,
  z: number,
  feetY: number,
  extra: readonly Collider[] = [],
): number {
  let best = terrainHeight(x, z);
  for (const [ox, oz] of SAMPLE_OFFSETS) {
    const sx = x + ox;
    const sz = z + oz;
    for (const c of [...colliders, ...extra]) {
      if (c.walkable && c.top <= feetY + STEP_UP && colliderContains(c, sx, sz)) {
        best = Math.max(best, c.top);
      }
    }
  }
  return best;
}

/**
 * Push-out resolution against non-walkable solids whose vertical span
 * overlaps the player body ([feetY, feetY + PLAYER_HEIGHT]) and whose top
 * is above STEP_UP (data-model.md §3). Mutates pos.x / pos.z. All solids
 * coincide with visible terrain or props — no invisible walls (FR-008).
 */
export function resolveCollisions(
  pos: Vec3,
  feetY: number,
  radius: number = PLAYER_RADIUS,
  extra: readonly Collider[] = [],
): void {
  for (const c of [...colliders, ...extra]) {
    if (c.walkable && c.top <= feetY + STEP_UP) {
      continue; // step-up-able walkable top: carried by the ground query
    }
    if (c.top <= feetY + STEP_UP || c.bottom >= feetY + PLAYER_HEIGHT) {
      continue; // below the feet or overhead: no horizontal blocking
    }
    if (c.kind === "cylinder") {
      const dx = pos.x - c.x;
      const dz = pos.z - c.z;
      const dist = Math.hypot(dx, dz);
      const minDist = c.radius + radius;
      if (dist < minDist) {
        const nx = dist > 1e-9 ? dx / dist : 1;
        const nz = dist > 1e-9 ? dz / dist : 0;
        pos.x = c.x + nx * minDist;
        pos.z = c.z + nz * minDist;
      }
    } else {
      // Circle vs box: closest point on the box to the circle center.
      const closestX = Math.min(Math.max(pos.x, c.minX), c.maxX);
      const closestZ = Math.min(Math.max(pos.z, c.minZ), c.maxZ);
      let dx = pos.x - closestX;
      let dz = pos.z - closestZ;
      let dist = Math.hypot(dx, dz);
      if (dist > 1e-9) {
        if (dist < radius) {
          pos.x = closestX + (dx / dist) * radius;
          pos.z = closestZ + (dz / dist) * radius;
        }
      } else {
        // Center inside the box: push out along the minimum translation axis.
        const toMinX = pos.x - c.minX;
        const toMaxX = c.maxX - pos.x;
        const toMinZ = pos.z - c.minZ;
        const toMaxZ = c.maxZ - pos.z;
        const min = Math.min(toMinX, toMaxX, toMinZ, toMaxZ);
        if (min === toMinX) pos.x = c.minX - radius;
        else if (min === toMaxX) pos.x = c.maxX + radius;
        else if (min === toMinZ) pos.z = c.minZ - radius;
        else pos.z = c.maxZ + radius;
      }
    }
  }
}

/** Terrain slope magnitude (rise/run) at (x, z) via central differences. */
export function slopeAt(x: number, z: number): number {
  const d = 0.35;
  const gx = (terrainHeight(x + d, z) - terrainHeight(x - d, z)) / (2 * d);
  const gz = (terrainHeight(x, z + d) - terrainHeight(x, z - d)) / (2 * d);
  return Math.hypot(gx, gz);
}

/**
 * Safety net: push a position that has ended up inside terrain (feet below
 * the height function) back out along the downhill gradient. The movement
 * probe rules prevent this in normal play; this guarantees no player ever
 * remains embedded in a cliff face.
 */
export function resolveTerrainPenetration(pos: Vec3): void {
  for (let i = 0; i < 8; i++) {
    const h = terrainHeight(pos.x, pos.z);
    if (h <= pos.y + 0.01) {
      break;
    }
    const d = 0.1;
    const gx = (terrainHeight(pos.x + d, pos.z) - terrainHeight(pos.x - d, pos.z)) / (2 * d);
    const gz = (terrainHeight(pos.x, pos.z + d) - terrainHeight(pos.x, pos.z - d)) / (2 * d);
    const gl = Math.hypot(gx, gz);
    if (gl < 1e-6) {
      break;
    }
    const step = (h - pos.y) / gl + 0.05;
    pos.x -= (gx / gl) * step;
    pos.z -= (gz / gl) * step;
  }
}

/** Browser-independent world query consumed by the player module. */
export interface WorldQuery {
  groundHeight(x: number, z: number, feetY: number): number;
  wadeDepth(x: number, z: number): number;
  waterSurfaceAt(x: number, z: number): number;
  terrainHeight(x: number, z: number): number;
  resolveCollisions(pos: Vec3, feetY: number): void;
  resolveTerrainPenetration(pos: Vec3): void;
}

/** Compose the world query; `extra` supplies dynamic colliders (lift). */
export function createWorldQuery(extra: readonly Collider[] = []): WorldQuery {
  return {
    groundHeight: (x, z, feetY) => groundHeightAt(x, z, feetY, extra),
    wadeDepth: (x, z) => wadeDepth(x, z),
    waterSurfaceAt: (x, z) => waterSurfaceAt(x, z),
    terrainHeight: (x, z) => terrainHeight(x, z),
    resolveCollisions: (pos, feetY) => resolveCollisions(pos, feetY, PLAYER_RADIUS, extra),
    resolveTerrainPenetration: (pos) => resolveTerrainPenetration(pos),
  };
}

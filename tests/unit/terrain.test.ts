import { describe, expect, it } from "vitest";
import {
  JUMP_HEIGHT,
  RUN_JUMP_DISTANCE,
  WALK_JUMP_DISTANCE,
} from "../../src/game/player";
import {
  AREA,
  BOWL,
  CLIFF_TOP_Y,
  colliders,
  createWorldQuery,
  groundHeightAt,
  LEDGE_Y,
  PATH_WAYPOINTS,
  pathLength,
  PLAYER_RADIUS,
  resolveCollisions,
  RIVER_BED_Y,
  RIVER_WIDTH,
  slopeAt,
  spawnPoint,
  STREAM_BED_Y,
  STREAM_WATER_Y,
  STREAM_WIDTH,
  MAX_WALK_SLOPE,
  TERRACE_CENTER,
  terrainHeight,
  wadeDepth,
} from "../../src/world/terrain";

// Analytic terrain (data-model.md §3; research.md R2; tasks T005/T008):
// terrainHeight regions, wadeDepth, collider push-out, spawn point,
// walkable path length. Spec FR-001, FR-007, FR-009, FR-025.

describe("Terrain.terrainHeight regions (data-model.md §3)", () => {
  it("returns the bowl floor height away from all features", () => {
    expect(terrainHeight(75, 100)).toBe(0);
    expect(terrainHeight(100, 40)).toBe(0);
    expect(terrainHeight(30, 130)).toBe(0);
  });

  it("carves the stream channel with walkable banks", () => {
    expect(terrainHeight(75, 61.25)).toBeCloseTo(STREAM_BED_Y, 6);
    // banks slope gently enough to walk out on both sides (FR-007)
    const southBank = terrainHeight(75, 59.5);
    const northBank = terrainHeight(75, 63.0);
    expect(southBank).toBeGreaterThan(STREAM_BED_Y);
    expect(southBank).toBeLessThan(STREAM_WATER_Y);
    expect(northBank).toBeGreaterThan(STREAM_BED_Y);
    expect(northBank).toBeLessThan(STREAM_WATER_Y);
  });

  it("carves the river channel at the east boundary", () => {
    expect(terrainHeight(143, 100)).toBeCloseTo(RIVER_BED_Y, 6);
  });

  it("keeps the waystation terrace at floor level", () => {
    expect(terrainHeight(TERRACE_CENTER.x, TERRACE_CENTER.z)).toBe(0);
    expect(terrainHeight(62, 30)).toBe(0);
  });

  it("raises the cliff top along the west and north boundaries", () => {
    expect(terrainHeight(5, 100)).toBeCloseTo(CLIFF_TOP_Y, 6); // west
    expect(terrainHeight(100, 5)).toBeCloseTo(CLIFF_TOP_Y, 6); // north
  });

  it("carves the lift ledge at +7 m and the lift shaft notch at floor level", () => {
    expect(terrainHeight(61, 15)).toBeCloseTo(LEDGE_Y, 6);
    expect(terrainHeight(61, 18.5)).toBe(0); // shaft notch, boardable from terrace
  });

  it("provides a playable area of approximately 150 m × 160 m (FR-001)", () => {
    expect(AREA.maxX - AREA.minX).toBeCloseTo(150, 6);
    expect(AREA.maxZ - AREA.minZ).toBeCloseTo(160, 6);
  });
});

describe("Terrain.wadeDepth (data-model.md §3, FR-007)", () => {
  it("returns the water depth inside the stream channel", () => {
    expect(wadeDepth(75, 61.25)).toBeCloseTo(
      STREAM_WATER_Y - STREAM_BED_Y,
      6,
    );
  });

  it("returns partial depth on the sloping banks", () => {
    const depth = wadeDepth(75, 59.5);
    expect(depth).toBeGreaterThan(0);
    expect(depth).toBeLessThan(STREAM_WATER_Y - STREAM_BED_Y);
  });

  it("returns zero outside the stream — the stream is never a boundary", () => {
    expect(wadeDepth(75, 100)).toBe(0);
    expect(wadeDepth(143, 100)).toBe(0); // river is unreachable, not wadeable
  });
});

describe("Terrain.spawnPoint (data-model.md §3, FR-002, FR-009)", () => {
  it("lies inside the bowl and clear of the south town band", () => {
    expect(spawnPoint.x).toBeGreaterThan(BOWL.minX);
    expect(spawnPoint.x).toBeLessThan(BOWL.maxX);
    expect(spawnPoint.z).toBeGreaterThan(BOWL.minZ);
    expect(spawnPoint.z).toBeLessThan(150); // town band starts at z=150
  });

  it("sits ~106 m straight-line from the terrace center (FR-009)", () => {
    const dx = spawnPoint.x - TERRACE_CENTER.x;
    const dz = spawnPoint.z - TERRACE_CENTER.z;
    const distance = Math.hypot(dx, dz);
    expect(distance).toBeGreaterThan(100);
    expect(distance).toBeLessThan(115);
  });
});

describe("Terrain walkable path (FR-025, FR-009)", () => {
  it("has a path length of at least ~125 m along the walkable path", () => {
    expect(pathLength()).toBeGreaterThanOrEqual(125);
  });

  it("crosses the stream at the stepping-stone ford (x ≈ 74–76)", () => {
    // Consecutive waypoints must straddle the stream (z 60–62.5) at the ford.
    let crosses = false;
    for (let i = 1; i < PATH_WAYPOINTS.length; i++) {
      const a = PATH_WAYPOINTS[i - 1]!;
      const b = PATH_WAYPOINTS[i]!;
      const straddles =
        (a.z > 63.5 && b.z < 59) || (a.z < 59 && b.z > 63.5);
      if (straddles) {
        crosses = true;
        expect(a.x).toBeGreaterThanOrEqual(74);
        expect(a.x).toBeLessThanOrEqual(76);
        expect(b.x).toBeGreaterThanOrEqual(74);
        expect(b.x).toBeLessThanOrEqual(76);
      }
    }
    expect(crosses).toBe(true);
  });

  it("stays inside the bowl on every waypoint", () => {
    for (const p of PATH_WAYPOINTS) {
      expect(p.x).toBeGreaterThan(BOWL.minX);
      expect(p.x).toBeLessThan(BOWL.maxX);
      expect(p.z).toBeGreaterThan(BOWL.minZ);
      expect(p.z).toBeLessThan(BOWL.maxZ);
    }
  });
});

describe("Terrain.colliders push-out (data-model.md §3, research.md R2)", () => {
  it("pushes the player out of the boiler cylinder", () => {
    const pos = { x: 67, y: 0, z: 26.5 }; // boiler center
    resolveCollisions(pos, 0);
    const dx = pos.x - 67;
    const dz = pos.z - 26.5;
    expect(Math.hypot(dx, dz)).toBeGreaterThanOrEqual(1.5 + PLAYER_RADIUS - 1e-9);
  });

  it("pushes the player out of the town wall at the south boundary", () => {
    const pos = { x: 75, y: 0, z: 150.5 };
    resolveCollisions(pos, 0);
    expect(pos.z).toBeLessThanOrEqual(150 - PLAYER_RADIUS + 1e-9);
  });

  it("pushes the player out at the visible river bank edge (east)", () => {
    const pos = { x: 138.2, y: 0, z: 100 };
    resolveCollisions(pos, 0);
    expect(pos.x).toBeLessThanOrEqual(138 - PLAYER_RADIUS + 1e-9);
  });

  it("does not push the player around on open bowl floor", () => {
    const pos = { x: 75, y: 0, z: 100 };
    resolveCollisions(pos, 0);
    expect(pos.x).toBeCloseTo(75, 9);
    expect(pos.z).toBeCloseTo(100, 9);
  });
});

describe("Terrain ground query — ford stones and wading (FR-007)", () => {
  it("makes the ford stone tops walkable from the bank (step-up)", () => {
    // Stone 2 spans z ∈ [60.4, 61.4] at x ∈ [74.2, 75.8], top +0.2.
    expect(groundHeightAt(75, 61.0, 0)).toBeCloseTo(0.2, 6);
  });

  it("bridges the ford gaps via the player radius (gaps ≤ 0.7 m walkable)", () => {
    // Gap between stone 1 (z ≤ 60.2) and stone 2 (z ≥ 60.4).
    expect(groundHeightAt(75, 60.3, 0)).toBeCloseTo(0.2, 6);
  });

  it("returns the stream bed away from the ford — wadeable anywhere", () => {
    expect(groundHeightAt(100, 61.25, 0)).toBeCloseTo(STREAM_BED_Y, 6);
  });

  it("exposes a WorldQuery composing ground height, wade depth, and push-out", () => {
    const world = createWorldQuery();
    expect(world.groundHeight(75, 61.0, 0)).toBeCloseTo(0.2, 6);
    expect(world.wadeDepth(75, 61.25)).toBeCloseTo(0.6, 6);
    const pos = { x: 67, y: 0, z: 26.5 };
    world.resolveCollisions(pos, 0);
    expect(Math.hypot(pos.x - 67, pos.z - 26.5)).toBeGreaterThanOrEqual(
      1.5 + PLAYER_RADIUS - 1e-9,
    );
  });
});

describe("Terrain collider inventory (data-model.md §3)", () => {
  it("declares the boiler, ford stones, town wall, and boundary bank", () => {
    const kinds = colliders.map((c) => c.kind);
    expect(kinds).toContain("cylinder"); // boiler
    expect(kinds.filter((k) => k === "box").length).toBeGreaterThanOrEqual(6); // 4 stones + wall + bank
  });

  it("keeps the river width at the 3.0× max-jump-distance class (FR-026)", () => {
    expect(RIVER_WIDTH).toBeGreaterThanOrEqual(10);
  });
});

describe("boundary margins (SC-006, FR-008, FR-026)", () => {
  it("cliff top is 10.0× the jump height", () => {
    expect(CLIFF_TOP_Y / JUMP_HEIGHT).toBeCloseTo(10.0, 1);
  });

  it("lift ledge is 5.8× the jump height", () => {
    expect(LEDGE_Y / JUMP_HEIGHT).toBeCloseTo(5.8, 1);
  });

  it("river is 3.0× the max jump distance (river-class water boundary)", () => {
    expect(RIVER_WIDTH / RUN_JUMP_DISTANCE).toBeCloseTo(3.0, 1);
  });

  it("stream is intentionally clearable at run but not at walk (FR-007)", () => {
    expect(RUN_JUMP_DISTANCE).toBeGreaterThan(STREAM_WIDTH);
    expect(WALK_JUMP_DISTANCE).toBeLessThan(STREAM_WIDTH);
  });

  it("keeps cliff faces too steep to walk while stream banks stay walkable", () => {
    expect(slopeAt(13, 100)).toBeGreaterThan(MAX_WALK_SLOPE); // west cliff face
    expect(slopeAt(100, 18)).toBeGreaterThan(MAX_WALK_SLOPE); // north cliff face
    expect(slopeAt(137.8, 100)).toBeGreaterThan(MAX_WALK_SLOPE); // river bank
    expect(slopeAt(75, 59.5)).toBeLessThanOrEqual(MAX_WALK_SLOPE); // stream bank
    expect(slopeAt(75, 100)).toBeLessThanOrEqual(MAX_WALK_SLOPE); // bowl floor
  });
});

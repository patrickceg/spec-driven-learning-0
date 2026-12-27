import { describe, expect, it } from "vitest";
import {
  buildTerrainSurface,
  GRID_COLS,
  GRID_ROWS,
} from "../../src/world/terrain-mesh";
import {
  AREA,
  CLIFF_TOP_Y,
  LEDGE_Y,
  RIVER_BED_Y,
  spawnPoint,
  STREAM_BED_Y,
  TERRACE_CENTER,
  terrainHeight,
} from "../../src/world/terrain";

// World surface generator (research.md R5; data-model.md §3; tasks
// T010/T013): buildTerrainSurface() samples Terrain.terrainHeight into
// positions/indices/vertex colors — the visible world surface. Spec
// FR-008 (visible natural boundaries), SC-001 (sky gap behind the lift
// tower along the spawn sightline).

describe("buildTerrainSurface (data-model.md §3, research.md R5)", () => {
  const surface = buildTerrainSurface();

  it("returns positions, indices, and vertex colors", () => {
    expect(surface.positions.length).toBeGreaterThan(0);
    expect(surface.indices.length).toBeGreaterThan(0);
    expect(surface.colors.length).toBe(surface.positions.length);
    expect(surface.positions.length % 3).toBe(0);
  });

  it("samples vertex heights equal to Terrain.terrainHeight within ε", () => {
    // The first GRID_COLS × GRID_ROWS vertices are the terrain grid.
    const gridVerts = GRID_COLS * GRID_ROWS;
    expect(surface.positions.length / 3).toBeGreaterThanOrEqual(gridVerts);
    for (let v = 0; v < gridVerts; v += 97) {
      const x = surface.positions[v * 3]!;
      const y = surface.positions[v * 3 + 1]!;
      const z = surface.positions[v * 3 + 2]!;
      expect(y).toBeCloseTo(terrainHeight(x, z), 6);
    }
  });

  it("covers the full 150 × 160 m bounds", () => {
    const gridVerts = GRID_COLS * GRID_ROWS;
    let minX = Infinity;
    let maxX = -Infinity;
    let minZ = Infinity;
    let maxZ = -Infinity;
    for (let v = 0; v < gridVerts; v++) {
      minX = Math.min(minX, surface.positions[v * 3]!);
      maxX = Math.max(maxX, surface.positions[v * 3]!);
      minZ = Math.min(minZ, surface.positions[v * 3 + 2]!);
      maxZ = Math.max(maxZ, surface.positions[v * 3 + 2]!);
    }
    expect(minX).toBeCloseTo(AREA.minX, 6);
    expect(maxX).toBeCloseTo(AREA.maxX, 6);
    expect(minZ).toBeCloseTo(AREA.minZ, 6);
    expect(maxZ).toBeCloseTo(AREA.maxZ, 6);
  });

  it("reaches the cliff top +12 m (W/N) and the river bed −2 m (E)", () => {
    const gridVerts = GRID_COLS * GRID_ROWS;
    let maxY = -Infinity;
    let minY = Infinity;
    for (let v = 0; v < gridVerts; v++) {
      const y = surface.positions[v * 3 + 1]!;
      maxY = Math.max(maxY, y);
      minY = Math.min(minY, y);
    }
    expect(maxY).toBeCloseTo(CLIFF_TOP_Y, 6);
    expect(minY).toBeCloseTo(RIVER_BED_Y, 6);
  });

  it("includes the stream channel, terrace, and lift ledge regions", () => {
    const gridVerts = GRID_COLS * GRID_ROWS;
    const heights = new Set<number>();
    for (let v = 0; v < gridVerts; v++) {
      heights.add(Math.round(surface.positions[v * 3 + 1]! * 100) / 100);
    }
    expect(heights.has(Math.round(STREAM_BED_Y * 100) / 100)).toBe(true);
    expect(heights.has(0)).toBe(true); // bowl floor / terrace
    expect(heights.has(LEDGE_Y)).toBe(true);
    expect(terrainHeight(TERRACE_CENTER.x, TERRACE_CENTER.z)).toBe(0);
  });

  it("has a visible bank lip at the river edge (≥ 0.3 m drop, FR-008)", () => {
    // East boundary: the ground drops steeply into the river channel.
    const lipTop = terrainHeight(137.4, 100);
    const lipBottom = terrainHeight(138.1, 100);
    expect(lipTop - lipBottom).toBeGreaterThanOrEqual(0.3);
  });

  it("keeps all indices in range and every coordinate NaN-free", () => {
    const vertCount = surface.positions.length / 3;
    for (const index of surface.indices) {
      expect(index).toBeGreaterThanOrEqual(0);
      expect(index).toBeLessThan(vertCount);
      expect(Number.isInteger(index)).toBe(true);
    }
    for (const value of surface.positions) {
      expect(Number.isNaN(value)).toBe(false);
    }
    for (const value of surface.colors) {
      expect(Number.isNaN(value)).toBe(false);
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThanOrEqual(1);
    }
  });

  it("leaves a sky gap behind the lift tower along the spawn sightline (SC-001)", () => {
    // Sightline from spawn toward the lift tower at (61, 18.5); behind the
    // tower (further along the ray) the terrain must stay below the ~10 m
    // tower top so the POI reads on the skyline.
    const towerX = 61;
    const towerZ = 18.5;
    const dirX = towerX - spawnPoint.x;
    const dirZ = towerZ - spawnPoint.z;
    const len = Math.hypot(dirX, dirZ);
    const ux = dirX / len;
    const uz = dirZ / len;
    for (let s = 2; s <= 30; s += 2) {
      const x = towerX + ux * s;
      const z = towerZ + uz * s;
      expect(terrainHeight(x, z)).toBeLessThanOrEqual(8.5);
    }
  });
});

// Visible world surface (src/world/terrain-mesh.ts per plan.md Project
// Structure). research.md R5; data-model.md §3 — the surface is sampled
// from Terrain.terrainHeight (~2 m cells), so the analytic function is the
// single source for both collision and geometry. Bowl floor, cliff strata
// (W/N) to +12 m, river trough + visible bank lip (E, −2 m), stream
// channel with water surface, ford stones, town wall ribbon + blocky
// rooftops (S). Flat per-region vertex colors, all generated in code
// (FR-008 visible natural boundaries; FR-021/FR-022). The sky gap behind
// the lift tower along the spawn sightline (SC-001) comes from the terrain
// saddle band (see terrain.ts CLIFF_SADDLE).

import {
  BufferGeometry,
  DoubleSide,
  Float32BufferAttribute,
  Mesh,
  MeshBasicNodeMaterial,
} from "three/webgpu";
import {
  AREA,
  BOWL,
  LEDGE,
  RIVER,
  STREAM,
  TERRACE,
  TOWN,
  terrainHeight,
} from "./terrain";

/** Terrain grid resolution: ~2 m cells over the full 150 × 160 m area. */
export const GRID_STEP = 2;
export const GRID_COLS = (AREA.maxX - AREA.minX) / GRID_STEP + 1; // 76
export const GRID_ROWS = (AREA.maxZ - AREA.minZ) / GRID_STEP + 1; // 81

export interface SurfaceData {
  positions: number[];
  indices: number[];
  colors: number[];
}

// Flat per-region palette (vibrant storybook colors, FR-022).
const COLOR = {
  floor: [0.49, 0.78, 0.31],
  cliffA: [0.6, 0.56, 0.52],
  cliffB: [0.49, 0.45, 0.42],
  riverBed: [0.29, 0.42, 0.49],
  streamBed: [0.76, 0.7, 0.5],
  town: [0.42, 0.36, 0.31],
  terrace: [0.66, 0.64, 0.6],
  ledge: [0.72, 0.69, 0.64],
  streamWater: [0.49, 0.78, 0.89],
  riverWater: [0.29, 0.56, 0.77],
  wall: [0.54, 0.5, 0.43],
  stone: [0.6, 0.6, 0.56],
  roofA: [0.79, 0.44, 0.29],
  roofB: [0.91, 0.84, 0.66],
  roofC: [0.54, 0.35, 0.23],
} as const;

type RGB = readonly [number, number, number];

function colorAt(x: number, z: number, h: number): RGB {
  if (x > RIVER.bankX - 0.5) return COLOR.riverBed;
  if (z >= TOWN.wallMinZ) return COLOR.town;
  if (x >= TERRACE.minX && x <= TERRACE.maxX && z >= TERRACE.minZ && z <= TERRACE.maxZ) {
    return COLOR.terrace;
  }
  if (x >= LEDGE.minX && x <= LEDGE.maxX && z >= LEDGE.minZ && z <= LEDGE.maxZ) {
    return COLOR.ledge;
  }
  if (z >= STREAM.bankMinZ && z <= STREAM.bankMaxZ) return COLOR.streamBed;
  if (h > 1.5) {
    // Cliff strata: alternating bands by height.
    return Math.floor(h / 3) % 2 === 0 ? COLOR.cliffA : COLOR.cliffB;
  }
  return COLOR.floor;
}

/** Append a flat-colored box (24 verts / 36 indices) to the surface. */
function addBox(
  out: SurfaceData,
  cx: number,
  cy: number,
  cz: number,
  sx: number,
  sy: number,
  sz: number,
  color: RGB,
): void {
  const hx = sx / 2;
  const hy = sy / 2;
  const hz = sz / 2;
  const base = out.positions.length / 3;
  // 6 faces × 4 verts; each face wound CCW seen from outside.
  const faces: Array<Array<[number, number, number]>> = [
    // +x
    [
      [hx, -hy, -hz],
      [hx, -hy, hz],
      [hx, hy, hz],
      [hx, hy, -hz],
    ],
    // −x
    [
      [-hx, -hy, hz],
      [-hx, -hy, -hz],
      [-hx, hy, -hz],
      [-hx, hy, hz],
    ],
    // +y
    [
      [-hx, hy, -hz],
      [hx, hy, -hz],
      [hx, hy, hz],
      [-hx, hy, hz],
    ],
    // −y
    [
      [-hx, -hy, hz],
      [hx, -hy, hz],
      [hx, -hy, -hz],
      [-hx, -hy, -hz],
    ],
    // +z
    [
      [-hx, -hy, hz],
      [-hx, hy, hz],
      [hx, hy, hz],
      [hx, -hy, hz],
    ],
    // −z
    [
      [hx, -hy, -hz],
      [hx, hy, -hz],
      [-hx, hy, -hz],
      [-hx, -hy, -hz],
    ],
  ];
  for (const face of faces) {
    for (const [vx, vy, vz] of face) {
      out.positions.push(cx + vx, cy + vy, cz + vz);
      out.colors.push(color[0], color[1], color[2]);
    }
    const v = out.positions.length / 3 - 4;
    out.indices.push(v, v + 1, v + 2, v, v + 2, v + 3);
  }
  void base;
}

/**
 * Build the visible world surface. The first GRID_COLS × GRID_ROWS
 * vertices are the terrain grid sampled from terrainHeight; water
 * surfaces, ford stones, and the town wall/rooftops follow.
 */
export function buildTerrainSurface(): SurfaceData {
  const out: SurfaceData = { positions: [], indices: [], colors: [] };

  // 1. Terrain grid.
  for (let row = 0; row < GRID_ROWS; row++) {
    for (let col = 0; col < GRID_COLS; col++) {
      const x = AREA.minX + col * GRID_STEP;
      const z = AREA.minZ + row * GRID_STEP;
      const h = terrainHeight(x, z);
      out.positions.push(x, h, z);
      const c = colorAt(x, z, h);
      out.colors.push(c[0], c[1], c[2]);
    }
  }
  for (let row = 0; row < GRID_ROWS - 1; row++) {
    for (let col = 0; col < GRID_COLS - 1; col++) {
      const a = row * GRID_COLS + col;
      const b = a + 1;
      const c = a + GRID_COLS;
      const d = c + 1;
      out.indices.push(a, c, b, b, c, d); // up-facing winding
    }
  }

  // 2. Stream water surface (y = 0 over the 2.5 m water band).
  {
    const zA = STREAM.waterMinZ;
    const zB = STREAM.waterMaxZ;
    const cols = Math.round((BOWL.maxX - BOWL.minX) / GRID_STEP);
    const base = out.positions.length / 3;
    for (let i = 0; i <= cols; i++) {
      const x = BOWL.minX + (i * (BOWL.maxX - BOWL.minX)) / cols;
      out.positions.push(x, 0, zA, x, 0, zB);
      out.colors.push(...COLOR.streamWater, ...COLOR.streamWater);
    }
    for (let i = 0; i < cols; i++) {
      const a = base + i * 2;
      const b = a + 2;
      const c = a + 1;
      const d = b + 1;
      out.indices.push(a, c, b, b, c, d);
    }
  }

  // 3. River water surface (y = −2 over the 10 m channel).
  {
    const rows = Math.round((AREA.maxZ - AREA.minZ) / GRID_STEP);
    const base = out.positions.length / 3;
    for (let i = 0; i <= rows; i++) {
      const z = AREA.minZ + (i * (AREA.maxZ - AREA.minZ)) / rows;
      out.positions.push(RIVER.bankX, -2, z, RIVER.farX, -2, z);
      out.colors.push(...COLOR.riverWater, ...COLOR.riverWater);
    }
    for (let i = 0; i < rows; i++) {
      const a = base + i * 2;
      const b = a + 2;
      const c = a + 1;
      const d = b + 1;
      out.indices.push(a, b, c, b, d, c);
    }
  }

  // 4. Ford stepping stones (visual counterparts of the colliders).
  for (const zCenter of [59.7, 60.9, 62.1, 63.3]) {
    addBox(out, 75, -0.2, zCenter, 1.6, 0.8, 1.0, COLOR.stone);
  }

  // 5. Town wall ribbon + blocky rooftops along the south boundary.
  addBox(out, 75, 3, 150.5, 150, 6, 1, COLOR.wall);
  const roofs: Array<[number, number, number, number, number, RGB]> = [
    [12, 2.5, 154, 10, 5, COLOR.roofA],
    [30, 3.5, 156, 12, 7, COLOR.roofB],
    [52, 2, 153, 9, 4, COLOR.roofC],
    [70, 4, 157, 14, 8, COLOR.roofA],
    [92, 3, 154, 11, 6, COLOR.roofB],
    [112, 2.5, 156, 10, 5, COLOR.roofC],
    [132, 3.5, 153, 12, 7, COLOR.roofA],
    [145, 2, 157, 8, 4, COLOR.roofB],
  ];
  for (const [x, cy, z, sx, sy, color] of roofs) {
    addBox(out, x, cy, z, sx, sy, 6, color);
  }

  return out;
}

/** three.js adapter: build the renderable mesh from the surface data. */
export function createTerrainMesh(surface: SurfaceData): Mesh {
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(surface.positions, 3));
  geometry.setAttribute("color", new Float32BufferAttribute(surface.colors, 3));
  geometry.setIndex(surface.indices);
  const material = new MeshBasicNodeMaterial({
    vertexColors: true,
    side: DoubleSide,
  });
  return new Mesh(geometry, material);
}

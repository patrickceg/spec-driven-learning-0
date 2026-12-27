// Vista backdrop (src/world/backdrop.ts per plan.md Project Structure).
// research.md R10; spec FR-015 — the reward vista from the +7 m ledge:
// valley, fields, river, airship, switchback road as the visible way
// onward. A low-poly ring clear of the playable bowl, merged into a
// single static mesh, with the fog cutoff hiding the ring seam
// (map-doc v2 §3.6: fog cutoff ~260 m). Blob shadows only; all geometry
// generated in code (FR-021).

import {
  BufferGeometry,
  DoubleSide,
  Float32BufferAttribute,
  Mesh,
  MeshBasicNodeMaterial,
} from "three/webgpu";
import { AREA } from "./terrain";

/** Fog cutoff distance (m) — map-doc v2 §3.6 design reference. */
export const FOG_FAR = 260;
export const FOG_NEAR = 170;

/** Backdrop ring center (bowl center) and radii. */
const CENTER = { x: 75, z: 80 };
const RING_INNER = 170;
const RING_OUTER = 260;

export interface BackdropData {
  positions: number[];
  indices: number[];
  colors: number[];
  fogNear: number;
  fogFar: number;
  features: {
    valley: boolean;
    fields: boolean;
    river: boolean;
    airship: boolean;
    switchbackRoad: boolean;
  };
  bounds: { minX: number; maxX: number; minY: number; maxY: number; minZ: number; maxZ: number };
}

type RGB = readonly [number, number, number];

const COLOR = {
  valley: [0.36, 0.55, 0.3],
  fieldA: [0.85, 0.78, 0.35],
  fieldB: [0.55, 0.7, 0.32],
  fieldC: [0.75, 0.6, 0.3],
  river: [0.3, 0.55, 0.75],
  airship: [0.92, 0.9, 0.85],
  gondola: [0.6, 0.35, 0.25],
  hill: [0.45, 0.5, 0.35],
  road: [0.8, 0.72, 0.55],
} as const;

interface Builder {
  positions: number[];
  indices: number[];
  colors: number[];
}

function addQuad(b: Builder, corners: Array<[number, number, number]>, color: RGB): void {
  const base = b.positions.length / 3;
  for (const [x, y, z] of corners) {
    b.positions.push(x, y, z);
    b.colors.push(color[0], color[1], color[2]);
  }
  b.indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
}

function addBox(
  b: Builder,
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
  const faces: Array<Array<[number, number, number]>> = [
    [[hx, -hy, -hz], [hx, -hy, hz], [hx, hy, hz], [hx, hy, -hz]],
    [[-hx, -hy, hz], [-hx, -hy, -hz], [-hx, hy, -hz], [-hx, hy, hz]],
    [[-hx, hy, -hz], [hx, hy, -hz], [hx, hy, hz], [-hx, hy, hz]],
    [[-hx, -hy, hz], [hx, -hy, hz], [hx, -hy, -hz], [-hx, -hy, -hz]],
    [[-hx, -hy, hz], [-hx, hy, hz], [hx, hy, hz], [hx, -hy, hz]],
    [[hx, -hy, -hz], [hx, hy, -hz], [-hx, hy, -hz], [-hx, -hy, -hz]],
  ];
  for (const face of faces) {
    addQuad(
      b,
      face.map(([x, y, z]) => [cx + x, cy + y, cz + z] as [number, number, number]),
      color,
    );
  }
}

/** Build the backdrop ring as pure data (unit-testable without a GPU). */
export function buildBackdrop(): BackdropData {
  const b: Builder = { positions: [], indices: [], colors: [] };
  const features = {
    valley: false,
    fields: false,
    river: false,
    airship: false,
    switchbackRoad: false,
  };

  // 1. Valley floor: annulus ring around the bowl at y = −8.
  {
    const segments = 48;
    const y = -8;
    for (let i = 0; i < segments; i++) {
      const a0 = (i / segments) * Math.PI * 2;
      const a1 = ((i + 1) / segments) * Math.PI * 2;
      const p = (r: number, a: number): [number, number, number] => [
        CENTER.x + r * Math.cos(a),
        y,
        CENTER.z + r * Math.sin(a),
      ];
      addQuad(
        b,
        [p(RING_INNER, a0), p(RING_OUTER, a0), p(RING_OUTER, a1), p(RING_INNER, a1)],
        COLOR.valley,
      );
    }
    features.valley = true;
  }

  // 2. Fields: colored patches on the valley floor.
  {
    const patches: Array<[number, number, number, RGB]> = [
      // [angle, radius, size, color]
      [0.3, 200, 26, COLOR.fieldA],
      [0.9, 215, 30, COLOR.fieldB],
      [1.6, 195, 22, COLOR.fieldC],
      [2.4, 210, 28, COLOR.fieldA],
      [3.1, 200, 24, COLOR.fieldB],
      [3.9, 220, 32, COLOR.fieldC],
      [4.7, 205, 26, COLOR.fieldA],
      [5.5, 215, 30, COLOR.fieldB],
    ];
    for (const [angle, radius, size, color] of patches) {
      const cx = CENTER.x + radius * Math.cos(angle);
      const cz = CENTER.z + radius * Math.sin(angle);
      const h = size / 2;
      addQuad(
        b,
        [
          [cx - h, -7.9, cz - h],
          [cx + h, -7.9, cz - h],
          [cx + h, -7.9, cz + h],
          [cx - h, -7.9, cz + h],
        ],
        color,
      );
    }
    features.fields = true;
  }

  // 3. River continuation: ribbon flowing east from the boundary river.
  {
    const zCenter = 80;
    const width = 10;
    const x0 = AREA.maxX + 4;
    const x1 = CENTER.x + RING_OUTER - 10;
    addQuad(
      b,
      [
        [x0, -7.5, zCenter - width / 2],
        [x1, -7.5, zCenter - width / 2],
        [x1, -7.5, zCenter + width / 2],
        [x0, -7.5, zCenter + width / 2],
      ],
      COLOR.river,
    );
    features.river = true;
  }

  // 4. Airship: ellipsoid envelope + gondola, high over the valley.
  {
    const ax = 200;
    const ay = 35;
    const az = 40;
    // Envelope approximated by two stacked boxes (low-poly ring budget).
    addBox(b, ax, ay, az, 16, 5, 6, COLOR.airship);
    addBox(b, ax, ay + 3.2, az, 10, 2.4, 4, COLOR.airship);
    addBox(b, ax, ay - 3.6, az, 5, 2, 2.4, COLOR.gondola);
    features.airship = true;
  }

  // 5. Switchback road: zigzag ribbon climbing a distant hill (NW).
  {
    const hx = -60;
    const hz = -40;
    // Hill: low-poly cone approximated by stacked boxes.
    addBox(b, hx, 5, hz, 70, 10, 70, COLOR.hill);
    addBox(b, hx, 13, hz, 46, 6, 46, COLOR.hill);
    addBox(b, hx, 18, hz, 24, 4, 24, COLOR.hill);
    // Road: switchback quads on the hill's south face.
    const roadY = [1.5, 4.5, 7.5, 10.5, 13.5, 16.5];
    for (let i = 0; i < roadY.length; i++) {
      const y = roadY[i]!;
      const halfWidth = 26 - i * 3.5;
      const zFace = hz + 35 - i * 6;
      const dir = i % 2 === 0 ? 1 : -1;
      addQuad(
        b,
        [
          [hx - dir * halfWidth, y, zFace],
          [hx + dir * halfWidth, y, zFace],
          [hx + dir * halfWidth, y + 0.4, zFace - 2.5],
          [hx - dir * halfWidth, y + 0.4, zFace - 2.5],
        ],
        COLOR.road,
      );
    }
    features.switchbackRoad = true;
  }

  // Bounds.
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (let i = 0; i < b.positions.length; i += 3) {
    const x = b.positions[i]!;
    const y = b.positions[i + 1]!;
    const z = b.positions[i + 2]!;
    minX = Math.min(minX, x);
    maxX = Math.max(maxX, x);
    minY = Math.min(minY, y);
    maxY = Math.max(maxY, y);
    minZ = Math.min(minZ, z);
    maxZ = Math.max(maxZ, z);
  }

  return {
    positions: b.positions,
    indices: b.indices,
    colors: b.colors,
    fogNear: FOG_NEAR,
    fogFar: FOG_FAR,
    features,
    bounds: { minX, maxX, minY, maxY, minZ, maxZ },
  };
}

/** three.js adapter: one merged static mesh for the whole backdrop. */
export function createBackdropMesh(data: BackdropData): Mesh {
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(data.positions, 3));
  geometry.setAttribute("color", new Float32BufferAttribute(data.colors, 3));
  geometry.setIndex(data.indices);
  const material = new MeshBasicNodeMaterial({
    vertexColors: true,
    side: DoubleSide,
  });
  return new Mesh(geometry, material);
}

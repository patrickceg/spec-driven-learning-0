import { describe, expect, it } from "vitest";
import {
  buildBackdrop,
  FOG_FAR,
} from "../../src/world/backdrop";
import { AREA } from "../../src/world/terrain";

// Vista backdrop (research.md R10; spec FR-015; tasks T031/T033):
// a low-poly backdrop ring clear of the playable bowl with valley,
// fields, river, airship, and switchback-road geometry; fog cutoff;
// merged static geometry; bounds sane; no NaN.

describe("buildBackdrop (FR-015, research.md R10)", () => {
  const backdrop = buildBackdrop();

  it("contains valley, fields, river, airship, and switchback-road geometry", () => {
    expect(backdrop.features.valley).toBe(true);
    expect(backdrop.features.fields).toBe(true);
    expect(backdrop.features.river).toBe(true);
    expect(backdrop.features.airship).toBe(true);
    expect(backdrop.features.switchbackRoad).toBe(true);
  });

  it("declares the fog cutoff distance (~260 m, map-doc v2 §3.6)", () => {
    expect(backdrop.fogFar).toBeCloseTo(FOG_FAR, 6);
    expect(FOG_FAR).toBeCloseTo(260, 6);
    expect(backdrop.fogNear).toBeLessThan(backdrop.fogFar);
    expect(backdrop.fogNear).toBeGreaterThan(0);
  });

  it("keeps every vertex clear of the playable bowl", () => {
    for (let i = 0; i < backdrop.positions.length; i += 3) {
      const x = backdrop.positions[i]!;
      const z = backdrop.positions[i + 2]!;
      const insideBowl =
        x >= AREA.minX && x <= AREA.maxX && z >= AREA.minZ && z <= AREA.maxZ;
      expect(insideBowl).toBe(false);
    }
  });

  it("returns merged static geometry: one positions/indices/colors set", () => {
    expect(backdrop.positions.length).toBeGreaterThan(0);
    expect(backdrop.positions.length % 3).toBe(0);
    expect(backdrop.colors.length).toBe(backdrop.positions.length);
    expect(backdrop.indices.length).toBeGreaterThan(0);
    expect(backdrop.indices.length % 3).toBe(0);
    const vertCount = backdrop.positions.length / 3;
    for (const index of backdrop.indices) {
      expect(index).toBeGreaterThanOrEqual(0);
      expect(index).toBeLessThan(vertCount);
    }
  });

  it("has sane bounds and no NaN", () => {
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    let minZ = Infinity;
    let maxZ = -Infinity;
    for (let i = 0; i < backdrop.positions.length; i += 3) {
      const x = backdrop.positions[i]!;
      const y = backdrop.positions[i + 1]!;
      const z = backdrop.positions[i + 2]!;
      expect(Number.isNaN(x)).toBe(false);
      expect(Number.isNaN(y)).toBe(false);
      expect(Number.isNaN(z)).toBe(false);
      minX = Math.min(minX, x);
      maxX = Math.max(maxX, x);
      minY = Math.min(minY, y);
      maxY = Math.max(maxY, y);
      minZ = Math.min(minZ, z);
      maxZ = Math.max(maxZ, z);
    }
    expect(minY).toBeGreaterThanOrEqual(-20);
    expect(maxY).toBeLessThanOrEqual(60);
    expect(maxX - minX).toBeLessThanOrEqual(600);
    expect(maxZ - minZ).toBeLessThanOrEqual(600);
    expect(backdrop.bounds).toEqual({ minX, maxX, minY, maxY, minZ, maxZ });
  });

  it("places the airship above the valley floor", () => {
    // The airship is the highest backdrop feature.
    expect(backdrop.bounds.maxY).toBeGreaterThan(20);
  });
});

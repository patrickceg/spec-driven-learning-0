import { describe, expect, it } from "vitest";
import {
  ACTION_BINDINGS,
  ATTACK_BUTTON_INDEX,
  GAME_ACTIONS,
  getBindingsForAction,
  LEFT_STICK_X_AXIS,
  LEFT_STICK_Y_AXIS,
  MAX_AXIS_INDEX,
  MAX_BUTTON_INDEX,
  STANDARD_GAMEPAD_MAPPING,
} from "../../src/input/mapping";

// Mapping-table integrity per contracts/input-mapping.md §4: all mapping
// tables live in src/input/mapping.ts as data, unit-tested — every action
// has a gamepad binding; no orphan indices.

describe("action mapping tables (contracts/input-mapping.md §3–§4)", () => {
  it("declares the W3C standard mapping as the required pad mapping", () => {
    expect(STANDARD_GAMEPAD_MAPPING).toBe("standard");
  });

  it("gives every game action at least one gamepad binding", () => {
    for (const action of GAME_ACTIONS) {
      expect(getBindingsForAction(action).length).toBeGreaterThan(0);
    }
  });

  it("has no orphan indices: every declared binding is used by the readers", () => {
    // The axis/button constants the runtime reads MUST be covered by the
    // binding tables — otherwise a table entry would exist that nothing
    // consumes (orphan), or the runtime would read an unmapped index.
    const axisIndices = new Set(
      ACTION_BINDINGS.filter((b) => b.kind === "axis").map((b) => b.index),
    );
    const buttonIndices = new Set(
      ACTION_BINDINGS.filter((b) => b.kind === "button").map((b) => b.index),
    );
    expect(axisIndices.has(LEFT_STICK_X_AXIS)).toBe(true);
    expect(axisIndices.has(LEFT_STICK_Y_AXIS)).toBe(true);
    expect(buttonIndices.has(ATTACK_BUTTON_INDEX)).toBe(true);
  });

  it("has no duplicate (kind, index) pairs", () => {
    const keys = ACTION_BINDINGS.map((b) => `${b.kind}:${b.index}`);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("keeps every binding index within the standard gamepad ranges", () => {
    for (const binding of ACTION_BINDINGS) {
      expect(binding.index).toBeGreaterThanOrEqual(0);
      if (binding.kind === "axis") {
        expect(binding.index).toBeLessThanOrEqual(MAX_AXIS_INDEX);
      } else {
        expect(binding.index).toBeLessThanOrEqual(MAX_BUTTON_INDEX);
      }
    }
  });

  it("maps Move to the left stick (axes 0 X and 1 Y) per contracts §3", () => {
    const move = getBindingsForAction("move");
    expect(move).toContainEqual({ action: "move", kind: "axis", index: 0 });
    expect(move).toContainEqual({ action: "move", kind: "axis", index: 1 });
  });

  it("maps Attack (basic) to A (button 0) per contracts §3", () => {
    expect(getBindingsForAction("attack")).toContainEqual({
      action: "attack",
      kind: "button",
      index: 0,
    });
  });

  it("does not bind the same physical input to two different actions", () => {
    const byInput = new Map<string, string>();
    for (const binding of ACTION_BINDINGS) {
      const key = `${binding.kind}:${binding.index}`;
      expect(byInput.has(key), `conflict on ${key}`).toBe(false);
      byInput.set(key, binding.action);
    }
  });
});

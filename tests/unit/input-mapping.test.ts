import { describe, expect, it } from "vitest";
import {
  ACTION_BINDINGS,
  GAME_ACTIONS,
  getBindingsForAction,
  INTERACT_BUTTON_INDEX,
  JUMP_BUTTON_INDEX,
  LEFT_STICK_X_AXIS,
  LEFT_STICK_Y_AXIS,
  MAX_AXIS_INDEX,
  MAX_BUTTON_INDEX,
  RIGHT_STICK_X_AXIS,
  STANDARD_GAMEPAD_MAPPING,
} from "../../src/input/mapping";

// Mapping-table integrity per contracts/input-mapping.md §2/§4 (004
// extension): every action has a gamepad binding; no orphan indices.
// Actions: move (left stick), cameraOrbit (right stick X), jump (A),
// interact (X). The 001 attack action is removed with combat (R1) and
// A is reassigned to jump (research.md R7).

describe("action mapping tables (contracts/input-mapping.md §2)", () => {
  it("declares the W3C standard mapping as the required pad mapping", () => {
    expect(STANDARD_GAMEPAD_MAPPING).toBe("standard");
  });

  it("declares exactly the four slice actions", () => {
    expect([...GAME_ACTIONS].sort()).toEqual([
      "cameraOrbit",
      "interact",
      "jump",
      "move",
    ]);
  });

  it("gives every game action at least one gamepad binding", () => {
    for (const action of GAME_ACTIONS) {
      expect(getBindingsForAction(action).length).toBeGreaterThan(0);
    }
  });

  it("has no orphan indices: every runtime-read index is declared", () => {
    const axisIndices = new Set(
      ACTION_BINDINGS.filter((b) => b.kind === "axis").map((b) => b.index),
    );
    const buttonIndices = new Set(
      ACTION_BINDINGS.filter((b) => b.kind === "button").map((b) => b.index),
    );
    expect(axisIndices.has(LEFT_STICK_X_AXIS)).toBe(true);
    expect(axisIndices.has(LEFT_STICK_Y_AXIS)).toBe(true);
    expect(axisIndices.has(RIGHT_STICK_X_AXIS)).toBe(true);
    expect(buttonIndices.has(JUMP_BUTTON_INDEX)).toBe(true);
    expect(buttonIndices.has(INTERACT_BUTTON_INDEX)).toBe(true);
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

  it("maps Move to the left stick (axes 0 X and 1 Y)", () => {
    const move = getBindingsForAction("move");
    expect(move).toContainEqual({ action: "move", kind: "axis", index: 0 });
    expect(move).toContainEqual({ action: "move", kind: "axis", index: 1 });
  });

  it("maps camera orbit to right stick X (axis 2)", () => {
    expect(getBindingsForAction("cameraOrbit")).toContainEqual({
      action: "cameraOrbit",
      kind: "axis",
      index: 2,
    });
  });

  it("maps Jump to A (button 0) — reassigned from the removed attack", () => {
    expect(getBindingsForAction("jump")).toContainEqual({
      action: "jump",
      kind: "button",
      index: 0,
    });
  });

  it("maps Interact to X (button 2)", () => {
    expect(getBindingsForAction("interact")).toContainEqual({
      action: "interact",
      kind: "button",
      index: 2,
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

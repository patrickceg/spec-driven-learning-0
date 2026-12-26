// @vitest-environment happy-dom
import { describe, expect, it } from "vitest";
import {
  applyRadialDeadzone,
  createGamepadInput,
  DEFAULT_DEADZONE,
} from "../../src/input/gamepad";

// Radial deadzone math per contracts/input-mapping.md §2 and research.md R5:
// magnitude below/at deadzone → zero input; above → rescale
// (magnitude − deadzone) / (1 − deadzone) so full deflection still reaches
// maximum.

describe("radial deadzone (contracts/input-mapping.md §2)", () => {
  it("returns zero input below the deadzone threshold", () => {
    const result = applyRadialDeadzone(0.1, 0);
    expect(result).toEqual({ x: 0, y: 0 });
  });

  it("returns zero input AT the deadzone threshold", () => {
    const result = applyRadialDeadzone(0.15, 0);
    expect(result).toEqual({ x: 0, y: 0 });
  });

  it("rescales input above the deadzone: (mag − dz) / (1 − dz)", () => {
    // magnitude 0.575 → (0.575 − 0.15) / (1 − 0.15) = 0.5
    const result = applyRadialDeadzone(0.575, 0);
    expect(result.x).toBeCloseTo(0.5, 10);
    expect(result.y).toBe(0);
  });

  it("full deflection reaches maximum (no attenuation at the rim)", () => {
    expect(applyRadialDeadzone(1, 0)).toEqual({ x: 1, y: 0 });
    expect(applyRadialDeadzone(0, 1)).toEqual({ x: 0, y: 1 });
    expect(applyRadialDeadzone(0, -1)).toEqual({ x: 0, y: -1 });
  });

  it("preserves the input direction when rescaling", () => {
    // (0.3, 0.4) has magnitude 0.5 → rescaled magnitude (0.5 − 0.15)/0.85
    const result = applyRadialDeadzone(0.3, 0.4);
    const rescaledMag = (0.5 - 0.15) / (1 - 0.15);
    expect(result.x).toBeCloseTo((0.3 / 0.5) * rescaledMag, 10);
    expect(result.y).toBeCloseTo((0.4 / 0.5) * rescaledMag, 10);
    // Direction preserved: same ratio between the components.
    expect(result.x / result.y).toBeCloseTo(0.3 / 0.4, 10);
  });

  it("defaults to the 0.15 tunable deadzone (contracts §2 default)", () => {
    expect(DEFAULT_DEADZONE).toBe(0.15);
    // Just below default → zero; just above → non-zero.
    expect(applyRadialDeadzone(0.149, 0)).toEqual({ x: 0, y: 0 });
    expect(applyRadialDeadzone(0.16, 0).x).toBeGreaterThan(0);
  });
});

// Gamepad polling per contracts/input-mapping.md §1: poll getGamepads()
// every frame, first pad with mapping === "standard".

function fakeGamepad(overrides: Partial<Gamepad> = {}): Gamepad {
  return {
    id: "Xbox 360 Controller (XInput STANDARD)",
    index: 0,
    connected: true,
    mapping: "standard",
    axes: [0, 0, 0, 0],
    buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0, touched: false })),
    timestamp: 0,
    vibrationActuator: undefined,
    ...overrides,
  } as Gamepad;
}

describe("gamepad polling (contracts/input-mapping.md §1)", () => {
  it("returns zeroed input when no gamepad is connected", () => {
    const input = createGamepadInput({ getGamepads: () => [] });
    expect(input.hasController()).toBe(false);
    expect(input.poll()).toEqual({ moveX: 0, moveY: 0, attackPressed: false });
  });

  it("uses the first standard-mapping pad and applies the deadzone", () => {
    const pad = fakeGamepad({ axes: [1, 0, 0, 0] });
    const input = createGamepadInput({ getGamepads: () => [null, pad] });
    expect(input.hasController()).toBe(true);
    expect(input.poll()).toEqual({ moveX: 1, moveY: 0, attackPressed: false });
  });

  it("skips pads that are not standard-mapping", () => {
    const nonStandard = fakeGamepad({ mapping: "non-standard" as GamepadMappingType });
    const input = createGamepadInput({ getGamepads: () => [nonStandard] });
    expect(input.hasController()).toBe(false);
    expect(input.poll()).toEqual({ moveX: 0, moveY: 0, attackPressed: false });
  });

  it("reads attack from the mapped basic-attack button (A, button 0)", () => {
    const pressedButtons = Array.from({ length: 17 }, (_unused, i) =>
      i === 0 ? { pressed: true, value: 1, touched: false } : { pressed: false, value: 0, touched: false },
    );
    const pad = fakeGamepad({ buttons: pressedButtons });
    const input = createGamepadInput({ getGamepads: () => [pad] });
    expect(input.poll().attackPressed).toBe(true);
  });

  it("reports zeroed input once the pad is removed from getGamepads()", () => {
  const pad = fakeGamepad({ axes: [0.5, 0, 0, 0] });
    const input = createGamepadInput({ getGamepads: () => [pad] });
    expect(input.poll().moveX).toBeGreaterThan(0);
    const gone = createGamepadInput({ getGamepads: () => [] });
    expect(gone.poll()).toEqual({ moveX: 0, moveY: 0, attackPressed: false });
  });
});

describe("gamepad hot-plug lifecycle (contracts/input-mapping.md §1)", () => {
  it("invokes onConnect on gamepadconnected", () => {
    const calls: string[] = [];
    createGamepadInput({ onConnect: () => calls.push("connect") });
    window.dispatchEvent(new Event("gamepadconnected"));
    expect(calls).toEqual(["connect"]);
  });

  it("invokes onDisconnect on gamepaddisconnected", () => {
    const calls: string[] = [];
    createGamepadInput({ onDisconnect: () => calls.push("disconnect") });
    window.dispatchEvent(new Event("gamepaddisconnected"));
    expect(calls).toEqual(["disconnect"]);
  });

  it("stops listening after dispose()", () => {
    const calls: string[] = [];
    const input = createGamepadInput({ onConnect: () => calls.push("connect") });
    input.dispose();
    window.dispatchEvent(new Event("gamepadconnected"));
    expect(calls).toEqual([]);
  });
});

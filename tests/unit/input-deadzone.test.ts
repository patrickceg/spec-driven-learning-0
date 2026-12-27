// @vitest-environment happy-dom
import { describe, expect, it } from "vitest";
import {
  applyRadialDeadzone,
  createGamepadInput,
  DEFAULT_DEADZONE,
} from "../../src/input/gamepad";

// Radial deadzone math per contracts/input-mapping.md §2 (001 tests carry
// forward unchanged) plus the 004 polling extensions (tasks T018/T022):
// right-stick orbit axis, jump/interact edge detection.
// 004 contract: contracts/input-mapping.md §2, §4.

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

function buttonsWith(...indices: number[]): Gamepad["buttons"] {
  return Array.from({ length: 17 }, (_unused, i) =>
    indices.includes(i)
      ? { pressed: true, value: 1, touched: false }
      : { pressed: false, value: 0, touched: false },
  );
}

const ZERO_INPUT = {
  moveX: 0,
  moveY: 0,
  cameraOrbitX: 0,
  jumpPressed: false,
  interactPressed: false,
};

describe("gamepad polling (contracts/input-mapping.md §1, §2)", () => {
  it("returns zeroed input when no gamepad is connected", () => {
    const input = createGamepadInput({ getGamepads: () => [] });
    expect(input.hasController()).toBe(false);
    expect(input.poll()).toEqual(ZERO_INPUT);
  });

  it("uses the first standard-mapping pad and applies the deadzone", () => {
    const pad = fakeGamepad({ axes: [1, 0, 0, 0] });
    const input = createGamepadInput({ getGamepads: () => [null, pad] });
    expect(input.hasController()).toBe(true);
    expect(input.poll()).toEqual({ ...ZERO_INPUT, moveX: 1 });
  });

  it("skips pads that are not standard-mapping", () => {
    const nonStandard = fakeGamepad({ mapping: "non-standard" as GamepadMappingType });
    const input = createGamepadInput({ getGamepads: () => [nonStandard] });
    expect(input.hasController()).toBe(false);
    expect(input.poll()).toEqual(ZERO_INPUT);
  });

  it("reads the camera orbit from right stick X (axis 2) with deadzone", () => {
    const pad = fakeGamepad({ axes: [0, 0, 0.575, 0] });
    const input = createGamepadInput({ getGamepads: () => [pad] });
    // 0.575 → rescaled (0.575 − 0.15) / 0.85 = 0.5
    expect(input.poll().cameraOrbitX).toBeCloseTo(0.5, 10);
  });

  it("zeroes the orbit axis inside the deadzone", () => {
    const pad = fakeGamepad({ axes: [0, 0, 0.1, 0] });
    const input = createGamepadInput({ getGamepads: () => [pad] });
    expect(input.poll().cameraOrbitX).toBe(0);
  });

  it("reports zeroed input once the pad is removed from getGamepads()", () => {
    const pad = fakeGamepad({ axes: [0.5, 0, 0, 0] });
    const input = createGamepadInput({ getGamepads: () => [pad] });
    expect(input.poll().moveX).toBeGreaterThan(0);
    const gone = createGamepadInput({ getGamepads: () => [] });
    expect(gone.poll()).toEqual(ZERO_INPUT);
  });
});

describe("jump and interact edge detection (contracts/input-mapping.md §2, §4)", () => {
  it("reads jump from A (button 0) as a single-frame edge", () => {
    const pad = fakeGamepad({ buttons: buttonsWith(0) });
    const input = createGamepadInput({ getGamepads: () => [pad] });
    expect(input.poll().jumpPressed).toBe(true); // press edge
    expect(input.poll().jumpPressed).toBe(false); // held: no repeat
    expect(input.poll().jumpPressed).toBe(false);
  });

  it("reads interact from X (button 2) as a single-frame edge", () => {
    const pad = fakeGamepad({ buttons: buttonsWith(2) });
    const input = createGamepadInput({ getGamepads: () => [pad] });
    expect(input.poll().interactPressed).toBe(true);
    expect(input.poll().interactPressed).toBe(false);
  });

  it("fires a new edge after release and re-press", () => {
    const held = fakeGamepad({ buttons: buttonsWith(0) });
    const released = fakeGamepad({ buttons: buttonsWith() });
    let current = held;
    const input = createGamepadInput({ getGamepads: () => [current] });
    expect(input.poll().jumpPressed).toBe(true);
    expect(input.poll().jumpPressed).toBe(false);
    current = released;
    expect(input.poll().jumpPressed).toBe(false);
    current = held;
    expect(input.poll().jumpPressed).toBe(true); // new press edge
  });

  it("detects jump and interact edges independently", () => {
    const pad = fakeGamepad({ buttons: buttonsWith(0, 2) });
    const input = createGamepadInput({ getGamepads: () => [pad] });
    const first = input.poll();
    expect(first.jumpPressed).toBe(true);
    expect(first.interactPressed).toBe(true);
    const second = input.poll();
    expect(second.jumpPressed).toBe(false);
    expect(second.interactPressed).toBe(false);
  });

  it("reports no edges when no pad is connected", () => {
    const input = createGamepadInput({ getGamepads: () => [] });
    expect(input.poll().jumpPressed).toBe(false);
    expect(input.poll().interactPressed).toBe(false);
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

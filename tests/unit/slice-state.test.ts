import { describe, expect, it } from "vitest";
import {
  createSliceState,
  LIFT_RIDE_MS,
  LIFT_START_DELAY_MS,
  TURN_DURATION_MS,
} from "../../src/slice/state";

// Slice state machine (data-model.md §6; contracts/slice-state.md §2–§4;
// tasks T004/T007): valve `unturned → turning → turned`, lift
// `bottom → rising → top` (one-shot), `activationElapsed` driving the
// activation chain. Entirely in-memory — no persistence (FR-024).
// Legal transitions only; illegal transitions are rejected.

describe("SliceState valve transitions (contracts/slice-state.md §2)", () => {
  it("starts unturned with the lift at the bottom and no activation elapsed", () => {
    const state = createSliceState();
    expect(state.valve).toBe("unturned");
    expect(state.lift).toBe("bottom");
    expect(state.activationElapsed).toBeNull();
  });

  it("transitions unturned → turning on an in-range interact press", () => {
    const state = createSliceState();
    expect(state.pressInteract(true)).toBe(true);
    expect(state.valve).toBe("turning");
  });

  it("rejects an out-of-range interact press (no-op)", () => {
    const state = createSliceState();
    expect(state.pressInteract(false)).toBe(false);
    expect(state.valve).toBe("unturned");
  });

  it("transitions turning → turned automatically after the auto-spin duration", () => {
    const state = createSliceState();
    state.pressInteract(true);
    state.update(TURN_DURATION_MS - 1);
    expect(state.valve).toBe("turning");
    state.update(1);
    expect(state.valve).toBe("turned");
    expect(state.activationElapsed).toBe(0);
  });

  it("rejects interact presses after turned (terminal for the session)", () => {
    const state = createSliceState();
    state.pressInteract(true);
    state.update(TURN_DURATION_MS);
    expect(state.pressInteract(true)).toBe(false);
    expect(state.valve).toBe("turned");
  });

  it("rejects illegal valve transitions", () => {
    const state = createSliceState();
    expect(() => state.transitionValve("turned")).toThrow();
    state.pressInteract(true);
    expect(() => state.transitionValve("unturned")).toThrow();
    state.update(TURN_DURATION_MS);
    expect(() => state.transitionValve("turning")).toThrow();
  });
});

describe("SliceState lift transitions (contracts/slice-state.md §3)", () => {
  it("starts the lift rising one chain delay after activation", () => {
    const state = createSliceState();
    state.pressInteract(true);
    state.update(TURN_DURATION_MS); // → turned, activationElapsed = 0
    state.update(LIFT_START_DELAY_MS - 1);
    expect(state.lift).toBe("bottom");
    state.update(1);
    expect(state.lift).toBe("rising");
  });

  it("transitions rising → top automatically on arrival (one-shot)", () => {
    const state = createSliceState();
    state.pressInteract(true);
    state.update(TURN_DURATION_MS);
    state.update(LIFT_START_DELAY_MS + LIFT_RIDE_MS - 1);
    expect(state.lift).toBe("rising");
    state.update(1);
    expect(state.lift).toBe("top");
  });

  it("stays at the top — no return trip (one-shot, terminal)", () => {
    const state = createSliceState();
    state.pressInteract(true);
    state.update(TURN_DURATION_MS + LIFT_START_DELAY_MS + LIFT_RIDE_MS);
    expect(state.lift).toBe("top");
    state.update(10_000);
    expect(state.lift).toBe("top");
    expect(() => state.transitionLift("rising")).toThrow();
    expect(() => state.transitionLift("bottom")).toThrow();
  });

  it("rejects illegal lift transitions", () => {
    const state = createSliceState();
    expect(() => state.transitionLift("top")).toThrow();
    expect(() => state.transitionLift("rising")).toThrow(); // needs activation first
  });
});

describe("SliceState activation chain (contracts/slice-state.md §4)", () => {
  it("runs needle → steam → pressure ring → lift start in order", () => {
    const state = createSliceState();
    state.pressInteract(true);
    state.update(TURN_DURATION_MS); // turned; chain t=0

    // t+0.0–0.5 s: gauge needle sweep
    expect(state.chain.needle).toBe(true);
    expect(state.chain.steam).toBe(false);
    expect(state.chain.pressureRing).toBe(false);
    expect(state.chain.liftStarted).toBe(false);

    // t+0.2–1.7 s: steam puffs
    state.update(200);
    expect(state.chain.needle).toBe(true);
    expect(state.chain.steam).toBe(true);

    // t+0.3–0.7 s: one 0.4 s pressure-burst ring
    state.update(100);
    expect(state.chain.pressureRing).toBe(true);
    state.update(400); // t=0.7
    expect(state.chain.pressureRing).toBe(false);
    expect(state.chain.steam).toBe(true);
    expect(state.chain.liftStarted).toBe(false);

    // needle done at t=0.5, steam done at t=1.7
    state.update(800); // t=1.5
    expect(state.chain.needle).toBe(false);
    state.update(200); // t=1.7
    expect(state.chain.steam).toBe(false);

    // t+1.0 s: lift starts rising
    expect(state.chain.liftStarted).toBe(true);
    expect(state.lift).toBe("rising");
  });

  it("has no chain effects before activation", () => {
    const state = createSliceState();
    expect(state.chain.needle).toBe(false);
    expect(state.chain.steam).toBe(false);
    expect(state.chain.pressureRing).toBe(false);
    expect(state.chain.liftStarted).toBe(false);
  });
});

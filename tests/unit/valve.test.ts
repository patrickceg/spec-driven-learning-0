import { describe, expect, it } from "vitest";
import { createEventBus } from "../../src/core/events";
import {
  createValve,
  INTERACT_RANGE,
} from "../../src/game/valve";
import { createSliceState, TURN_DURATION_MS } from "../../src/slice/state";
import { VALVE_POSITION } from "../../src/world/terrain";

// Waystation valve interaction (data-model.md §4; contracts/slice-state.md
// §2; tasks T025/T027/T029): interact range 2.5 m, single press triggers
// the auto-spin with no control lock (activation completes even if the
// player walks away), presses out of range are no-ops, in-range cue state,
// and the valveActivated event on completion. Spec FR-010–FR-012.

function makeValve() {
  const sliceState = createSliceState();
  const bus = createEventBus();
  const valve = createValve({ sliceState, eventBus: bus });
  return { sliceState, bus, valve };
}

describe("WaystationDevice fields (data-model.md §4)", () => {
  it("exposes the valve position, state, and interact range", () => {
    const { valve } = makeValve();
    expect(valve.valvePosition).toEqual(VALVE_POSITION);
    expect(valve.valveState).toBe("unturned");
    expect(valve.interactRange).toBeCloseTo(2.5, 6);
    expect(INTERACT_RANGE).toBeCloseTo(2.5, 6);
  });

  it("derives inRange from the player distance to the valve center", () => {
    const { valve } = makeValve();
    expect(valve.inRange({ x: VALVE_POSITION.x, y: 0, z: VALVE_POSITION.z + 2.4 })).toBe(true);
    expect(valve.inRange({ x: VALVE_POSITION.x, y: 0, z: VALVE_POSITION.z + 2.6 })).toBe(false);
    expect(valve.inRange({ x: VALVE_POSITION.x + 10, y: 0, z: VALVE_POSITION.z })).toBe(false);
  });
});

describe("valve interaction (FR-011, contracts/slice-state.md §2)", () => {
  it("starts the auto-spin on a single in-range press", () => {
    const { sliceState, valve } = makeValve();
    const playerPos = { x: VALVE_POSITION.x, y: 0, z: VALVE_POSITION.z + 1 };
    expect(valve.tryInteract(playerPos)).toBe(true);
    expect(sliceState.valve).toBe("turning");
    expect(valve.valveState).toBe("turning");
  });

  it("treats out-of-range presses as no-ops (no queued interact)", () => {
    const { sliceState, valve } = makeValve();
    const farPos = { x: VALVE_POSITION.x, y: 0, z: VALVE_POSITION.z + 10 };
    expect(valve.tryInteract(farPos)).toBe(false);
    expect(sliceState.valve).toBe("unturned");
  });

  it("completes activation even if the player walks away mid-spin (no control lock)", () => {
    const { sliceState, bus, valve } = makeValve();
    const events: string[] = [];
    bus.on("valveActivated", () => events.push("valveActivated"));
    const nearPos = { x: VALVE_POSITION.x, y: 0, z: VALVE_POSITION.z + 1 };
    valve.tryInteract(nearPos);
    // Player walks far away during the spin.
    sliceState.update(TURN_DURATION_MS / 2);
    valve.update();
    expect(sliceState.valve).toBe("turning");
    sliceState.update(TURN_DURATION_MS / 2);
    valve.update();
    expect(sliceState.valve).toBe("turned");
    expect(events).toEqual(["valveActivated"]);
  });

  it("publishes valveActivated exactly once, with the valve position", () => {
    const { sliceState, bus, valve } = makeValve();
    const positions: unknown[] = [];
    bus.on("valveActivated", (p) => positions.push(p.position));
    valve.tryInteract({ x: VALVE_POSITION.x, y: 0, z: VALVE_POSITION.z + 1 });
    sliceState.update(TURN_DURATION_MS);
    valve.update();
    valve.update();
    valve.update();
    expect(positions).toEqual([VALVE_POSITION]);
  });

  it("ignores further interact presses after turned", () => {
    const { sliceState, valve } = makeValve();
    valve.tryInteract({ x: VALVE_POSITION.x, y: 0, z: VALVE_POSITION.z + 1 });
    sliceState.update(TURN_DURATION_MS);
    valve.update();
    expect(valve.tryInteract({ x: VALVE_POSITION.x, y: 0, z: VALVE_POSITION.z + 1 })).toBe(false);
    expect(sliceState.valve).toBe("turned");
  });
});

describe("valve wheel spin and in-range cue (FR-011, FR-012)", () => {
  it("spins the wheel during the auto-spin and holds at the final angle", () => {
    const { sliceState, valve } = makeValve();
    expect(valve.spinAngle).toBeCloseTo(0, 9);
    valve.tryInteract({ x: VALVE_POSITION.x, y: 0, z: VALVE_POSITION.z + 1 });
    sliceState.update(TURN_DURATION_MS / 2);
    valve.update();
    const midSpin = valve.spinAngle;
    expect(midSpin).toBeGreaterThan(0);
    expect(midSpin).toBeLessThan(Math.PI * 2);
    sliceState.update(TURN_DURATION_MS / 2);
    valve.update();
    expect(valve.spinAngle).toBeCloseTo(Math.PI * 2, 6); // one full turn
    sliceState.update(5000);
    valve.update();
    expect(valve.spinAngle).toBeCloseTo(Math.PI * 2, 6); // holds
  });

  it("exposes the in-range cue state: ring pulse + button glyph, no text", () => {
    const { sliceState, valve } = makeValve();
    const nearPos = { x: VALVE_POSITION.x, y: 0, z: VALVE_POSITION.z + 1 };
    const farPos = { x: VALVE_POSITION.x, y: 0, z: VALVE_POSITION.z + 10 };
    expect(valve.inRangeCue(farPos)).toEqual({ ringPulse: false, glyphVisible: false });
    expect(valve.inRangeCue(nearPos)).toEqual({ ringPulse: true, glyphVisible: true });
    // Cue clears once the valve is turned.
    valve.tryInteract(nearPos);
    sliceState.update(TURN_DURATION_MS);
    valve.update();
    expect(valve.inRangeCue(nearPos)).toEqual({ ringPulse: false, glyphVisible: false });
  });
});

describe("activation chain exposure (data-model.md §4, contracts §4)", () => {
  it("mirrors the slice-state chain phases for the effects layer", () => {
    const { sliceState, valve } = makeValve();
    expect(valve.chain.needle).toBe(false);
    valve.tryInteract({ x: VALVE_POSITION.x, y: 0, z: VALVE_POSITION.z + 1 });
    sliceState.update(TURN_DURATION_MS); // turned, chain t=0
    valve.update();
    expect(valve.chain.needle).toBe(true);
    expect(valve.chain.steam).toBe(false);
    sliceState.update(300);
    valve.update();
    expect(valve.chain.steam).toBe(true);
    expect(valve.chain.pressureRing).toBe(true);
  });
});

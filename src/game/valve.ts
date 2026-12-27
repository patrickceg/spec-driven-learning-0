// Waystation valve device (src/game/valve.ts per plan.md Project Structure).
// data-model.md §4; contracts/slice-state.md §2/§4; spec FR-010–FR-013.
// One interactible: single press within 2.5 m starts the ~1.0 s auto-spin
// with NO control lock — activation completes even if the player walks
// away (FR-011). Publishes `valveActivated` on completion (data-model §7).
// The in-range cue is the signature ring pulse + one button glyph, no text
// (FR-012); the visual side lives in src/world/waystation.ts + main.ts.
// Browser-independent pure logic, unit-tested without a GPU or DOM.

import type { EventBus } from "../core/events";
import type { ChainPhase, SliceState, ValveState } from "../slice/state";
import { TURN_DURATION_MS } from "../slice/state";
import { VALVE_POSITION, type Vec3 } from "../world/terrain";

/** Interact range from the valve center (m) — DECIDED 2.5 (FR-011). */
export const INTERACT_RANGE = 2.5;

export interface InRangeCue {
  readonly ringPulse: boolean;
  readonly glyphVisible: boolean;
}

export interface WaystationDevice {
  readonly valvePosition: Vec3;
  readonly valveState: ValveState;
  readonly interactRange: number;
  /** Valve wheel rotation in radians (0 → 2π over the auto-spin). */
  readonly spinAngle: number;
  /** Activation-chain effect windows for the effects layer (contracts §4). */
  readonly chain: ChainPhase;
  inRange(playerPos: Vec3): boolean;
  inRangeCue(playerPos: Vec3): InRangeCue;
  /** Single interact press; returns whether a turn started (FR-011). */
  tryInteract(playerPos: Vec3): boolean;
  /** Edge-detect state changes; publishes valveActivated on completion. */
  update(): void;
}

export function createValve(options: {
  sliceState: SliceState;
  eventBus: EventBus;
  valvePosition?: Vec3;
}): WaystationDevice {
  const { sliceState, eventBus } = options;
  const valvePosition = options.valvePosition ?? VALVE_POSITION;
  let previousValveState: ValveState = sliceState.valve;

  function inRange(playerPos: Vec3): boolean {
    const dx = playerPos.x - valvePosition.x;
    const dz = playerPos.z - valvePosition.z;
    return Math.hypot(dx, dz) <= INTERACT_RANGE;
  }

  return {
    valvePosition,
    get valveState() {
      return sliceState.valve;
    },
    interactRange: INTERACT_RANGE,
    get spinAngle() {
      if (sliceState.valve === "unturned") return 0;
      if (sliceState.valve === "turned") return Math.PI * 2;
      return (sliceState.turnElapsed / TURN_DURATION_MS) * Math.PI * 2;
    },
    get chain() {
      return sliceState.chain;
    },
    inRange,
    inRangeCue(playerPos) {
      const active = sliceState.valve !== "turned" && inRange(playerPos);
      return { ringPulse: active, glyphVisible: active };
    },
    tryInteract(playerPos) {
      // Out-of-range presses are no-ops (no queued interact; contracts §3).
      return sliceState.pressInteract(inRange(playerPos));
    },
    update() {
      if (previousValveState !== "turned" && sliceState.valve === "turned") {
        eventBus.emit("valveActivated", { position: { ...valvePosition } });
      }
      previousValveState = sliceState.valve;
    },
  };
}

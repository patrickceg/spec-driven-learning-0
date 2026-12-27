// Slice state machine (src/slice/state.ts per plan.md Project Structure).
// data-model.md §6; contract: contracts/slice-state.md §2–§4.
// One progression axis: valve → activation chain → lift → ledge.
// Entirely in-memory — no persistence mechanism exists (spec FR-024;
// research.md R9). Pure TypeScript, unit-testable transition-by-transition.

export type ValveState = "unturned" | "turning" | "turned";
export type LiftState = "bottom" | "rising" | "top";

/** Auto-spin duration of the valve wheel (contracts/slice-state.md §2). */
export const TURN_DURATION_MS = 1000;
/** Chain delay from activation to lift start (game-feel DECIDED chain, t+1.0 s). */
export const LIFT_START_DELAY_MS = 1000;
/** Lift ride duration: 7 m at 1.0 m/s with 0.5 s ease-in/ease-out (FR-014). */
export const LIFT_RIDE_MS = 7500;

/** Activation-chain effect windows, ms since `turned` (contracts §4). */
export const CHAIN_NEEDLE_MS = 500;
export const CHAIN_STEAM_START_MS = 200;
export const CHAIN_STEAM_END_MS = 1700;
export const CHAIN_RING_START_MS = 300;
export const CHAIN_RING_END_MS = 700;

export interface ChainPhase {
  readonly needle: boolean;
  readonly steam: boolean;
  readonly pressureRing: boolean;
  readonly liftStarted: boolean;
}

export interface SliceState {
  readonly valve: ValveState;
  readonly lift: LiftState;
  /** ms since the valve completed its turn; null before activation. */
  readonly activationElapsed: number | null;
  /** ms since the auto-spin started (drives the wheel visual). */
  readonly turnElapsed: number;
  /** Active activation-chain effect windows (contracts/slice-state.md §4). */
  readonly chain: ChainPhase;
  /**
   * Single interact press. Transitions `unturned → turning` only when in
   * range; out-of-range presses and presses after `turned` are no-ops
   * (contracts §2–§3). Returns whether a turn started.
   */
  pressInteract(inRange: boolean): boolean;
  /** Advance timers one frame (auto-spin, chain, lift ride). */
  update(dtMs: number): void;
  /** Explicit valve transition — throws on illegal transitions. */
  transitionValve(next: ValveState): void;
  /** Explicit lift transition — throws on illegal transitions. */
  transitionLift(next: LiftState): void;
}

const VALVE_TRANSITIONS: Record<ValveState, readonly ValveState[]> = {
  unturned: ["turning"],
  turning: ["turned"],
  turned: [],
};

const LIFT_TRANSITIONS: Record<LiftState, readonly LiftState[]> = {
  bottom: ["rising"],
  rising: ["top"],
  top: [],
};

export function createSliceState(): SliceState {
  let valve: ValveState = "unturned";
  let lift: LiftState = "bottom";
  let turnElapsed = 0;
  let activationElapsed: number | null = null;

  function transitionValve(next: ValveState): void {
    if (!VALVE_TRANSITIONS[valve].includes(next)) {
      throw new Error(`Invalid valve transition: ${valve} → ${next}`);
    }
    valve = next;
    if (next === "turning") {
      turnElapsed = 0;
    } else if (next === "turned") {
      activationElapsed = 0;
    }
  }

  function transitionLift(next: LiftState): void {
    if (!LIFT_TRANSITIONS[lift].includes(next)) {
      throw new Error(`Invalid lift transition: ${lift} → ${next}`);
    }
    // bottom → rising only once the chain delay has elapsed (contracts §3).
    if (lift === "bottom" && next === "rising" && activationElapsed === null) {
      throw new Error("Invalid lift transition: bottom → rising before activation");
    }
    lift = next;
  }

  return {
    get valve() {
      return valve;
    },
    get lift() {
      return lift;
    },
    get activationElapsed() {
      return activationElapsed;
    },
    get turnElapsed() {
      return turnElapsed;
    },
    get chain(): ChainPhase {
      const t = activationElapsed;
      return {
        needle: t !== null && t < CHAIN_NEEDLE_MS,
        steam: t !== null && t >= CHAIN_STEAM_START_MS && t < CHAIN_STEAM_END_MS,
        pressureRing: t !== null && t >= CHAIN_RING_START_MS && t < CHAIN_RING_END_MS,
        liftStarted: lift !== "bottom",
      };
    },
    pressInteract(inRange) {
      if (valve !== "unturned" || !inRange) {
        return false; // no-op: out of range or already turned (contracts §2)
      }
      transitionValve("turning");
      return true;
    },
    update(dtMs) {
      let remaining = dtMs;
      // Phase 1: valve auto-spin (contracts §2).
      if (valve === "turning") {
        const needed = TURN_DURATION_MS - turnElapsed;
        if (remaining < needed) {
          turnElapsed += remaining;
          return;
        }
        turnElapsed = TURN_DURATION_MS;
        remaining -= needed;
        transitionValve("turned"); // activationElapsed = 0
      }
      if (activationElapsed === null) {
        return;
      }
      // Phase 2: activation chain + lift ride, both derived from
      // activationElapsed (data-model.md §6; contracts §3–§4).
      activationElapsed += remaining;
      if (lift === "bottom" && activationElapsed >= LIFT_START_DELAY_MS) {
        transitionLift("rising");
      }
      if (
        lift === "rising" &&
        activationElapsed - LIFT_START_DELAY_MS >= LIFT_RIDE_MS
      ) {
        transitionLift("top");
      }
    },
    transitionValve,
    transitionLift,
  };
}

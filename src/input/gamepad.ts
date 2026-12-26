// Gamepad polling (src/input/gamepad.ts per plan.md Project Structure).
// Polls `navigator.getGamepads()` every frame, uses the first pad with
// `mapping === "standard"`, applies the radial deadzone with range
// rescaling (contracts/input-mapping.md §1–§2; research.md R5), and
// handles hot-plug via `gamepadconnected`/`gamepaddisconnected` events.

import {
  ATTACK_BUTTON_INDEX,
  LEFT_STICK_X_AXIS,
  LEFT_STICK_Y_AXIS,
  STANDARD_GAMEPAD_MAPPING,
} from "./mapping";

/** Radial deadzone default — *(tunable)* (contracts/input-mapping.md §2). */
export const DEFAULT_DEADZONE = 0.15;

/** A zeroed movement vector: sub-deadzone input (contracts §2). */
export interface DeadzoneResult {
  x: number;
  y: number;
}

/**
 * Radial deadzone with range rescaling (contracts/input-mapping.md §2):
 * magnitude at or below the deadzone → zero input; above → rescale
 * (magnitude − deadzone) / (1 − deadzone) so full deflection still
 * reaches maximum, preserving direction.
 */
export function applyRadialDeadzone(
  x: number,
  y: number,
  deadzone: number = DEFAULT_DEADZONE,
): DeadzoneResult {
  const magnitude = Math.hypot(x, y);
  if (magnitude <= deadzone) {
    return { x: 0, y: 0 };
  }
  const rescaled = (magnitude - deadzone) / (1 - deadzone);
  return { x: (x / magnitude) * rescaled, y: (y / magnitude) * rescaled };
}

/** One frame of game input (matches core/loop.ts FrameInput shape). */
export interface GamepadFrameInput {
  moveX: number;
  moveY: number;
  attackPressed: boolean;
}

export interface GamepadInputOptions {
  /** Injectable for unit tests; defaults to `navigator.getGamepads`. */
  getGamepads?: () => (Gamepad | null)[];
  /** Called when a `gamepadconnected` event fires (hot-plug, contracts §1). */
  onConnect?: () => void;
  /** Called on `gamepaddisconnected` — reconnect prompt (contracts §1). */
  onDisconnect?: () => void;
}

export interface GamepadInput {
  /** Poll once per frame, before the update step (contracts §4). */
  poll(): GamepadFrameInput;
  /** Whether a standard-mapping pad is currently present. */
  hasController(): boolean;
  /**
   * Whether BOTH stick clicks (W3C standard buttons 10 = L3 and 11 = R3)
   * are pressed together — the gamepad side of the telemetry overlay
   * toggle (contracts/telemetry.md §2). Debug-only; not a game action.
   */
  areBothStickClicksPressed(): boolean;
  /** Remove the hot-plug event listeners. */
  dispose(): void;
}

function findStandardPad(pads: (Gamepad | null)[]): Gamepad | undefined {
  return pads.find(
    (pad): pad is Gamepad => pad !== null && pad.mapping === STANDARD_GAMEPAD_MAPPING,
  );
}

/**
 * Create the gamepad input source. Hot-plug events are wired to the
 * supplied callbacks (connect prompt / reconnect prompt lifecycle,
 * contracts/input-mapping.md §1).
 */
export function createGamepadInput(options: GamepadInputOptions = {}): GamepadInput {
  const { getGamepads, onConnect, onDisconnect } = options;
  const readGamepads: () => (Gamepad | null)[] =
    getGamepads ??
    (() => (typeof navigator !== "undefined" && navigator.getGamepads
      ? Array.from(navigator.getGamepads())
      : []));

  const handleConnect = (): void => onConnect?.();
  const handleDisconnect = (): void => onDisconnect?.();
  if (typeof window !== "undefined") {
    window.addEventListener("gamepadconnected", handleConnect);
    window.addEventListener("gamepaddisconnected", handleDisconnect);
  }

  return {
    poll() {
      const pad = findStandardPad(readGamepads());
      if (!pad) {
        return { moveX: 0, moveY: 0, attackPressed: false };
      }
      const move = applyRadialDeadzone(
        pad.axes[LEFT_STICK_X_AXIS] ?? 0,
        pad.axes[LEFT_STICK_Y_AXIS] ?? 0,
      );
      const attackPressed = pad.buttons[ATTACK_BUTTON_INDEX]?.pressed ?? false;
      return { moveX: move.x, moveY: move.y, attackPressed };
    },
    hasController() {
      return findStandardPad(readGamepads()) !== undefined;
    },
    areBothStickClicksPressed() {
      // W3C standard mapping: button 10 = left stick click (L3),
      // button 11 = right stick click (R3).
      const pad = findStandardPad(readGamepads());
      if (!pad) {
        return false;
      }
      return (pad.buttons[10]?.pressed ?? false) && (pad.buttons[11]?.pressed ?? false);
    },
    dispose() {
      if (typeof window !== "undefined") {
        window.removeEventListener("gamepadconnected", handleConnect);
        window.removeEventListener("gamepaddisconnected", handleDisconnect);
      }
    },
  };
}

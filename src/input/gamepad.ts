// Gamepad input source (src/input/gamepad.ts per plan.md Project Structure).
// 001 polling/deadzone/hot-plug carried forward; 004 extensions per
// contracts/input-mapping.md §2 and research.md R7: right stick X camera
// orbit, jump (A) and interact (X) with edge detection. Connection-
// lifecycle prompts ride along as inherited wiring but are not a
// requirement this slice (spec.md Clarifications).

import {
  INTERACT_BUTTON_INDEX,
  JUMP_BUTTON_INDEX,
  LEFT_STICK_X_AXIS,
  LEFT_STICK_Y_AXIS,
  RIGHT_STICK_X_AXIS,
  STANDARD_GAMEPAD_MAPPING,
} from "./mapping";

/** Stick radial deadzone *(tunable)* — DECIDED 0.15 (game-feel §1). */
export const DEFAULT_DEADZONE = 0.15;

export interface DeadzoneResult {
  x: number;
  y: number;
}

/**
 * Radial deadzone processing (contracts/input-mapping.md §2):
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

/** One frame of game input (feeds core/loop.ts and the player module). */
export interface GamepadFrameInput {
  moveX: number;
  moveY: number;
  /** Right stick X after deadzone — camera yaw orbit input (−1…1). */
  cameraOrbitX: number;
  /** Edge-detected jump press (A) — true on one frame per press. */
  jumpPressed: boolean;
  /** Edge-detected interact press (X) — true on one frame per press. */
  interactPressed: boolean;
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
 * contracts/input-mapping.md §1). Jump/interact are edge-detected:
 * exactly one frame per physical press (contracts §3 — one jump per
 * press, interact presses are single-shot).
 */
export function createGamepadInput(options: GamepadInputOptions = {}): GamepadInput {
  const { getGamepads, onConnect, onDisconnect } = options;
  const readGamepads: () => (Gamepad | null)[] =
    getGamepads ??
    (() =>
      typeof navigator !== "undefined" && navigator.getGamepads
        ? Array.from(navigator.getGamepads())
        : []);

  const handleConnect = (): void => onConnect?.();
  const handleDisconnect = (): void => onDisconnect?.();
  if (typeof window !== "undefined") {
    window.addEventListener("gamepadconnected", handleConnect);
    window.addEventListener("gamepaddisconnected", handleDisconnect);
  }

  let previousJump = false;
  let previousInteract = false;

  return {
    poll() {
      const pad = findStandardPad(readGamepads());
      if (!pad) {
        previousJump = false;
        previousInteract = false;
        return {
          moveX: 0,
          moveY: 0,
          cameraOrbitX: 0,
          jumpPressed: false,
          interactPressed: false,
        };
      }
      const move = applyRadialDeadzone(
        pad.axes[LEFT_STICK_X_AXIS] ?? 0,
        pad.axes[LEFT_STICK_Y_AXIS] ?? 0,
      );
      // Right stick X orbit: deadzone applied to the single axis.
      const orbit = applyRadialDeadzone(pad.axes[RIGHT_STICK_X_AXIS] ?? 0, 0);
      const jump = pad.buttons[JUMP_BUTTON_INDEX]?.pressed ?? false;
      const interact = pad.buttons[INTERACT_BUTTON_INDEX]?.pressed ?? false;
      const jumpPressed = jump && !previousJump;
      const interactPressed = interact && !previousInteract;
      previousJump = jump;
      previousInteract = interact;
      return {
        moveX: move.x,
        moveY: move.y,
        cameraOrbitX: orbit.x,
        jumpPressed,
        interactPressed,
      };
    },
    hasController() {
      return findStandardPad(readGamepads()) !== undefined;
    },
    dispose() {
      if (typeof window !== "undefined") {
        window.removeEventListener("gamepadconnected", handleConnect);
        window.removeEventListener("gamepaddisconnected", handleDisconnect);
      }
    },
  };
}

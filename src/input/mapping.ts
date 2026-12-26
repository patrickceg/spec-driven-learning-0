// Action ↔ button/axis mapping tables (src/input/mapping.ts per plan.md
// Project Structure). All mapping data lives here as data, unit-tested:
// every action has a gamepad binding; no orphan indices
// (contracts/input-mapping.md §3–§4). W3C `standard` mapping.

/** The only gamepad mapping this slice supports (contracts/input-mapping.md §1). */
export const STANDARD_GAMEPAD_MAPPING = "standard";

/** Every game action in this slice (contracts §3). */
export type GameAction = "move" | "attack";

export const GAME_ACTIONS: readonly GameAction[] = ["move", "attack"];

/** The physical gamepad bindings declared for one action. */
export interface ActionBinding {
  readonly action: GameAction;
  readonly kind: "axis" | "button";
  readonly index: number;
}

/**
 * The complete mapping table (contracts/input-mapping.md §3):
 * - Move ← left stick, axes 0 (X) and 1 (Y)
 * - Attack (basic) ← A, button 0
 */
export const ACTION_BINDINGS: readonly ActionBinding[] = [
  { action: "move", kind: "axis", index: 0 },
  { action: "move", kind: "axis", index: 1 },
  { action: "attack", kind: "button", index: 0 },
];

/** Indices the runtime reads — must be covered by ACTION_BINDINGS (no orphans). */
export const LEFT_STICK_X_AXIS = 0;
export const LEFT_STICK_Y_AXIS = 1;
export const ATTACK_BUTTON_INDEX = 0;

/** Standard gamepad layout limits (W3C Gamepad spec `standard` mapping). */
export const MAX_AXIS_INDEX = 3; // 4 axes (0–3)
export const MAX_BUTTON_INDEX = 16; // 17 buttons (0–16)

/** All bindings declared for one action. */
export function getBindingsForAction(action: GameAction): ActionBinding[] {
  return ACTION_BINDINGS.filter((binding) => binding.action === action);
}

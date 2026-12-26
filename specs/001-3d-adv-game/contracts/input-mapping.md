# Contract: Input Mapping

**Feature**: `001-3d-adv-game` | **Implements**: FR-003, FR-004; US2; spec edge cases (controller disconnect, no controller connected) | **Modules**: `src/input/gamepad.ts`, `src/input/mapping.ts`

This is the player-facing contract for how physical inputs map to game actions. The Xbox controller is the only input device in this slice; keyboard/mouse fallback arrives with the combat-system slice (spec Out of scope).

## 1. Gamepad acquisition and lifecycle

- Poll `navigator.getGamepads()` **every frame**; use the first pad with `mapping === "standard"`.
- `gamepadconnected` → hide the connect prompt; input becomes active.
- `gamepaddisconnected` mid-encounter → **show reconnect prompt**; the encounter cannot continue without a controller (spec edge case). On reconnect, input resumes automatically once the pad is polled again.
- If no gamepad is present, a connect-controller prompt is shown; the game still reaches the `playing` state so the launch path (US1) remains testable without a pad.

## 2. Stick input processing

- **Radial deadzone**, default `0.15` *(tunable)*: magnitude below deadzone → zero input; above → rescale `(magnitude − deadzone) / (1 − deadzone)` so full deflection still reaches maximum (research.md R5).
- Left stick → movement (world-axis aligned in this slice; camera-relative movement arrives with the combat-system slice).
- Movement input past deadzone drives `PlayerCharacter.movementState` and `PlayerCharacter.facing` (data-model.md §1).

## 3. Action mapping — Xbox controller (W3C `standard` mapping)

| Game action | Xbox input | Standard index | Notes |
|---|---|---|---|
| Move | Left stick | axes 0 (X), 1 (Y) | Radial deadzone per §2 |
| Attack (basic) | A | button 0 | Single basic attack; hit evaluated during `attackState: active` (data-model.md §1). No chain window in this slice |

## 4. Contract guarantees

- Input latency: gamepad state is sampled once per frame before the update step; no event-queue delay for movement/attack.
- Disconnect mid-encounter NEVER leaves the game running unattended with stale input: the reconnect prompt is shown (spec edge case).
- All mapping tables live in `src/input/mapping.ts` as data, unit-tested (every action has a gamepad binding; no orphan indices).

## 5. Verification

- Unit: deadzone math (below/at/above threshold, rescaling to full deflection); mapping table integrity.
- Manual (required for SC-003): with an Xbox controller, move, attack, and defeat the placeholder enemy — per quickstart.md scenario V3; disconnect/reconnect mid-encounter — per scenario V4.

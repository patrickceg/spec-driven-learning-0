# Contract: Input Mapping

**Feature**: `001-3d-adv-game` | **Implements**: FR-003, FR-004; US2; spec edge cases (controller disconnect, keyboard fallback) | **Modules**: `src/input/gamepad.ts`, `src/input/keyboard.ts`, `src/input/mapping.ts`

This is the player-facing contract for how physical inputs map to game actions. The Xbox controller is the primary targeted device; keyboard/mouse is the always-available fallback.

## 1. Gamepad acquisition and lifecycle

- Poll `navigator.getGamepads()` **every frame**; use the first pad with `mapping === "standard"`.
- `gamepadconnected` → resume/allow play; `gamepaddisconnected` mid-game → **pause + show reconnect prompt** (spec edge case). On reconnect, resume only after explicit player confirmation (unpause input).
- If no gamepad is present at any time, keyboard/mouse fallback is active automatically — no mode switch needed.

## 2. Stick input processing

- **Radial deadzone**, default `0.15` *(tunable)*: magnitude below deadzone → zero input; above → rescale `(magnitude − deadzone) / (1 − deadzone)` so full deflection still reaches maximum (research.md R5).
- Left stick → movement (camera-relative). Right stick → camera orbit.
- Movement input past deadzone drives `PlayerCharacter.movementState` (data-model.md §1).

## 3. Action mapping — Xbox controller (W3C `standard` mapping)

> ⏸️ **Rescope (2026-12-26) — trait system deferred**: the attack buttons below are **basic damage attacks only** in this slice — no trait application (FR-005 deferred; combat is completable with a basic attack only). The button↔action bindings themselves (A = attack/chain step, X = heavy attack, A-while-airborne = air attack, B = dodge) are stable and remain valid. The previously referenced trait names `ember` / `frost` / `gale` are **INVALID** (rejected 2026-12-26 as too derivative of Genshin Impact) and must not be implemented; trait identities return with the trait system, whose future design source is the suspended trait-system assessment (`.specify/assessments/trait-system/`; recorded recommendation: Option B — Primer & Compound States).

| Game action | Xbox input | Standard index | Notes |
|---|---|---|---|
| Move | Left stick | axes 0 (X), 1 (Y) | Camera-relative; radial deadzone |
| Camera | Right stick | axes 2 (X), 3 (Y) | Radial deadzone |
| Attack (chain step) | A | button 0 | Buffered during active/recovery frames chains the next attack step (just-attack window); "chain step" is the basic attack chain, not the deferred Combo tracker (data-model.md §5) |
| Heavy attack | X | button 2 | Slower, higher-damage basic attack *(tunable)*; trait application ⏸️ deferred |
| Dodge | B | button 1 | Grants i-frames (data-model.md §1) |
| Air attack | A while airborne | button 0 | Aerial basic attack; trait application ⏸️ deferred |
| Pause / confirm | Menu (Start) | button 9 | Pause toggle; confirms restart/reconnect prompts |
| Back / cancel | View (Back) | button 8 | Dismiss prompts |

⏸️ **Deferred (trait-system, 2026-12-26)**: the light-attack chain finisher (every 3rd A-press hit) was previously designated as a weapon-sourced trait applicant (~~`frost`~~ — name INVALID). In this slice the chain finisher is a basic damage attack like any other chain step; its trait application returns with the trait system. *(Tunable; may be re-mapped during implementation.)*

## 4. Action mapping — keyboard/mouse fallback

| Game action | Input |
|---|---|
| Move | WASD |
| Camera | Mouse movement (pointer lock) or arrow keys |
| Attack | Left mouse button or J |
| Heavy attack | K |
| Dodge | Space or Shift |
| Pause / confirm | Escape or Enter |
| Back / cancel | Escape / Backspace |

## 5. Contract guarantees

- Input latency: gamepad state is sampled once per frame before the update step; no event-queue delay for movement/attack.
- Disconnect mid-combat NEVER leaves the game running unattended: it pauses (spec edge case).
- Tab hidden/lost focus → pause (spec assumption) — implemented via `visibilitychange`/`blur`, independent of input device.
- All mapping tables live in `src/input/mapping.ts` as data, unit-tested (every action has both a gamepad and a keyboard binding; no orphan indices).

## 6. Verification

- Unit: deadzone math (below/at/above threshold, rescaling to full deflection); mapping table integrity.
- Manual (required for SC-003/SC-004): with an Xbox controller, move, attack, dodge, defeat an enemy, pause, disconnect/reconnect the controller mid-combat, and complete the loop — per quickstart.md scenarios.

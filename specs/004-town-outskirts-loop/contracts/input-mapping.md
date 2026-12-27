# Contract: Input Mapping — Town Outskirts Loop

**Feature**: `004-town-outskirts-loop` | **Implements**: FR-003, FR-004, FR-006, FR-011, FR-016; US1–US3 | **Modules**: `src/input/gamepad.ts`, `src/input/mapping.ts`

This contract **extends** [001's input-mapping contract](../../001-3d-adv-game/contracts/input-mapping.md) — its §2 (radial deadzone processing) applies unchanged, and §1 (gamepad acquisition) applies except for connection-lifecycle prompts: the no-pad connect prompt and the mid-session disconnect/reconnect prompt are **not inherited** (spec FR-003; spec.md Clarifications, session 2026-12-27). This document records only what this slice adds or changes. All *values* (deadzone, speeds, orbit rate) are owned by the game-feel DECIDED list (`docs/game-feel-specialist-agent/slice-feel-targets.md` §1/§3) and referenced, not restated.

## 1. Changes from the 001 contract

- Left stick movement becomes **camera-relative** (rotated by CameraRig yaw; data-model.md §2) — 001 was world-axis aligned.
- The 001 **Attack** action (A button) is removed with the combat modules (research.md R1); the button is reassigned to **Jump**.
- Two new actions: **Jump** and **Interact**; one new analog input: **camera yaw orbit** (right stick X).

## 2. Action mapping — Xbox controller (W3C `standard` mapping)

| Game action | Xbox input | Standard index | Notes |
|---|---|---|---|
| Move (walk/run) | Left stick | axes 0 (X), 1 (Y) | Radial deadzone per 001 contract §2; linear magnitude → speed, full deflection = run (DECIDED); camera-relative |
| Camera orbit (yaw only) | Right stick X | axis 2 | Max rate + input ramp per DECIDED; pitch fixed (FR-016) |
| Jump | A | button 0 | Single jump, fixed full-height impulse (FR-006); coyote time + input buffer per DECIDED |
| Interact | X | button 2 | Single press within interact range of the valve (FR-011); no control lock |

**Button assignment rationale** (research.md R7): A (button 0) was 001's attack button and is free after combat removal; X (button 2) is the standard Xbox "interact" position, adjacent to A. Assignments live as data in `src/input/mapping.ts` and are unit-tested for integrity (every action bound; no orphan indices), as in 001.

## 3. Contract guarantees

- All 001 §4 guarantees carry forward unchanged: input sampled once per frame before the update step; mapping tables are data, unit-tested. Connection-lifecycle prompt behavior (no-pad connect prompt, reconnect prompt on mid-session disconnect) is out of scope this slice — not a contract guarantee (spec.md Clarifications).
- Jump input feeds both the jump buffer timer and (when airborne after leaving ground) the coyote timer window (data-model.md §1) — exactly one jump fires per press.
- Interact presses outside interact range are no-ops (no queued interact; YAGNI).
- The game still reaches `playing` with no gamepad present (001 contract §1) — the launch path and frame-1 composition remain testable without a pad; the no-pad connect prompt itself is not a validated requirement this slice.

## 4. Verification

- Unit: deadzone math (001 tests carry forward); mapping table integrity extended to the new actions; camera-relative rotation math; coyote/buffer timer behavior; interact range check (in/out of range).
- E2E: synthetic gamepad stub (research.md R8) drives move/orbit/jump/interact through the full scripted loop (quickstart.md scenario V2).
- Manual (required for feel validation per the spec's pre-playtest-targets assumption): with an Xbox controller, walk/run the path, jump the stream, orbit the camera, turn the valve — quickstart.md scenario V3. (Disconnect/reconnect validation was removed from scope — spec.md Clarifications.)

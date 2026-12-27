# Data Model — Town Outskirts Exploration Loop

**Feature**: `004-town-outskirts-loop` | **Phase**: 1 (`/speckit-plan`) | **Date**: 2026-12-27

Entities, fields, and state transitions for the slice. All *values* (speeds, distances, timings, dimensions, coordinates) are owned by their authoritative homes and **referenced, not restated** here, per constitution Principle II: requirement values → [spec.md](./spec.md) FRs; movement/camera/interaction/feedback numbers → `docs/game-feel-specialist-agent/slice-feel-targets.md` §1/§3 (DECIDED); dimensions/layout/coordinates → `docs/map-designer-agent/slice-map-size-recommendation.md` (v2) and `images/map-designer-agent/slice-map-layout.svg` (v2). This document defines *structure and behavior* only.

---

## 1. PlayerCharacter (`src/game/player.ts`)

Implements spec FR-004–FR-007, FR-014, FR-018; US2.

| Field | Type | Notes |
|---|---|---|
| `position` | `Vec3` | Feet position; y follows `terrainHeight` when grounded (research.md R2) |
| `velocity` | `Vec3` | Horizontal from input; vertical from jump/gravity |
| `facing` | `number` (radians) | Movement direction; visual only |
| `movementState` | `"grounded" \| "airborne" \| "wading" \| "riding"` | `wading` when in stream water (wade-depth query, R2); `riding` when parented to the lift (R3) |
| `coyoteTimer` | `number` (s) | Counts down from the DECIDED coyote time while airborne after leaving ground |
| `jumpBufferTimer` | `number` (s) | Counts down from the DECIDED buffer time after a jump press |
| `airSpeedMagnitude` | `number` | Locked at takeoff (DECIDED air-control rule); stick steers direction only |

**Behavior rules** (values per the game-feel DECIDED list, referenced):
- Ground movement: camera-relative input direction (camera yaw from CameraRig §2), acceleration/deceleration and instant reversal per DECIDED; walk/run from stick magnitude (deadzone + linear mapping per contracts/input-mapping.md §2).
- Jump: fixed full-height impulse; gravity per DECIDED; no variable jump height (FR-006). Jump while `riding` adds the lift's current vertical velocity (spec clarification; unit-tested only).
- Wading: while in stream water, horizontal speed clamps to the DECIDED wade speed; banks walkable-out both sides.
- Boundaries: enforced by terrain height function + colliders (R2) — cliff/river/town are unreachable via the jump math (margins per map-doc v2 §3.2, SC-006); **no invisible walls** (FR-008); no death/respawn/out-of-bounds system exists (FR-023).
- Landing: dust puff effect trigger (R6); animation playback rate scales with actual speed (FR-018).

## 2. CameraRig (`src/render/camera.ts`)

Implements spec FR-016, FR-017; US1.

| Field | Type | Notes |
|---|---|---|
| `yaw` | `number` (radians) | Orbit angle; right-stick driven (rate + ramp per DECIDED) |
| `position` | `Vec3` | Spring-smoothed follow position (time constant per DECIDED) |
| `lookAheadOffset` | `Vec3` | Movement-direction offset, magnitude ≤ DECIDED cap, scaled by speed (0 at rest) |
| `pitch` | constant | Fixed per DECIDED — no pitch orbit this slice |

**Behavior rules**: offset behind/above player, fixed pitch, vFOV per DECIDED; **no collision/occlusion handling** (FR-017 — accepted limitation; south-boundary clipping documented in spec edge cases). Initial yaw places the camera behind the player facing the waystation so the panel-1 composition fires on frame 1 (FR-002, SC-001, SC-007). Exposes `yaw` to the player module for camera-relative movement (R7).

## 3. Terrain (`src/world/terrain.ts`)

Implements spec FR-001, FR-007, FR-008, FR-009, FR-015; research.md R2.

| Field | Type | Notes |
|---|---|---|
| `terrainHeight(x, z)` | `function → number` | Analytic ground height: bowl floor, stream channel, river channel, waystation terrace, lift ledge, cliff top; region layout per map-doc v2 (referenced) |
| `wadeDepth(x, z)` | `function → number` | Water depth at a point; drives the wading state and wade speed |
| `colliders` | `Collider[]` | Analytic solids: boiler (cylinder), ford stones (boxes), lift platform (box, dynamic — see §5), town wall (box), boundary banks; push-out resolution |
| `spawnPoint` | `Vec3` | Per map-doc v2 (referenced); facing per FR-002 |

**Validation rules**: spawn point inside the bowl and clear of the south town band on frame 1 (SC-007); ford stone gaps ≤ DECIDED max, walkable at full walk speed (FR-007); stream wadeable anywhere (FR-007, FR-027 — the stream is never a boundary); all boundary margins verifiable arithmetically against the DECIDED jump numbers (SC-006; standing rule FR-026: re-verify at each future ability unlock).

## 4. WaystationDevice (`src/game/valve.ts` + `src/world/waystation.ts`)

Implements spec FR-010–FR-013; US3.

| Field | Type | Notes |
|---|---|---|
| `valvePosition` | `Vec3` | Far side of the boiler per map-doc v2 (referenced); ~14 m walk-around (FR-011) |
| `valveState` | `"unturned" \| "turning" \| "turned"` | See contracts/slice-state.md §2 |
| `interactRange` | constant | Per DECIDED (FR-011) |
| `inRange` | `boolean` | Derived: player within interact range of valve center |
| `activationChain` | timed sequence | Needle sweep → steam puffs → pressure-burst ring → lift start; timings per the game-feel DECIDED chain (FR-013), referenced |

**Behavior rules**: in-range cue = signature ring pulse + one button glyph, no text (FR-012); single press triggers auto-spin (~1.0 s) with **no control lock** — activation completes even if the player walks away (FR-011); props drawn caricatured/oversized per FR-010 and the storyboard visual grammar (R5); activation publishes `valveActivated` on the event bus.

## 5. Lift (`src/game/lift.ts`)

Implements spec FR-014, FR-015; US4; research.md R3.

| Field | Type | Notes |
|---|---|---|
| `liftState` | `"bottom" \| "rising" \| "top"` | One-shot per spec clarification; see contracts/slice-state.md §3 |
| `platformPosition` | `Vec3` | Pure function of elapsed time since activation (speed + ease in/out per DECIDED) |
| `verticalVelocity` | `number` | Derived from the position function; added to jump velocity when the player jumps while riding (unit-tested only) |
| `riderParented` | `boolean` | True while the player is grounded on the platform; per-frame platform delta added to player position |

**Behavior rules**: player keeps control throughout, can step off anytime, no cutscene, no fall damage (FR-014, FR-023); ride duration per DECIDED (~7–8 s to the +7 m ledge, FR-015); stays at the top after arrival — no call button, no return trip; player descends by walking/jumping off (spec clarification). Publishes `liftArrived` on the event bus.

## 6. SliceState (`src/slice/state.ts`)

Implements the slice state machine per research.md R9 (save/persistence systems out of scope per spec FR-024); contract: [contracts/slice-state.md](./contracts/slice-state.md).

| Field | Type | Notes |
|---|---|---|
| `valve` | `ValveState` | §4 above |
| `lift` | `LiftState` | §5 above |
| `activationElapsed` | `number \| null` | Time since valve activation; drives the chain and lift position function |

**Behavior rules**: entirely in-memory; **no persistence mechanism exists** (no `localStorage`, cookies, or stores; save/persistence out of scope per FR-024) — reload reset is inherent but not a validated requirement (spec.md Clarifications). Transitions validated in unit tests (every legal transition; illegal transitions rejected).

## 7. Events (`src/core/events.ts`, extended)

| Event | Payload | Publishers → subscribers |
|---|---|---|
| `valveActivated` | — | WaystationDevice → effects layer (activation chain), SliceState, Lift |
| `liftArrived` | — | Lift → effects layer (arrival cue), SliceState |
| `landed` | `position` | PlayerCharacter → effects layer (dust puff) |

(The 001 events `hitLanded`/`enemyDefeated` are removed with the combat modules per research.md R1.)

## 8. Test hooks (`src/main.ts`, e2e surface)

Per research.md R8, extending the 001 pattern:

| Hook | Contents |
|---|---|
| `window.__gameState` | `{ state: "loading" \| "playing" }` (from 001) |
| `window.__slice` | `{ playerPosition, valveState, liftState, waystationVisibleOnFrame1 }` — read-only snapshot for e2e assertions (SC-001 frame-1 composition smoke; scripted-loop state transitions) |

Hooks are installed only as read-only snapshots; the synthetic gamepad stub (research.md R8) overrides `navigator.getGamepads` in the test browser only — production input code is untouched.

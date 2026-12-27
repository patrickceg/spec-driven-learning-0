# Contract: Slice State Machine — Town Outskirts Loop

**Feature**: `004-town-outskirts-loop` | **Implements**: FR-011, FR-013, FR-014; US3–US4 | **Modules**: `src/slice/state.ts`, `src/game/valve.ts`, `src/game/lift.ts`

This is the player-visible contract for the slice's progress state: what states exist, what transitions are legal, and what the player can observe. All *timings and values* are owned by the game-feel DECIDED list and the spec FRs — referenced, not restated (constitution Principle II).

## 1. Overview

The slice has exactly one progression axis: **valve → activation chain → lift → ledge**. There is no other progression, no inventory, no counters, and **no persistence** (save/persistence systems are out of scope per FR-024) — all state is in-memory (research.md R9). Reload reset is inherent to this design but is not a specified or validated requirement this slice (spec.md Clarifications).

## 2. Valve states

| State | Meaning | Player-visible cue |
|---|---|---|
| `unturned` | Initial state | Gauge needle in the red zone; cyan signature ring idle; in-range: ring pulses + one button glyph (FR-012) |
| `turning` | Auto-spin in progress (~1.0 s per DECIDED) after a single interact press in range | Valve wheel spins; **no control lock** — the player may walk away and the turn completes (FR-011) |
| `turned` | Activation complete | Activation chain plays (FR-013); `valveActivated` event published |

**Transitions**: `unturned → turning` (single interact press within range; presses out of range or after `turned` are no-ops) · `turning → turned` (automatic, after the auto-spin duration). No other transitions exist; `turned` is terminal for the session.

## 3. Lift states

| State | Meaning | Player-visible cue |
|---|---|---|
| `bottom` | Initial state; platform at terrace level | Platform resting at the terrace; chevron bobbing (storyboard grammar) |
| `rising` | Platform moving up (speed + ease in/out per DECIDED) | Platform moving; cyan emissive edge strip on; player parented while standing on it, keeps control, can step off anytime (FR-014) |
| `top` | Platform arrived at the +7 m ledge | Platform at rest at the ledge; `liftArrived` event published |

**Transitions**: `bottom → rising` (on `valveActivated`, after the DECIDED chain delay) · `rising → top` (automatic, on arrival). **One-shot**: `top` is terminal — no call button, no return trip (spec clarification; FR-014). The player descends from the ledge by walking or jumping off; no fall damage and no death/respawn system exist this slice (FR-023).

**Jump while riding**: normal jump physics apply; the lift's current vertical velocity is added to the jump velocity (spec clarification). Validated via **unit test only** — no e2e extension.

## 4. Activation chain (on `unturned → turned`)

Timed sequence per the game-feel DECIDED chain (FR-013), all diegetic, no text, no cutscene: gauge needle sweeps red → green · steam puffs from pipe joints and valve housing · one cyan pressure-burst ring at the boiler base · lift begins rising (with cyan edge strip). Large cues carry the beat at the drone camera distance; small cues (needle) reward proximity. Effect implementation per research.md R6.

## 5. Reset semantics — not a requirement this slice

FR-028 was removed from scope (spec.md Clarifications, session 2026-12-27). A page reload resets all slice state **by construction** — no persistence mechanism (localStorage, cookies, stores, URL state) exists anywhere in the slice (research.md R9; save/persistence remains out of scope per FR-024) — but this reset behavior is **not specified or validated**: no unit or e2e assertions target it.

## 6. Verification

- Unit: every legal transition fires exactly once; illegal transitions (e.g. `turned → turning`, `top → rising`, interact while out of range) are rejected/no-ops; chain timing order; lift position function (ease in/out, arrival); jump-velocity influence while riding.
- E2E: scripted loop (synthetic gamepad, research.md R8) asserts the full transition sequence `unturned → turning → turned` / `bottom → rising → top` via `window.__slice`.
- Manual: full loop playthrough with a physical controller — quickstart.md scenario V3.

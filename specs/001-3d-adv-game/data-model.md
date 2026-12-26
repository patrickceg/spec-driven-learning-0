# Data Model: Browser-Based 3D Action Adventure — Slice 1

**Feature**: `001-3d-adv-game` | **Date**: 2026-12-26 | **Phase**: 1 (Design & Contracts)

Entities are extracted from the spec's *Key Entities* and requirements. All game logic entities are plain TypeScript modules (no DOM/GPU dependency) so they are unit-testable with Vitest. Numeric values marked *(tunable)* are initial defaults subject to playtest tuning during implementation; where no default exists yet, the implementing task records one in this document's home sections.

---

## 1. PlayerCharacter

The player-controlled avatar (spec: Key Entities).

| Field | Type | Notes / validation |
|---|---|---|
| `id` | `string` | Constant (`"player"`); single-player only (FR-007) |
| `position` | `Vec3` | Must stay inside `Arena.bounds` (clamped every frame) |
| `facing` | `number` (radians) | Driven by movement input direction |
| `movementState` | `enum` | `idle \| moving` |
| `attackState` | `enum` | `none \| windup \| active \| recovery` |

**State transitions**:

- `idle ↔ moving` — on movement input magnitude past deadzone (contracts/input-mapping.md §2).
- `none → windup → active → recovery → none` — on attack input; a hit is evaluated during `active`, applying the damage-per-hit default *(tunable; initial default recorded by tasks.md T027)*. No chain window in this slice (chaining arrives with the combat-system slice).

## 2. Enemy (placeholder)

A passive target in the arena (spec: Key Entities; FR-003 — MUST NOT attack the player).

| Field | Type | Notes / validation |
|---|---|---|
| `id` | `string` | Unique per placement |
| `position` | `Vec3` | Must stay inside `Arena.bounds` |
| `health` | `{ current: number; max: number }` | `0 ≤ current ≤ max`; `current = 0` → `defeated`; `max` *(tunable; initial default recorded by tasks.md T026)* |
| `behaviorState` | `enum` | `idle \| stagger \| defeated` |

**State transitions**:

- `idle` — default; the placeholder enemy never chases or attacks (passive target, FR-003).
- `any → stagger` — on taking a hit; brief hit-react, then back to `idle` *(tunable duration; initial default recorded by tasks.md T026)*.
- `health.current = 0` → `defeated` — stops acting and is removed from the arena after a brief defeat display *(tunable duration; initial default recorded by tasks.md T026)* (US2 scenario 2).

**Feedback definition** (authoritative home for the "clear feedback" required by spec US2/FR-003, per constitution Principle II): a landed hit MUST produce the `stagger` hit-react — a visible reaction that briefly interrupts the enemy; a defeat MUST produce the `defeated` transition — the enemy stops acting and is visibly removed from the arena. These observable state changes are this slice's complete hit/defeat feedback; VFX polish arrives with later slices.

## 3. Arena

The minimal bounded 3D space for the encounter (spec: Key Entities; FR-002). Placeholder geometry only — the handcrafted environment is out of scope.

| Field | Type | Notes / validation |
|---|---|---|
| `bounds` | `{ min: Vec3; max: Vec3 }` | Arena bounds; player and enemy clamped inside; dimensions *(tunable; initial default recorded by tasks.md T028)* |
| `spawnPoint` | `Vec3` | Must be inside `bounds` |
| `enemyPlacement` | `{ enemyId: string; position: Vec3 }` | Position must be inside `bounds`; exactly one placement (FR-002) |

**Validation rules**: spawn point and enemy placement inside bounds; exactly one arena per run.

## 4. GameState (minimal)

The minimal run state for this slice (launch → play). The full adventure-loop state machine (paused/win/lose/restart) arrives with the combat-system slice.

| Field | Type | Notes |
|---|---|---|
| `state` | `enum` | `loading \| playing` |

**State transitions**:

- `loading → playing` — platform gate passed (contracts/platform-support.md) and initial scene ready. No other transitions in this slice.

---

## Entity relationship summary

```text
Arena 1 ── 1 Enemy (placement, bounds containment)
PlayerCharacter * ── 1 Enemy (damages; hit detection in combat.ts)
GameState 1 ── 1 PlayerCharacter, 1 Enemy, 1 Arena (owns the run)
```

## Out of scope (deliberately — recorded in the 2026-12-26 rescope addendum, `.specify/assessments/3d-adv-game/decision.md`)

- Save/persistence entities — no storage (research.md R8).
- Multiplayer session entities — single-player only, ever (FR-007).
- Inventory/loot/gacha entities — no monetization or progression systems (FR-008).
- Full combat entities (combo tracker, effect traits, enemy AI states, player health) — combat-system slice.
- Adventure-loop state (objective, win/lose, run stats, restart reset) — combat-system slice.

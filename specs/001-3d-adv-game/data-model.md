# Data Model: Browser-Based 3D Action Adventure — Vertical Slice

**Feature**: `001-3d-adv-game` | **Date**: 2026-12-26 | **Phase**: 1 (Design & Contracts)

Entities are extracted from the spec's *Key Entities* and requirements. All game logic entities are plain TypeScript modules (no DOM/GPU dependency) so they are unit-testable with Vitest. Numeric values marked *(tunable)* are initial defaults from research.md R6/R10, subject to playtest tuning during implementation.

> **Rescope (2026-12-26) — trait system deferred**: the effect-trait/combo system (FR-005, US2 scenario 3) is **deferred, not deleted** — this slice's combat is completable with a basic attack only. Sections §4 (EffectTrait) and §5 (Combo) and the trait-dependent fields below are marked **[DEFERRED — trait-system]** and are **not part of this slice's required model**. Their future design source is the suspended trait-system assessment (`.specify/assessments/trait-system/`; recorded recommendation: Option B — Primer & Compound States) — re-attach from there, do not redesign from scratch. Everything else in this document (player, enemy HP/damage/hit-react, environment, game state) is unchanged and fully in scope.

---

## 1. PlayerCharacter

The player-controlled avatar (spec: Key Entities).

| Field | Type | Notes / validation |
|---|---|---|
| `id` | `string` | Constant (`"player"`); single-player only (FR-010) |
| `position` | `Vec3` | Must stay inside `Environment.bounds` (clamped every frame) |
| `facing` | `number` (radians) | Driven by movement/camera input |
| `health` | `{ current: number; max: number }` | `0 ≤ current ≤ max`; `current = 0` → defeated → lose state (US4) |
| `movementState` | `enum` | `idle \| moving \| dodging \| airborne` (dodge/flight positioning, FR-003) |
| `attackState` | `enum` | `none \| windup \| active \| recovery` |
| `invulnerable` | `boolean` | True during dodge i-frames *(tunable window)* |
| `combo` | `Combo` | **[DEFERRED — trait-system]** Reference to the active combo tracker (§5); not part of this slice's required model |

**State transitions**:
- `idle ↔ moving` — on movement input magnitude past deadzone.
- `moving/idle → dodging` — on dodge input; grants i-frames; returns to `idle`/`moving` after dodge duration.
- `any → attackState: windup → active → recovery → none` — on attack input; a further attack input buffered during `active`/`recovery` within the chain window starts the next attack chain step (just-attack timing, research.md R6; "chain step" here is the basic attack chain, not the deferred Combo tracker of §5).
- `health.current = 0` → `defeated` → game transitions to **lose** state (FR-007).

## 2. Enemy

Hostile entities in the environment (spec: Key Entities).

| Field | Type | Notes / validation |
|---|---|---|
| `id` | `string` | Unique per placement |
| `position` | `Vec3` | Must stay inside `Environment.bounds` |
| `health` | `{ current: number; max: number }` | `0 ≤ current ≤ max` |
| `behaviorState` | `enum` | `idle \| patrol \| chase \| attack \| stagger \| defeated` |
| `traitStatuses` | `TraitStatus[]` | **[DEFERRED — trait-system]** Active effects applied by player attacks (§4); not part of this slice's required model — basic-attack combat needs only HP, damage, hit detection, and hit-react (stagger) |
| `aggroRange` | `number` *(tunable)* | Distance at which `idle/patrol → chase` |
| `attackRange` | `number` *(tunable)* | Distance at which `chase → attack` |

**State transitions**:
- `idle ↔ patrol` — default behavior loop.
- `idle/patrol → chase` — player within `aggroRange`.
- `chase → attack` — player within `attackRange`; `attack → chase` after attack recovery.
- `any → stagger` — on taking a hit *(tunable stagger threshold)*; interrupts current action.
- `health.current = 0` → `defeated` — plays defeat feedback, stops acting, counts toward objective progress (US2 scenario 2).

**Relationship**: damaged by player attacks (spec). **[DEFERRED — trait-system]** the "damaged *more* when distinct traits are chained" relationship (§5 stacking rules, FR-005) is deferred with the trait system.

## 3. Environment

The single handcrafted 3D scene (spec: Key Entities; FR-002).

| Field | Type | Notes / validation |
|---|---|---|
| `bounds` | `{ min: Vec3; max: Vec3 }` | World bounds; player and enemies clamped inside (US3 scenario 1) |
| `spawnPoint` | `Vec3` | Must be inside `bounds` |
| `enemyPlacements` | `{ enemyId: string; position: Vec3 }[]` | Each position inside `bounds`; small count *(tunable)* |
| `objectiveZone` | `{ center: Vec3; radius: number } \| null` | Optional objective trigger area; objective definition is a game-design detail deferred to implementation |
| `artDirection` | — | 3DS/JRPG stylized look via TSL toon materials (FR-008); not a data field — enforced in `render/materials.ts` |

**Validation rules**: spawn point and all placements inside bounds; exactly one environment per run (FR-002 — no streaming, no additional towns).

## 4. EffectTrait

> ⏸️ **DEFERRED — trait-system (2026-12-26)**: this entire section is **not part of this slice's required model**. The trait system is deferred (spec Rescope note; FR-005 deferred) and the dedicated trait-system assessment (`.specify/assessments/trait-system/`) is **SUSPENDED** — its `research.md` suspension record and `decision.md` addendum are the authoritative record. The section's content below is retained as a provisional historical record only; the earlier `ember`/`frost`/`gale` names remain **INVALID** (rejected 2026-12-26 as too derivative of Genshin Impact). When the trait system resumes, re-attach from the suspended assessment's recorded recommendation — **Option B: Primer & Compound States** (`.specify/assessments/trait-system/decision.md`) — and rewrite this section to match; do not implement from the provisional values below. The dedicated research task T019 is retired/deferred with the system (see tasks.md).

> ⚠️ **INVALID NAMES (2026-12-26)**: the trait names `ember` / `frost` / `gale` proposed below are **invalid** — rejected as too derivative of Genshin Impact.

A distinct effect applied by an attack, sourced from a character, weapon, or attack type (spec: Key Entities; FR-005).

| Field | Type | Notes / validation |
|---|---|---|
| `id` | `string` | ~~`ember \| frost \| gale`~~ **INVALID (2026-12-26)** — trait set deferred with the trait system (future design source: suspended trait-system assessment, Option B — Primer & Compound States); spec assumption allows 2–3 distinct traits |
| `displayName` | `string` | UI/HUD label |
| `sourceType` | `enum` | `character \| weapon \| attackType` |
| `baseEffect` | `enum` | `burn (DoT) \| slow \| launch` |
| `basePotency` | `number` *(tunable)* | Effect strength before stacking multipliers |
| `color` / `vfx` | — | Presentation hint for hit feedback and HUD |

**Constraints** (provisional historical record — deferred per the banner above): the slice was to ship exactly 2–3 distinct traits (spec assumption: small trait set); every `traitId` referenced by attacks or combo records must exist in this table (referential integrity, unit-tested). Both constraints return with the trait system.

**TraitStatus** (applied to an Enemy): `{ traitId: string; stacks: number; remainingDuration: number }` — `stacks ≥ 1`; duration refreshed on reapplication.

## 5. Combo

> ⏸️ **DEFERRED — trait-system (2026-12-26)**: this entire section is **not part of this slice's required model** (deferred with FR-005; see the §4 deferral banner). Retained below as a provisional historical record only. Basic-attack combat needs no combo tracker: the just-attack chain window lives in `PlayerCharacter.attackState` transitions (§1) and `src/game/combat.ts`, and hit-react is the Enemy `stagger` state (§2). When the trait system resumes, re-attach from the suspended trait-system assessment (Option B — Primer & Compound States) and rewrite this section to match.

Tracks the player's chained attacks and computes trait stacking outcomes (FR-005; rules proposed in research.md R6) — **provisional historical record, not in slice scope**:

| Field | Type | Notes / validation |
|---|---|---|
| `traitSequence` | `string[]` (traitIds) | Ordered traits of hits in the current combo; each entry must reference a valid `EffectTrait.id` |
| `distinctTraits` | `number` | Derived: count of unique traitIds in `traitSequence` |
| `windowRemaining` | `number` (seconds) | Combo window timer; reset on each hit; combo ends at 0 *(tunable window)* |
| `hitCount` | `number` | Total hits in the current combo |
| `amplification` | `number` | Derived: `1 + 0.25 × (distinctTraits − 1)` *(tunable)* — applies to all trait effect potency |

**Stacking rules** (pure functions in `src/game/combo.ts`, unit-tested):
1. **Distinct-trait amplification**: potency multiplier = `1 + 0.25 × (distinctTraits − 1)` — chaining different traits amplifies beyond any single-trait repeat (FR-005 MUST).
2. **Same-trait diminishing returns**: the *n*-th stack of one trait has potency `base × 0.5^(n−1)` *(tunable)* — repeating a single trait never matches chaining distinct traits.
3. **Resonance bonus**: at 3 distinct traits in one combo, a one-time bonus burst effect triggers per combo *(tunable; may be cut if tuning shows it overcomplicates the slice)* — **PROVISIONAL (2026-12-26)**: existence and shape of this rule is deferred with the trait system; on resumption it is settled from the suspended trait-system assessment's handoff (Option B — Primer & Compound States), not from the retired T019 research task.
4. Combo resets (all fields cleared) when `windowRemaining` reaches 0 or on player defeat/restart.

## 6. GameState (adventure loop)

The complete-loop state machine (FR-007; US4).

| Field | Type | Notes |
|---|---|---|
| `state` | `enum` | `loading \| playing \| paused \| win \| lose` |
| `objective` | `{ description: string; isComplete: boolean }` | **Decision (2026-12-26)**: objective = defeat all placed enemies; `isComplete` derived from enemy-defeated events (implemented in tasks.md T038). `Environment.objectiveZone` remains optional/unused unless the design changes |
| `runStats` | `{ elapsedTime: number; enemiesDefeated: number; maxCombo: number }` | Reset on restart; surfaced on win/lose screens. `maxCombo` is **[DEFERRED — trait-system]** (tracked by the deferred Combo, §5); the slice surfaces `elapsedTime` and `enemiesDefeated` only

**State transitions**:
- `loading → playing` — assets loaded, spawn placed, after platform gate passes (contracts/platform-support.md).
- `playing → paused` — tab hidden/lost focus (spec assumption), controller disconnect (spec edge case → reconnect prompt), or pause input.
- `paused → playing` — focus regained / controller reconnected / unpause input.
- `playing → win` — `objective.isComplete` (US4 scenario 1).
- `playing → lose` — player `health.current = 0` (US4 scenario 2).
- `win/lose → playing` — restart input: full in-memory reset of PlayerCharacter, all Enemies, Environment placements, and `runStats` (US4 scenario 3). **[DEFERRED — trait-system]** the Combo reset returns with the deferred Combo tracker (§5). No persistence involved (research.md R9).

---

## Entity relationship summary

```text
Environment 1 ── * Enemy (placements, bounds containment)
PlayerCharacter * ── * Enemy (damages; hit detection in combat.ts)
GameState 1 ── 1 PlayerCharacter, * Enemy, 1 Environment (owns the run; reset on restart)
```

**[DEFERRED — trait-system]** relationships removed from the slice's required model (return with the trait system): `PlayerCharacter 1 ── 1 Combo`, `EffectTrait 1 ── * TraitStatus ── * Enemy`, `EffectTrait * ── * Combo`.

## Out of scope (deliberately)

- Save/persistence entities — no storage (research.md R9).
- Multiplayer session entities — single-player only, ever (FR-010).
- Inventory/loot/gacha entities — no monetization or progression systems (FR-011).
- Multiple environments / streaming — one handcrafted scene (FR-002).

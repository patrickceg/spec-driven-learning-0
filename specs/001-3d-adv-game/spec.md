# Feature Specification: Browser-Based 3D Action Adventure — Vertical Slice

**Feature Branch**: `001-3d-adv-game`

**Created**: 2026-12-26

**Status**: Draft — rescoped 2026-12-26 (trait system deferred; see Rescope note below)

**Rescope note (2026-12-26)**: The effect-trait/combo system (FR-005, US2 scenario 3, the Effect trait key entity) is **DEFERRED, not deleted**. The dedicated trait-system assessment (`.specify/assessments/trait-system/`) is **SUSPENDED** (see the suspension record in its `research.md` and the addendum in its `decision.md`): the owner accepted that the confirmed MVP (US1, Phases 1–3) does not depend on the trait system. This slice's combat is therefore completable with a **basic attack only** — the player can defeat enemies without any effect-trait/combo system. Traceability for the future re-attachment: the suspended assessment stands as the design source, and its recorded recommendation is **Option B — Primer & Compound States** (see `.specify/assessments/trait-system/decision.md`). Deferred items below are marked **[DEFERRED — trait-system]** and must be re-attached from that assessment, not redesigned from scratch, when the suspension is lifted.

**Input**: User description: "Use the handoff summary in .specify/assessments/3d-adv-game/decision.md to specify the approved concept" — approved concept per [decision.md](../../../.specify/assessments/3d-adv-game/decision.md) (gate verdict: **go**, 2026-12-26, Option A). The requirements below are the authoritative feature-level statement; the decision record is provenance (point-in-time, see constitution Single Source of Truth principle).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Launch and play instantly in a browser on Linux (Priority: P1)

A player on a Linux PC opens the game in a Chromium-based browser and is playing within moments — no install, no launcher, no account. The game runs on WebGPU and presents a clear message if the browser or platform is unsupported.

**Why this priority**: Instant browser access on Linux is the core differentiator of the whole project (the original pain point: dominant titles like Genshin Impact have no Linux support). If the game cannot launch and run in Chromium on Linux, nothing else matters.

**Independent Test**: Can be fully tested by opening the game URL in Chromium on a Linux machine and verifying the player reaches interactive gameplay; delivers the project's foundational "open a tab and play" value.

**Acceptance Scenarios**:

1. **Given** a Linux PC with a Chromium-based browser with WebGPU available, **When** the player opens the game URL, **Then** the game loads and the player reaches interactive gameplay without installing anything.
2. **Given** a browser without WebGPU support or a non-Linux platform, **When** the player opens the game URL, **Then** the player sees a clear message stating the requirement (Chromium on Linux with WebGPU) instead of a broken or blank screen.

---

### User Story 2 - Fight enemies with controller-driven action combat (Priority: P1)

A player uses an Xbox controller to move the character through the environment, attack enemies with simple action combat — just-attack timing, positioning, and dodge/flight movement inspired by PSO2 pre-New Genesis — and defeat them. **Rescope (2026-12-26)**: this slice's combat is completable with a basic attack only; the combo system that rewards stacking different effect traits (from characters, weapons, or attack types) within a single combo is **[DEFERRED — trait-system]** (see the Rescope note above; future design source: the suspended trait-system assessment, Option B — Primer & Compound States).

**Why this priority**: Combat feel in a browser is the slice's core open risk (input latency, camera, hit feedback). The slice exists to prove controller-driven combat is playable; without it there is no game.

**Independent Test**: Can be fully tested by playing a combat encounter with an Xbox controller — moving, attacking with the basic attack, and defeating at least one enemy — and delivers the core "action adventure" experience.

**Acceptance Scenarios**:

1. **Given** the player is in the environment near an enemy, **When** the player moves and attacks using the Xbox controller, **Then** the character responds to input and hits register on the enemy.
2. **Given** an enemy has taken enough damage, **When** the final hit lands, **Then** the enemy is defeated and the player receives clear feedback.
3. **[DEFERRED — trait-system]** Given the player is engaging enemies, **When** attacks applying different effect traits are chained in a single combo, **Then** the effects stack or amplify beyond what repeating a single trait produces. — Deferred with FR-005; not part of this slice's acceptance. Re-attach from the suspended trait-system assessment (Option B — Primer & Compound States) when the trait system resumes.

---

### User Story 3 - Explore one compact handcrafted 3D environment (Priority: P2)

A player explores a single compact, handcrafted 3D environment — a fraction of an open world — presented in a 3DS/JRPG-style art direction (Xenoblade Chronicles I, Bravely Default inspiration).

**Why this priority**: The environment is the slice's world and the vehicle for the art-direction learning goal, but it serves the combat and performance risks rather than standing alone as content volume.

**Independent Test**: Can be tested by walking the environment's full bounds from the spawn point and confirming the space is navigable, bounded, and visually coherent; delivers the "short adventure in a real 3D world" experience.

**Acceptance Scenarios**:

1. **Given** the player spawns in the environment, **When** the player traverses to its edges, **Then** the world bounds prevent leaving the designed space.
2. **Given** the player is exploring, **When** moving through the environment, **Then** the 3DS/JRPG-style art direction is presented consistently.

---

### User Story 4 - Complete a short, complete adventure loop (Priority: P2)

A player can finish the slice in one sitting: start, pursue a simple objective, reach a win or lose state, and restart for another run — "a short, complete adventure," not an endless sandbox.

**Why this priority**: A closed loop makes the slice demonstrable and testable end-to-end and bounds scope; it is what separates a vertical slice from a tech demo.

**Independent Test**: Can be tested by playing from launch to a win or lose state and restarting; delivers a complete, self-contained experience.

**Acceptance Scenarios**:

1. **Given** the player is mid-adventure, **When** the objective is completed, **Then** a win state is presented.
2. **Given** the player character's health reaches zero, **When** the character is defeated, **Then** a lose state is presented.
3. **Given** a win or lose state is shown, **When** the player chooses to play again, **Then** the adventure restarts cleanly from the beginning.

---

### Edge Cases

- What happens when the browser lacks WebGPU or is not Chromium on Linux? → A clear requirements message is shown (US1, scenario 2); other browsers and platforms are out of support scope.
- How does the game handle a controller disconnecting mid-combat? → The game pauses or prompts to reconnect; keyboard/mouse fallback is available (see Assumptions).
- What happens when the player's hardware cannot sustain the target frame rate? → The game remains playable at reduced smoothness; the target per FR-006/SC-002 applies to the stated baseline hardware, and lower-end results are recorded as evidence, not blockers.
- What happens when the browser tab loses focus or is hidden mid-game? → The game pauses rather than continuing to run (see Assumptions).
- What happens when an AI-toolled asset's license is incompatible? → The asset is not used (constitution Apache-2.0 Clean principle; sourcing rules in [research.md R8](./research.md)).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST run in Chromium-based browsers on Linux using WebGPU, with no native installer required.
- **FR-002**: System MUST present exactly one compact, handcrafted 3D environment with clear world bounds; no open-world streaming or additional towns.
- **FR-003**: System MUST provide real-time single-player action combat: character movement (including dodge/flight positioning options inspired by PSO2 pre-New Genesis), attacking, enemy damage, and enemy defeat.
- **FR-004**: System MUST support Xbox controller input for movement, camera, and combat actions.
- **FR-005**: **[DEFERRED — trait-system]** System MUST include a combo system that encourages stacking effects applied by different traits of characters, weapons, or attack types: chaining attacks with distinct traits in one combo MUST produce a stacked or amplified effect beyond repeating a single trait. **Deferred (2026-12-26)**: not required for this slice — combat is completable with a basic attack only. The specific traits, effects, and stacking rules are game-design decisions whose future design source is the suspended trait-system assessment (`.specify/assessments/trait-system/`; recorded recommendation: Option B — Primer & Compound States). Re-attach from that assessment when the suspension is lifted; do not redesign from scratch.
- **FR-006**: System MUST render at 720p resolution with anti-aliasing off, targeting 45 fps on Intel Iris-class integrated graphics.
- **FR-007**: System MUST provide a complete adventure loop: start, objective, win state, lose state, and restart.
- **FR-008**: System MUST present a 3DS/JRPG-style art direction (Xenoblade Chronicles I, Bravely Default inspiration).
- **FR-009**: System MUST display a clear message when launched in an unsupported browser or platform (non-Chromium, non-Linux, or no WebGPU).
- **FR-010**: The game MUST be single-player only; no multiplayer features of any kind.
- **FR-011**: The game MUST contain no gacha, paid progression, cosmetics stores, or any other monetization.
- **FR-012**: Licensing per the constitution's Apache-2.0 Clean principle (see `LICENSE` at the repository root); AI-toolled asset sourcing rules in [research.md R8](./research.md).

### Key Entities *(include if feature involves data)*

- **Player character**: The player-controlled avatar; key attributes: position, health, movement state, attack state.
- **Enemy**: Hostile entities in the environment; key attributes: health, behavior state, defeated condition; relationship: damaged by player attacks.
- **Environment**: The single handcrafted 3D scene; key attributes: world bounds, spawn point, enemy placement.
- **Effect trait**: **[DEFERRED — trait-system]** A distinct effect applied by an attack, sourced from a character, weapon, or attack type; key attributes: trait type, stack count; relationship: different traits chained in one combo produce stacked or amplified outcomes on enemies. Deferred with FR-005 (2026-12-26); future design source: the suspended trait-system assessment (Option B — Primer & Compound States).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A player on Linux can open the game in a Chromium-based browser and reach interactive gameplay with no installation step.
- **SC-002**: On Intel Iris-class integrated graphics, gameplay sustains 45 fps at 720p with anti-aliasing off during combat. **Rescope (2026-12-26)**: performance validation is measured on basic-attack combat and is **no longer gated on trait VFX** — the deferred trait system's apply/trigger/react VFX are out of this slice's performance scope and will be budgeted when the trait system resumes.
- **SC-003**: A player using only an Xbox controller can move, attack, defeat enemies, and complete the full adventure loop (start → win/lose → restart) in a single sitting.
- **SC-004**: The builder assesses controller-driven combat feel (input responsiveness, camera, hit feedback) as playable **with the basic attack**, resolving the slice's core open risk. Trait/combo depth is explicitly out of this assessment while FR-005 is deferred.
- **SC-005**: The released slice satisfies the constitution's Apache-2.0 Clean principle and FR-011 (zero monetization), verified at release.

## Assumptions

- Keyboard/mouse input is provided as a fallback when no controller is connected; the Xbox controller is the primary targeted input device.
- The game pauses when the browser tab loses focus or becomes hidden.
- Chromium-on-Linux with WebGPU is the only supported platform (FR-001, FR-009); other browsers, operating systems, and native ports are out of scope.
- Single-player only (FR-010), with no intent of ever adding multiplayer.
- The full open-world ambition (3+ towns, world streaming, large content volume) is deferred beyond this slice and is not part of this specification.
- This is a solo learning project with no timeline and no formal adoption/engagement targets; success is technical validation plus builder learning.
- AI-toolled asset sourcing follows [research.md R8](./research.md) (resolved 2026-12-26) and the constitution's Apache-2.0 Clean principle.
- Specific combat tuning (damage numbers, enemy counts, objective details) is left to game design in the planning phase; this spec defines capabilities, not content volume. **Rescope (2026-12-26)**: enemy HP/damage tuning must assume **basic-attack-only output** so the slice is winnable without the deferred trait system.
- **[DEFERRED — trait-system]** The combo system's detailed rules (which traits exist, stacking math, presentation) are deferred with FR-005; future design source: the suspended trait-system assessment (`.specify/assessments/trait-system/`, Option B — Primer & Compound States).
- **[DEFERRED — trait-system]** The combo system's trait set was deliberately kept small (two or three distinct traits) — enough to prove the stacking concept without growing the combat design surface. This assumption is deferred with FR-005 and revisited when the trait system resumes.

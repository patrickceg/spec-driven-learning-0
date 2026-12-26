# Feature Specification: Browser-Based 3D Action Adventure — Slice 1: Launch & Basic-Attack Encounter

**Feature Branch**: `001-3d-adv-game`

**Created**: 2026-12-26

**Status**: Implemented 2026-12-26 — slice 1 (launch + basic-attack encounter) complete, all 44 tasks done; rescoped 2026-12-26 (slice 1 reduced to launch + basic-attack encounter; see Out of scope)

**Input**: User description: "Use the handoff summary in .specify/assessments/3d-adv-game/decision.md to specify the approved concept" — approved concept per [decision.md](../../../.specify/assessments/3d-adv-game/decision.md) (gate verdict: **go**, 2026-12-26, Option A). This slice's scope is defined by the 2026-12-26 rescope addendum in that decision record. The requirements below are the authoritative feature-level statement for slice 1.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Launch and play instantly in a browser on Linux (Priority: P1)

A player on a Linux PC opens the game in a Chromium-based browser and is playing within moments — no install, no launcher, no account. The game runs on WebGPU and presents a clear message if the browser or platform is unsupported.

**Why this priority**: Instant browser access on Linux is the core differentiator of the whole project (the original pain point: dominant titles like Genshin Impact have no Linux support). If the game cannot launch and run in Chromium on Linux, nothing else matters.

**Independent Test**: Can be fully tested by opening the game URL in Chromium on a Linux machine and verifying the player reaches interactive gameplay; delivers the project's foundational "open a tab and play" value.

**Acceptance Scenarios**:

1. **Given** a Linux PC with a Chromium-based browser with WebGPU available, **When** the player opens the game URL, **Then** the game loads and the player reaches interactive gameplay without installing anything.
2. **Given** a browser without WebGPU support or a non-Linux platform, **When** the player opens the game URL, **Then** the player sees a clear message stating the requirement (Chromium on Linux with WebGPU) instead of a broken or blank screen.

---

### User Story 2 - Defeat a placeholder enemy with the basic attack (Priority: P1)

A player uses an Xbox controller to move a character in a minimal placeholder arena, attack one placeholder enemy with a single basic attack, and defeat it. Hits register and defeats present the feedback defined in [data-model.md §2](./data-model.md).

**Why this priority**: This is the smallest combat interaction that proves the input → attack → hit → defeat path works in a browser on Linux — the foundation the full combat system (a later slice) will be designed on. It deliberately excludes the full action-combat moveset (see Out of scope).

**Independent Test**: Can be fully tested with an Xbox controller — move near the placeholder enemy, attack with the basic attack, and defeat it — and delivers proof that controller-driven basic combat works end-to-end in the browser.

**Acceptance Scenarios**:

1. **Given** the player is in the arena near the placeholder enemy, **When** the player moves and presses the attack button on the Xbox controller, **Then** the character responds to input and hits register on the enemy with the hit feedback defined in [data-model.md §2](./data-model.md).
2. **Given** the placeholder enemy has taken enough damage, **When** the final hit lands, **Then** the enemy is defeated, shows the defeat feedback defined in [data-model.md §2](./data-model.md), and stops acting.

---

### Edge Cases

- What happens when the browser lacks WebGPU or is not Chromium on Linux? → A clear requirements message is shown (US1, scenario 2); other browsers and platforms are out of support scope.
- How does the game handle a controller disconnecting mid-encounter? → A reconnect prompt is shown; the encounter cannot continue without a controller (no keyboard/mouse fallback in this slice — see Out of scope).
- What happens when no controller is connected? → A connect-controller prompt is shown; the game still reaches the playing state so the launch path (US1) is testable without a pad.
- What happens when the player's hardware cannot sustain the target frame rate? → The game remains usable at reduced smoothness. **Scope and failure policy (authoritative home for this topic, per constitution Principle II):** SC-002 applies only to the reference hardware defined in FR-005; hardware weaker than the reference platform is out of scope for this slice (the reference platform is already low-end by 2026 gaming standards). A below-target result on the reference hardware is flagged as an issue/defect to be worked on — it is not waived as "evidence, not blockers".
- What happens when an AI-toolled asset's license is incompatible? → The asset is not used (constitution Apache-2.0 Clean principle; sourcing rules in [research.md](./research.md)).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST run in Chromium-based browsers on Linux using WebGPU, with no native installer required.
- **FR-002**: System MUST provide a minimal placeholder arena — a bounded 3D space with a spawn point and exactly one placeholder enemy — for the encounter. The handcrafted environment is out of scope (see Out of scope).
- **FR-003**: System MUST provide basic real-time combat: character movement, a single basic attack, hit detection, enemy damage, and enemy defeat with the feedback defined in [data-model.md §2](./data-model.md). The placeholder enemy MUST NOT attack the player (passive target); enemy AI is out of scope.
- **FR-004**: System MUST support Xbox controller input for movement and the basic attack, and MUST show a reconnect prompt if the controller disconnects mid-encounter.
- **FR-005**: System MUST render at 720p resolution with anti-aliasing off, targeting 45 fps on Intel Iris Xe integrated graphics. *(This requirement is the authoritative home for the reference-hardware target per constitution Principle II — all other artifacts reference FR-005 rather than naming the hardware.)*
- **FR-006**: System MUST display a clear message when launched in an unsupported browser or platform (non-Chromium, non-Linux, or no WebGPU).
- **FR-007**: The game MUST be single-player only; no multiplayer features of any kind.
- **FR-008**: The game MUST contain no gacha, paid progression, cosmetics stores, or any other monetization.
- **FR-009**: Licensing per the constitution's Apache-2.0 Clean principle (see `LICENSE` at the repository root); AI-toolled asset sourcing rules in [research.md](./research.md).

### Key Entities *(include if feature involves data)*

- **Player character**: The player-controlled avatar; key attributes: position, facing, movement state, attack state.
- **Placeholder enemy**: A passive target in the arena; key attributes: position, health, behavior state (see [data-model.md §2](./data-model.md)).
- **Arena**: The minimal bounded 3D space for the encounter; key attributes: bounds, spawn point, enemy placement.
- **Game state**: The minimal run state; key attribute: state (loading / playing).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A player on Linux can open the game in a Chromium-based browser and reach interactive gameplay with no installation step.
- **SC-002**: On the reference hardware defined in FR-005, the encounter sustains 45 fps at 720p with anti-aliasing off.
- **SC-003**: A player using only an Xbox controller can move, land basic attacks, and defeat the placeholder enemy.
- **SC-004**: The released slice satisfies the constitution's Apache-2.0 Clean principle and FR-008 (zero monetization), verified at release.

## Assumptions

- The Xbox controller is the only input device in this slice; keyboard/mouse fallback arrives with the combat-system slice (see Out of scope).
- The placeholder arena and enemy use simple placeholder geometry and materials; art direction arrives with the environment slice.
- The placeholder enemy is passive (does not attack back); player health and lose states arrive with the combat-system slice.
- Chromium-on-Linux with WebGPU is the only supported platform (FR-001, FR-006); other browsers, operating systems, and native ports are out of scope.
- Single-player only (FR-007), with no intent of ever adding multiplayer; no monetization (FR-008).
- Specific tuning (enemy HP, damage numbers, arena size, deadzone) is left to implementation; this spec defines capabilities, not content volume.
- AI-toolled asset sourcing follows [research.md](./research.md) and the constitution's Apache-2.0 Clean principle.
- This is a solo learning project with no timeline and no formal adoption/engagement targets; success is technical validation plus builder learning.

## Out of scope (pending game design — no future slice scheduled)

The authoritative record of this rescope is the 2026-12-26 addendum in [.specify/assessments/3d-adv-game/decision.md](../../../.specify/assessments/3d-adv-game/decision.md), as superseded by its 2026-12-26 amendment invalidating the future-slice plan: the excluded scope below was tentatively planned as a future slice (`specs/003-combat-system`) to be specified via `/speckit-specify`, but that plan is invalidated — with features 001 and 002 complete, the repository is an engine template without game content, and any new spec is pending further game-design work, not scheduled. This slice MUST NOT include:

- The full action-combat moveset: dodge/flight positioning, just-attack chain windows, heavy/air attacks, camera control.
- Enemy AI (chase/attack behavior), player health, and lose states.
- The handcrafted 3D environment and 3DS/JRPG-style art direction.
- The adventure loop: objective, win state, lose state, restart.
- The effect-trait/combo system (killed 2026-12-26 per `.specify/assessments/trait-system/decision.md`; design source retained at `.specify/assessments/trait-system/` — any future work starts from game design and a fresh decision record, not from this spec).
- Keyboard/mouse input fallback; pause on tab-focus loss.

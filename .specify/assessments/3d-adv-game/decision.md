# Decision: Browser-Based 3D Action Adventure — Gate Verdict

- **Slug**: 3d-adv-game
- **Decided**: 2026-12-26T01:21:03Z
- **Updated**: 2026-12-26T01:29:09Z (AI asset licensing research resolved)
- **Verdict**: go
- **Artifacts reviewed**: intake.md + research.md + problem.md + concept.md

## Scorecard

| Criterion | Rating | Justification |
|-----------|--------|---------------|
| Problem validity | adequate | Gacha fatigue, rising hardware requirements, and missing Linux support are documented (research: medium–high confidence on components); demand beyond the single first-person account remains unvalidated, but the project is confirmed as a learning project, so market demand is no longer decision-critical |
| Evidence strength | adequate | Research medium overall: high-confidence technical facts (Genshin min specs, WebGPU browser support) alongside single-source, low-confidence demand evidence — acknowledged; less critical now that intent is a learning project |
| Value vs. inaction | adequate | Solving beats doing nothing for the Linux / modest-hardware / gacha-fatigued cohort, though native alternatives already cover part of demand |
| Feasibility / appetite | adequate | Option A (browser vertical slice) fits the confirmed solo learning-project appetite (no timeline, CAD 100/month); scope is now bounded: single-player only, Chromium-on-Linux with WebGPU, no native ports |
| Strategic fit | adequate | Learning project confirmed, matching the repo's spec-driven-learning purpose; no ratified constitution exists (template only) — acknowledged |
| Risk posture | adequate | Key risks identified and credibly mitigated by Option A: Iris 720p/45fps performance (tested first by design), Firefox/WebGPU gap removed by the Chromium-only target, scope blowout bounded by single-player/no-ports; remaining risk: browser combat feel (to be validated during specification). AI asset licensing resolved 2026-12-26 — see research.md |

## Verdict & Rationale

**go.** The previous needs-clarification verdict was blocked on fundamental unknowns — project intent, builder capacity, scope definitions, and technical targets. All are now answered: learning project, solo builder with bounded budget, single-player only, fully open-source and free, 720p/45fps target on Intel Iris, Chromium-on-Linux with WebGPU, no native ports, no formal engagement targets. Problem validity and evidence strength remain adequate, and the recommended concept option (Option A, browser vertical slice) is unchanged and now better bounded. AI-generated asset licensing vs. the Apache license was researched and resolved on 2026-12-26 (see research.md → "AI Asset Licensing"): open-source AI models with permissive licenses are compatible; hosted tools vary and must be evaluated individually.

## If go — Handoff to `/speckit-specify`

- **Problem**: Players on Linux and modest Intel Iris hardware who want a free, open-world action adventure are underserved by gacha-driven, requirement-heavy titles like Genshin Impact.
- **Chosen approach**: Option A — browser vertical slice: a small self-contained, single-player browser experience (one compact handcrafted environment, simple action combat) targeting Chromium on Linux with WebGPU at 720p / 45 fps with anti-aliasing off on Intel Iris, Xbox controller support, released free and open-source under Apache 2.0. The full open-world ambition (3+ towns) is deferred beyond the slice.
- **In scope / out of scope**: In — vertical slice with action combat (references: PSO2 pre-New Genesis just-attack/flight/positioning; Genshin elemental combo gauge), 3DS/JRPG-style art direction (Xenoblade I, Bravely Default inspiration), Chromium/Linux/WebGPU, controller support. Out — full open world, multiplayer (never), native ports, any monetization, AAA-scale content, formal adoption metrics.
- **Success metrics**: 720p @ 45 fps, AA off, on Intel Iris in Chromium-on-Linux via WebGPU; runs in Chromium on Linux; free/open-source with zero gacha or paid progression; no formal engagement targets (learning project).
- **Carried-forward open questions**:
  - [RESOLVED 2026-12-26: AI-generated asset licensing — can AI-tooled assets be redistributed under Apache 2.0?] Yes, but tool-dependent. Open-source AI models (MIT/Apache 2.0) are fully compatible. Hosted tools vary — avoid Midjourney free tier and Bing Image Creator; Adobe Firefly and OpenAI (2026) permit commercial use. See research.md → "AI Asset Licensing".
  - Validate during specification: browser 3D combat feel and Intel Iris performance at the stated target (the slice's core test)

---

## Addendum 2026-12-26T04:51Z — Slice rescope: first slice reduced to launch + basic-attack encounter

**Point-in-time record** (constitution Principle II justified exception — MUST NOT be rewritten to match later documents).

**Decision**: The first slice (`specs/001-3d-adv-game`) is rescoped to two user stories only:

1. **US1 — Launch**: open in Chromium on Linux with WebGPU, no install; clear requirements message on unsupported browser/platform.
2. **US2 — Basic-attack encounter**: with an Xbox controller, move in a minimal placeholder arena, land basic attacks on one passive placeholder enemy, and defeat it with clear feedback.

**Excluded from slice 1** (moved to a future slice, tentatively `specs/002-combat-system`, to be specified via `/speckit-specify` when combat design resumes):

- The full controller-driven action combat system (former US2): dodge/flight positioning, just-attack chain windows, heavy/air attacks, camera control, enemy AI (chase/attack), player health and lose states.
- The handcrafted 3D environment and 3DS/JRPG art direction (former US3, FR-002, FR-008).
- The complete adventure loop — objective, win/lose states, restart (former US4, FR-007).
- The effect-trait/combo system (former FR-005) — remains under the SUSPENDED trait-system assessment (`.specify/assessments/trait-system/`), which stays the design source for that layer; do not redesign from scratch, and do not use the invalid `ember`/`frost`/`gale` names.
- Keyboard/mouse input fallback; pause on tab-focus loss; the combat-feel assessment (former SC-004) as a distinct gate.

**Rationale**: the full combat system needs fresh design; keeping it in slice 1 coupled every artifact to suspended research and synced deferral banners (2026-12-26 `/speckit-analyze` finding C1, constitution Principle II). A minimal slice validates the stack (WebGPU/three.js on Linux Chromium), Xbox controller input, basic hit detection, and the performance baseline independently, per the spec template's independent-slice rule.

**Traceability**: slice status is tracked in `specs/roadmap.md`. This addendum supersedes the earlier 2026-12-26 rescope note (trait system deferred, basic-attack-only combat within the full four-story slice) for slice-1 scope.

---

## Amendment 2026-12-26 — Combat-slice tentative path renumbered (append-only; original content above unchanged)

**What changed**: The tentative future-slice path referenced above as
`specs/002-combat-system` is now `specs/003-combat-system`.

**When/why**: On 2026-12-26 the sequential feature number `002` was assigned
by `/speckit-specify` to the one-shot install script
(`specs/002-one-shot-install/`), a project-tooling feature, creating a
numbering conflict with this record's tentative combat-slice label. The
combat slice was renumbered to `003` in the living documents
(`specs/roadmap.md`, `specs/001-3d-adv-game/spec.md`).

**Authoritative current source**: `specs/roadmap.md` (which also notes that
roadmap slice numbers are planning labels and the authoritative directory
number is assigned by `/speckit-specify` at spec creation).

**Procedure note**: appended under the append-only amendment permission added
to constitution Principle II in version 1.1.0 (2026-12-26).

---

## Amendment 2026-12-26 — One-shot install script design artifacts retired (append-only; original content above unchanged)

**What changed**: The `specs/002-one-shot-install/` reference above is
superseded — that directory and all nine of the feature's design artifacts
were deleted on 2026-12-26.

**When/why**: Constitution 2.0.0–2.2.0 (2026-12-26) removed the
tooling-versions clause and softened Principle II, invalidating the feature's
design, which depended on README.md as the constitutionally designated
version home. The one-shot install script will be re-specified via
`/speckit-specify`, which assigns its directory number at spec creation.

**Authoritative current source**: `specs/roadmap.md` numbering note and
`.specify/memory/constitution.md` (version 2.2.0).

**Procedure note**: appended under the append-only amendment permission added
to constitution Principle II in version 1.1.0 (2026-12-26); original content
above unchanged.

---

## Amendment 2026-12-26 — `specs/roadmap.md` deleted (append-only; original content above unchanged)

**What changed**: The `specs/roadmap.md` file referenced above in the Addendum
("Traceability"), the first Amendment ("Authoritative current source"), and the
second Amendment ("Authoritative current source") has been deleted. All
references to it are superseded.

**When/why**: On 2026-12-26 the maintainer determined that `roadmap.md` was
not a required speckit artifact (it is not in `.specify/templates/` and is not
referenced by any speckit skill or script) and deleted it, along with all
references to it in the living documents (`specs/001-3d-adv-game/spec.md`,
`specs/001-3d-adv-game/plan.md`, `specs/001-3d-adv-game/tasks.md`,
`specs/001-3d-adv-game/checklists/requirements.md`).

**Authoritative current source**: The rescope decision itself (the Addendum
above) and `.specify/memory/constitution.md` (version 2.2.0). Slice numbering
is assigned by `/speckit-specify` at spec creation; no separate roadmap
document is needed.

**Procedure note**: appended under the append-only amendment permission added
to constitution Principle II in version 1.1.0 (2026-12-26); original content
above unchanged.

---

## Amendment 2026-12-26 — Future-slice spec plan invalidated, pending game design (append-only; original content above unchanged)

**What changed**: The Addendum's plan to move the excluded slice-1 scope into
a future slice — tentatively `specs/003-combat-system` (originally
`specs/002-combat-system`), "to be specified via `/speckit-specify` when
combat design resumes" — is invalidated. No new spec is scheduled.

**When/why**: On 2026-12-26, with features 001 and 002 complete, the
maintainer determined that the repository is now a game engine template
without game content, and that next steps must come from game design rather
than further technical specifications. The excluded scope (full combat
system, handcrafted environment, adventure loop, effect-trait/combo system,
input fallbacks) is therefore pending further game-design work; any future
`/speckit-specify` run covering it must be preceded by that design work.

**Authoritative current source**: This amendment and the "Out of scope"
section of `specs/001-3d-adv-game/spec.md`. Slice numbering continues to be
assigned by `/speckit-specify` at spec creation.

**Procedure note**: appended under the append-only amendment permission added
to constitution Principle II in version 1.1.0 (2026-12-26); original content
above unchanged.

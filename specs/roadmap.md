# Spec Roadmap: Browser-Based 3D Action Adventure

Slice tracking per the Spec Kit "spec of specs" guidance: each vertical slice has its own spec directory with an explicit scope boundary, and this roadmap tracks status and dependencies.

| Slice | Intent | Scope boundary | Depends on | Status | Spec path |
|---|---|---|---|---|---|
| 001 | Launch + basic-attack encounter | Chromium/Linux/WebGPU launch with unsupported-platform message; Xbox controller move + single basic attack vs one passive placeholder enemy in a minimal bounded arena; 720p/45fps evidence on the reference hardware (spec FR-005) | — | In progress (spec, plan, tasks) | `specs/001-3d-adv-game/` |
| 003 | Combat system | Full action combat (dodge/flight positioning, just-attack chains, heavy/air attacks, camera control), enemy AI, player health/lose states, handcrafted environment + 3DS/JRPG art direction, adventure loop (objective, win/lose, restart), keyboard/mouse fallback; the trait/combo layer re-attaches from the suspended trait-system assessment | 001 | Planned — design pending; do NOT run `/speckit-specify` for this slice until combat design resumes | `specs/003-combat-system/` (not yet created) |

**Numbering note**: the one-shot install script is a project-tooling feature rather than a game slice, so it does not appear in this slice table; its earlier design artifacts were retired on 2026-12-26 and it will be re-specified via `/speckit-specify`, which assigns its directory number at spec creation. Roadmap slice numbers are planning labels; the authoritative directory number for a future slice is assigned by `/speckit-specify` (sequential numbering) when its spec is created — for the combat slice this is expected to be `003`.

**Authoritative exclusion record**: what moved out of slice 1 and why is recorded once, as a point-in-time addendum (2026-12-26T04:51Z) in `.specify/assessments/3d-adv-game/decision.md` — per constitution Principle II, that record is not synced into the slice specs; the specs reference it.

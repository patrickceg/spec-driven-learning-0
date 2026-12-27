# Research: AI Game Design Studio

**Feature**: `003-ai-game-design-studio` | **Phase**: 0 (Outline & Research)

This document resolves every `NEEDS CLARIFICATION` from the plan's Technical Context and records the research behind each dependency and integration. Format per decision: **Decision / Rationale / Alternatives considered**. Scope is owned by [spec.md](./spec.md).

Sources used:

- The Vibe CLI's own self-reference (the `vibe:vibe` skill — authoritative for agent profile format, project-local discovery, tool permission resolution, subagent semantics, and model selection). Cited below as "Vibe self-reference".
- The project constitution (`.specify/memory/constitution.md`) and [docs/security/asvs-l1.md](../../../docs/security/asvs-l1.md).
- The prior multi-agent research in [docs/concepts/ai-game-design-studio-multi-agent.md](../../../docs/concepts/ai-game-design-studio-multi-agent.md) — used **strictly as non-authoritative context** per spec FR-005 and the constitution's Development Workflow rule. None of its directions, decisions, or conclusions (its different role roster, its Mistral Workflows runtime recommendation, its evaluation-loop machinery) is carried over as authoritative; where it informed a choice, that is noted as context only.
- Precedent plans [specs/001-3d-adv-game/plan.md](../001-3d-adv-game/plan.md) and [specs/002-one-shot-install/plan.md](../002-one-shot-install/plan.md) for Test-First exception and ASVS checkpoint patterns.

---

## R1. Host runtime for the studio

**Decision**: Vibe CLI itself, in this repository — the studio is implemented as project-local Vibe agent profiles in `.vibe/agents/`, loaded when the folder is trusted. No external agent runtime, no separate service, no new process.

**Rationale**:
- FR-022 requires the studio agents to use the same AI provider and model as the Vibe CLI (Mistral). Profiles running inside Vibe sessions satisfy this by construction: agents run on the session's model unless the profile pins one, so the design simply pins nothing (R7).
- The user already runs Vibe in this repository; the interactive, multi-turn "bounce ideas off the studio" use case (FR-007) is exactly what a Vibe session is.
- Constitution Principle V (YAGNI): an MVP evaluate-and-refine loop needs no orchestration infrastructure; profiles are static text files.

**Alternatives considered**:
- **Mistral Workflows durable agents** (suggested by the non-authoritative concept research): rejected — a separate hosted runtime adds infrastructure, cost, and an API-key path outside the CLI, none of which the MVP's requirements call for, and it would not satisfy FR-022 "same as Vibe" as directly.
- **A Vibe plugin package** (Agent Plugins 1.0 with agents + skills): deferred — plugins are for distributing capability to other projects; this studio is specific to this repository and its constitution. A plugin would add manifest and packaging complexity with no requirement behind it. Can be refactored later if the studio is ever reused elsewhere.
- **Standalone scripts calling the Mistral API**: rejected — reimplements the agent host (tools, files, sessions) that Vibe already provides.

## R2. AI Director entry point: main-agent profile

**Decision**: The AI Director is a selectable Vibe **main-agent profile** (`.vibe/agents/studio-director.toml`). The user enters the studio with `vibe --agent studio-director` or switches mid-session with `/agent studio-director`, then converses directly with the director for any number of turns.

**Rationale**:
- The director is the user-facing counterpart (US1, FR-001–FR-003): a main-agent profile gives it its own instructions across a whole interactive session — the natural shape for the multi-turn refinement loop (FR-007) and SC-004's five cycles per session.
- Main-agent profiles support per-tool `permission` settings: setting the file-write/edit tools to `permission = "ask"` means every director write requires explicit user approval regardless of the session's approval policy ("a policy never loosens a tool the agent sets to ask" — Vibe self-reference). This is the strongest write gate available to a main agent and backs FR-016's "MUST NOT write to them" with a user-facing hard gate on top of the instruction-level rules.
- Profile instructions keep the full Vibe toolset (reading specs, spawning subagents), which FR-004 (reading research), FR-009/FR-012 (reading constitution and vision), and FR-014 (consulting specialists) all require.

**Alternatives considered**:
- **A user-invocable skill** (`/studio-director`): simpler, but skills cannot set tool permissions, so FR-016/FR-017 would rest on instructions alone with no gate; and the director persona would leak into a session that also does normal coding work. Rejected in favor of the enforceable profile.
- **The default agent with AGENTS.md instructions**: same weakness as skills, and permanent for every session in the repo. Rejected.

## R3. Specialist mechanics: project-local subagent profiles

**Decision**: The ten specialist roles (Writer, Combat System Designer, Game Feel Specialist, UX Designer, Art Director, Character Design Artist, Map Designer, Concept Artist, Environmental Design Specialist, Environmental Storytelling Specialist) are each a `agent_type = "subagent"` TOML profile in `.vibe/agents/`. The director spawns one only after the user explicitly requests that consultation (FR-014); the subagent's result returns to the director's session.

**Rationale**:
- Subagent profiles are model-facing and spawnable by the director — exactly the FR-014 flow: suggest, wait for explicit user request, then involve.
- **Subagent profiles support per-tool allowlists and denylists** that only narrow the session's rules (Vibe self-reference). File-tool permission resolution (scratchpad → denylist → allowlist → default) lets a specialist hard-deny writes to the Spec Kit and source trees and hard-allow writes to its own role folder, mechanically enforcing FR-016/FR-017 for every specialist. (Main-agent profiles cannot set allow/denylists — which is why the director instead uses per-tool `permission = "ask"` plus instructions, R5.)
- Isolation: a consultation runs in its own context with its own role instructions, so a specialist's persona cannot bleed into the director's evaluation voice, and vice versa.
- Subagent instructions are limited to 65,536 characters — ample for role briefs that reference the contract files instead of inlining them.

**Alternatives considered**:
- **Skills-only in-session role switching** (the director loads a specialist skill and answers in that voice): no isolation, no mechanical write-scope enforcement, and blurs "involving other agents" (FR-014) into a costume change. Rejected.
- **Separate user-selectable main agents per specialist**: contradicts the spec — the user interacts with the director, who consults specialists (FR-014); and it would multiply interactive sessions for no gain. Rejected.
- **Folding the art sub-roles or environmental roles into parent profiles**: rejected — FR-021 requires the studio to include the roles listed under Key Entities, which names them individually; separate profiles are the literal reading and cost only static text files (see R4).

## R4. Roster and naming

**Decision**: Eleven profiles total, named `studio-<role>.toml` to avoid collisions: `studio-director` (main agent), and subagents `studio-writer`, `studio-combat-system-designer`, `studio-game-feel-specialist`, `studio-ux-designer`, `studio-art-director`, `studio-character-design-artist`, `studio-map-designer`, `studio-concept-artist`, `studio-environmental-designer`, `studio-environmental-storyteller`. No developer or QA roles (FR-021's exclusion): code needs are proposed to the user via `/speckit-specify` (FR-019).

**Rationale**:
- The roster is exactly spec FR-021 / Key Entities — not the different roster in the non-authoritative concept research (which proposed roles like World Designer, Systems and Balance Designer, and a playtest swarm; those are NOT in this spec and are out of scope).
- The `studio-` prefix namespaces the profiles clearly against Vibe's built-in agents (`default`, `lean`, `explore`) and any future additions.
- Environmental Design Specialist and Environmental Storytelling Specialist are two separate roles per the spec's Key Entities: Environmental Design focuses on map feeling and player interaction; Environmental Storytelling focuses on weaving story into map elements.

**Alternatives considered**:
- **Unprefixed names** (`writer.toml`): collision-prone and opaque in `/agent` lists. Rejected.
- **Adopting the concept research's roster**: rejected — non-authoritative, and contradicts FR-021.
- **Merging the two environmental roles into one**: rejected — the spec's Key Entities lists them as two distinct roles with different focus areas (map feeling/player interaction vs. story weaving).

## R5. Write-scope enforcement (FR-016, FR-017, FR-018, FR-019)

**Decision**: Two enforcement layers, per profile kind:
- **Subagents (specialists)**: `[tools.write_file]` and `[tools.edit]` (and the write path of any other file-writing tool) get `permission = "ask"`, a **denylist** covering the protected trees — `specs/**`, `src/**`, `tests/**`, `scripts/**`, `.specify/**`, `.vibe/**`, `docs/security/**`, `docs/performance/**`, plus the root manifests (`package.json`, lock files, configs) — and an **allowlist** of the role's own output folders (`docs/[role]-agent/**` and, for image-producing roles, `images/[role]-agent/**`). Denylist wins over allowlist, so protected trees are never writable; role folders write without a prompt; any other path prompts the user.
- **Director (main agent)**: file-write and edit tools set to `permission = "ask"` — every write the director attempts requires explicit user approval — plus instruction-level rules confining writes to `docs/director-agent/**` and `images/director-agent/**` and forbidding writes to specs, source, and Spec Kit files.

Known limitation, accepted for the MVP: shell-level writes (e.g. `bash` redirection) are not mechanically confined; the constitution (Principle I) and FR-015 bind agent behavior, the approval prompt gates non-file-tool writes the session does not auto-approve, and any violation is visible in the transcript.

**Rationale**:
- FR-016/FR-017 are MUST-level; where Vibe's permission model can enforce them mechanically, it should.
- Vibe's file-tool resolution order (denylist before allowlist before default permission) makes the subagent denylist+allowlist combination exact: protected trees impossible, role folders frictionless, everything else gated.
- Main-agent profiles cannot carry allow/denylists (Vibe self-reference); `permission = "ask"` plus instructions is the strongest available director gate.

**Alternatives considered**:
- **Instructions only for everyone**: leaves MUST-level requirements unenforced. Rejected.
- **Denying write tools entirely (`permission = "never"`) for subagents**: contradicts FR-017 — specialists must write outputs to their role folders. Rejected.
- **`.vibe/config.toml` tool denylists scoped to the whole project**: would apply to every session, breaking the normal Spec Kit implementation workflow in the same repo. Rejected.

## R6. Testing strategy (constitution Principle III)

**Decision**: No automated tests. This feature delivers static TOML configuration profiles — declarative agent definitions, not executable code. The profiles are validated by the Vibe CLI host itself: invalid or unsupported profile files are reported as config issues at session startup and are not offered (Vibe self-reference; contracts/agent-profiles.md §2). Behavioral validation is manual, via the quickstart's scenarios in real studio sessions: evaluation quality, contradiction callouts, vision-divergence mention, research deferral, consultation flow, refinement cycles (SC-001, SC-004–SC-007), and the write-scope gate. Documented Test-First exception per constitution Principle III: the deliverable is declarative configuration whose correctness is verified by the host application loading it, the same class of exception as spec 001's manual frame-rate validation and spec 002's fresh-VM run.

**Rationale**:
- Principle III demands automated tests before implementation "wherever testable." Static configuration files have no executable behavior to test — the only "test" would be asserting that text files contain certain strings, which adds no value over having Vibe load them and report errors.
- Adding a Vitest structural test would introduce test code for a non-code artifact, violating Principle V (YAGNI) — complexity with no requirement behind it.
- The host application (Vibe CLI) is the natural validator: it parses the TOML, reports config issues at startup, and the quickstart's `/agent` check confirms all ten profiles are discoverable.

**Alternatives considered**:
- **Vitest structural test asserting profile file contents**: rejected — tests text content of static config files, adds no value beyond what Vibe's own parsing provides, and introduces code for a non-code deliverable.
- **Automated end-to-end runs via `vibe -p` smoke tests**: costs model calls per test run, is timing- and network-flaky, and still cannot assert quality deterministically. Rejected for the MVP; the quickstart covers the same ground manually.

## R7. Model selection (FR-022)

**Decision**: No profile sets `active_model`, `models`, `providers`, `allowed_models`, or any other model key. Every studio agent runs on the session's active model — the same Mistral model the Vibe CLI uses.

**Rationale**:
- Vibe subagents run on the session's model unless their profile pins one; a subagent file naming an unknown alias is rejected outright rather than falling back (Vibe self-reference). Omitting model keys is both the FR-022-compliant choice and the only one that cannot break.
- Pinning a second model for cheap formatting/classification (suggested by the non-authoritative concept research's "dual collaboration") would violate FR-022 as written. Out of scope.

**Alternatives considered**:
- **Pinning `active_model` to the session's current alias**: couples the profiles to a config value that changes; rejected.

## R8. Research and vision context handling (FR-004–FR-006, FR-009, FR-012, FR-020)

**Decision**: The director's instructions direct it to read on demand: `docs/concepts/` (and the archived research under `archive/` when relevant) strictly as **non-authoritative context**, clearly labeled when cited, never binding, always deferring to the user's explicit direction on conflict; `docs/vision.md` for divergence-mention (FR-012: mention, never gate); and the constitution, which binds the agents themselves (FR-015). Specialist instructions carry the same non-authoritative rule for the material they read. The `docs/concepts/README.md` non-authoritative marker and the constitution's Development Workflow rule are the authoritative statements of this policy; instructions reference the rule, not a restatement of the file list.

**Rationale**:
- US2's core value: continuity with past thinking without being constrained by it. Instruction-level handling is the only mechanism available — the policy is about judgment, not file access.
- The vision document already exists and invites critique (FR-020 satisfied); the director's evaluation format (contracts/director-evaluation.md) includes a vision-divergence section so FR-012 is structurally remembered, not just prompt-hoped.

**Alternatives considered**:
- **Preloading all research into instructions**: bloats profiles against the 65,536-char limit and duplicates content (Single Source of Truth). Rejected — read-on-demand keeps one authoritative home per document.

## R9. Apache-2.0 Clean for agent outputs (constitution Principle IV)

**Decision**: Every profile's instructions include the originality requirement: agents produce only original content — prose, notes, world-building material, and any generated SVG concept art — and must not reproduce or derive from license-encumbered material. No third-party assets are committed by this feature.

**Rationale**:
- Principle IV explicitly covers design documents, concept art, and world-building notes checked into the repository; the studio exists to produce exactly that class of material.
- The image-producing roles (Concept Artist, Character Design Artist, Map Designer) write SVGs as text through the same write tools, so the same write-scope rules apply.

**Alternatives considered**:
- **A per-output provenance gate** (recording license provenance per contribution): the constitution removed that mandatory gate in amendment 3.0.0 (2.3.0 rationale); the prohibition plus the originality instruction is the project's chosen level. No gate added.

## R10. Cross-platform discoverability (owner-directed)

**Decision**: Add a root `AGENTS.md` pointer file (owner direction during planning). It states that the studio exists as Vibe CLI agent profiles in `.vibe/agents/`, points to the feature directory for contracts, and states that running the studio on other platforms is out of scope — other platforms' agents treat the profiles as reference documentation and do not modify `.vibe/agents/` or role output folders. Content rules owned by [contracts/agent-profiles.md](./contracts/agent-profiles.md) §6.

**Rationale**:
- `AGENTS.md` is the cross-platform agent-instructions convention: Vibe loads it at startup, and Claude Code, Codex, and other CLIs read it too. Without it, a non-Vibe platform working in this repository has no signal that `.vibe/agents/` is a deliberate studio — or that the `docs/*-agent/` and `images/*-agent/` folders are agent output regions.
- Pointer-only keeps Single Source of Truth: no roster or rules restated; the studio's homes remain the spec, contracts, and profiles.
- Supporting the studio on other platforms is explicitly out of scope (owner direction; also YAGNI — no requirement exists for it).

**Alternatives considered**:
- **Platform-specific pointer files** (`.claude/CLAUDE.md`, etc.): rejected — multiplies near-identical files across platforms with no requirement behind it.
- **No pointer at all**: rejected by the owner — the write regions and profiles deserve cross-platform visibility.

---

## Summary of resolved NEEDS CLARIFICATION

| Plan Technical Context item | Resolved by |
|---|---|
| Implementation host / runtime | R1 (Vibe CLI, project-local profiles) |
| Director interface | R2 (main-agent profile) |
| Specialist interface | R3 (subagent profiles), R4 (roster) |
| Write-scope enforcement | R5 |
| Testing / Test-First compliance | R6 (no automated tests — static config validated by host) |
| Model selection | R7 |
| Research/vision context | R8 |
| Asset licensing | R9 |
| Cross-platform discoverability | R10 (root `AGENTS.md` pointer) |

One verification item for the implementation tasks (not a blocker for design): confirm at implementation time that this Vibe version lists `studio-director` in `/agent` and offers the ten subagent types to the model, since invalid or unsupported profile files are reported as config issues at startup — the `/agent` check in the quickstart covers this.

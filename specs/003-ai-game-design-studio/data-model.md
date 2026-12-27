# Data Model: AI Game Design Studio

**Feature**: `003-ai-game-design-studio` | **Phase**: 1 (Design & Contracts)

Entities are extracted from [spec.md](./spec.md) (Key Entities). Requirement values are owned by the spec; this document defines the structures the studio's artifacts and flows use. The studio has no database and no persistence layer (spec clarification): the only durable artifacts are the agent profile files themselves (owned by the implementation) and the Markdown/SVG outputs the roles write to their per-role folders (owned by the contracts in [contracts/write-regions.md](./contracts/write-regions.md)).

---

## 1. Studio Agent (profile)

One instance per role; the authoritative roster is spec FR-021 / Key Entities — this model defines the fields, not the membership.

| Field | Type | Values / rule | Source FR |
|---|---|---|---|
| `name` | string | Vibe profile file stem, `studio-<role>` | FR-021 |
| `kind` | enum | `main-agent` (director) or `subagent` (ten specialists) | FR-001, FR-014 |
| `role_title` | string | Human-readable role name as listed in spec Key Entities | FR-021 |
| `description` | string | Non-empty; tells the spawning director when this role is relevant (required by the Vibe agent format) | R3 |
| `instructions` | text | Non-empty; ≤ 65,536 characters (Vibe subagent limit); references contract files instead of inlining them | FR-015–FR-018 |
| `model_keys` | set | MUST be empty — no `active_model`/`models`/`providers` pinning; the agent follows the session's Mistral model | FR-022 |
| `write_regions` | list of paths | `[root]/[role]-agent/` folders under `docs/` and/or `images/` (per contracts/write-regions.md) | FR-017 |
| `read_scope` | rule | Whole repository read-only; Spec Kit trees, specs, and source are never writable | FR-016 |
| `consultation_trigger` | rule | Director suggests; involvement only on explicit user request | FR-014 |
| `excluded_roles` | constraint | No developer or QA roles exist in the studio | FR-021 |

**Validation rules**: structural — validated by the Vibe CLI host loading the profiles (research.md R6; constitution Principle III exemption for static configuration): roster completeness; kind correctness; non-empty description/instructions within the size limit; write-scope deny/allowlist entries present on subagents; model keys absent on all.

**State transitions**: none — profiles are static configuration.

## 2. Game Concept

The user's idea under evaluation (US1). Not a stored record: a concept lives in the conversation and, when a role writes it down, in that role's output folder as Markdown.

| Field | Type | Values / rule | Source FR |
|---|---|---|---|
| `map` | text parameter | Free-form description; status ∈ {provided, partial, missing} | FR-002 |
| `art_style` | text parameter | Same status rule | FR-002 |
| `initial_world` | text parameter | Same status rule | FR-002 |
| `camera_settings` | text parameter | Same status rule | FR-002 |
| `movement` | text parameter | Same status rule | FR-002 |
| `game_system` | text parameter | Same status rule | FR-002 |
| `iteration` | number | 1 on first submission; increments on each resubmission within a session | FR-007 |

**Validation rules**: a status of `partial` or `missing` on any parameter MUST be explained by the director (FR-013: why incomplete or vague). A concept whose parameters conflict (e.g. top-down camera with first-person movement) MUST have each contradiction called out (FR-011).

**State transitions**:

```text
described → submitted → evaluated → (revised → submitted → evaluated)* → [recorded]
```

- `revised → submitted`: the user modifies the idea and resubmits (US3); a from-scratch concept starts a new `described` cycle without anchoring to prior iterations (US3 scenario 2).
- `[recorded]`: optional; a role writes the concept or its evaluation to its output folder (per contracts/write-regions.md). Not required — no persistence requirement exists.

## 3. Evaluation Feedback

The director's structured response to a submitted concept (FR-003; format owned by [contracts/director-evaluation.md](./contracts/director-evaluation.md)).

| Field | Type | Values / rule | Source FR |
|---|---|---|---|
| `parameter_assessments` | map of 6 | One assessment per provided design parameter | FR-003, SC-002 |
| `parameter_assessment[].coverage` | enum | `complete` / `incomplete` / `vague` | FR-013 |
| `parameter_assessment[].explanation` | text | Required when coverage ≠ complete: why the description is incomplete or vague | FR-013 |
| `parameter_assessment[].suggestions` | list | Actionable feedback; specific, not generic (SC-006) | FR-003 |
| `contradictions` | list | Each contradictory parameter pair, explicitly called out | FR-011, SC-007 |
| `vision_divergence` | note | Present when the direction diverges from `docs/vision.md`; mention only, never a gate | FR-012 |
| `conflict_references` | list | Conflicts with the constitution, vision, sub-agent input, or human-owner direction; may be written to `docs/director-agent/` as an artifact | FR-009 |
| `research_references` | list | Past-research citations, each labeled non-authoritative | FR-004, SC-003 |
| `research_conflict_deferrals` | list | Where past research conflicts with the user's direction: explicit deferral to the user | FR-006, SC-005 |
| `specialist_suggestions` | list | Proposed consultations with named specialist roles; proposals only — no agent is involved without explicit user request | FR-014 |
| `alternative_directions` | list | Populated on user request when unsatisfied | FR-010 |

**Validation rules**: every submitted concept's feedback covers all six dimensions (SC-002); contradictory or incomplete/vague descriptions are explicitly identified (SC-007); user direction wins 100% of conflicts with past research (SC-005).

**State transitions**: feedback is per-submission; superseded by the next iteration's feedback (no history retained — spec clarification).

## 4. Project Vision (reference)

External entity, authoritative home `docs/vision.md` (FR-020). The studio consumes but never owns it:

- `non_negotiables` — the studio may not propose changing them.
- `negotiable_with_context` — open to studio proposals, weighing stated context.
- `non_goals` — the studio should not propose them.
- `open_frontier` — questions the studio is meant to help explore.

**Validation rules**: created by the user before the agent team (FR-020 — satisfied; the document exists); open to critique by studio agents, including critique of vagueness and contradictions.

## 5. Research Context (reference)

External entity: documents under `docs/concepts/` (and archived research under `archive/` when relevant), each carrying the non-authoritative marker of `docs/concepts/README.md`.

| Field | Type | Rule | Source FR |
|---|---|---|---|
| `authority` | enum | Always `non-authoritative` — context helper only | FR-005 |
| `conflict_resolution` | rule | On conflict with the user's direction, the user's explicit direction wins, always | FR-006, SC-005 |
| `citation_labeling` | rule | Any reference in feedback is clearly labeled as non-authoritative context | FR-005, SC-003 |

## 6. Role Output (file artifact)

A Markdown or SVG file a studio agent writes in its per-role folder.

| Field | Type | Rule | Source FR |
|---|---|---|---|
| `path` | path | Matches `[root]/[role]-agent/**` with root ∈ {`docs/`, `images/`} | FR-017 |
| `format` | enum | `markdown` or `svg` (image roles) | spec clarifications |
| `spec_kit_status` | constraint | Never a Spec Kit-managed file; Spec Kit-realm needs are proposed via `/speckit-specify` instead | FR-018, FR-019 |
| `license` | constraint | Original content only (constitution Principle IV) | R9 |

---

## Relationships

```text
Studio Agent (director) ──evaluates──► Game Concept ──produces──► Evaluation Feedback
Studio Agent (director) ──reads──► Project Vision, Research Context, constitution
Studio Agent (specialist) ◄──spawns on explicit user request── Studio Agent (director)
Studio Agent (any) ──writes──► Role Output (per-role folder only)
Evaluation Feedback ──may cite──► Research Context (labeled non-authoritative)
Evaluation Feedback ──may mention──► Project Vision (divergence, never a gate)
```

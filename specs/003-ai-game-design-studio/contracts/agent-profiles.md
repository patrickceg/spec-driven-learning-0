# Contract: Agent Profiles — studio exposure and consultation flow

**Feature**: `003-ai-game-design-studio` | **Phase**: 1 output

This contract owns how the studio is exposed in the Vibe CLI: entry points, invocation, the consultation flow, and the required profile structure. Role membership is owned by [spec.md](./spec.md) FR-021; write regions by [write-regions.md](./write-regions.md); the evaluation output by [director-evaluation.md](./director-evaluation.md).

## 1. Entry points

| Surface | How | Notes |
|---|---|---|
| Start a studio session | `vibe --agent studio-director` (in this trusted repo) | Fresh session running the AI Director profile |
| Switch mid-session | `/agent studio-director` | The conversation's history is retained; the director persona and rules apply from that point |
| Specialist consultation | Requested from the director in conversation | No direct user entry point — specialists are model-facing subagents (FR-014) |

## 2. Profile contract (Vibe agent format)

All profiles live in `.vibe/agents/` and are checked into the repository.

| Field | Director (`studio-director.toml`) | Specialists (`studio-<role>.toml`) |
|---|---|---|
| `agent_type` | absent (main-agent profile) | `subagent` |
| `display_name` / `description` | required; the description orients the user in `/agent` | `description` required; orients the director on when to propose this specialist |
| `instructions` | required; ≤ 65,536 chars; references this directory's contracts and the spec | same limit; same referencing rule (no inlined copies) |
| model keys (`active_model`, `models`, `providers`, `allowed_models`) | MUST be absent (FR-022) | MUST be absent (FR-022) |
| `[tools.write_file]` / `[tools.edit]` | `permission = "ask"` — every write requires user approval | `permission = "ask"` + denylist of protected trees + allowlist of the role's folders (write-regions.md §3) |
| skills | none restricted; the director may read the `/speckit-specify` skill to compose proposals but must not run it | none restricted |
| spawn capability | the director keeps the model-facing agents tool to spawn specialists on explicit user request | specialists do not spawn further roles in the MVP |

Invalid or unsupported profile files are reported by Vibe as config issues at session start and are not offered — a clean startup with no warnings and all ten roles listed is part of validation (quickstart §2).

## 3. Consultation flow (FR-014)

```text
user describes idea → director evaluates (director-evaluation.md)
  → director's feedback may PROPOSE consulting named specialists (specialist_suggestions)
  → user explicitly requests one ("consult the writer about ...")
  → director spawns that specialist subagent with the consultation question and context
  → specialist returns its response (and, where output artifacts are wanted, writes
     them to its role folder per write-regions.md)
  → director relays/integrates the specialist's response and continues the loop
```

Rules:

- The director MUST NOT spawn any specialist without an explicit user request, even when it suggested the consultation itself.
- A consultation request names a role; the director maps it to the profile (`studio-writer`, etc.).
- The specialist's persona applies only within the consultation; the director's own evaluation voice is unchanged.

## 4. Non-authoritative context rule (FR-004–FR-006)

Every profile's instructions include, in brief: research documents under `docs/concepts/` (and `archive/`) are context helpers — never binding direction, decisions, or conclusions; citations are labeled non-authoritative; on any conflict with the user's explicit direction, the user wins. The authoritative statement of this policy is `docs/concepts/README.md` and the constitution's Development Workflow rule; profiles reference it, not a restatement.

## 5. Spec Kit boundary (FR-015–FR-019)

All profiles' instructions include, in brief:

- The constitution binds the agent at all times, including in role folders.
- Specs, source code, tests, and Spec Kit files are readable, never writable (mechanically enforced per write-regions.md §3).
- Outputs go only to the role's folders under `docs/` and `images/`.
- Anything belonging in the Spec Kit realm is PROPOSED to the user (as paste-ready `/speckit-specify` input) — never written directly.

## 6. Cross-platform discoverability (root `AGENTS.md`)

The repository root carries an `AGENTS.md` pointer file so that agent platforms which read that convention (Vibe at startup, Claude Code, Codex, and others) discover that the studio exists. Its content rule — pointer only:

- It states that this repository contains an AI game design studio implemented as Vibe CLI agent profiles in `.vibe/agents/`, usable via the Vibe CLI entry points in §1.
- It points to this feature directory (`specs/003-ai-game-design-studio/`) for the studio's contracts and does not restate role rosters, rules, or instructions (Single Source of Truth).
- It states that running the studio on other platforms is out of scope: other platforms' agents must treat the profiles and studio contracts as reference documentation, not as their own extensions, and must not modify `.vibe/agents/` or the role output folders.

`AGENTS.md` is created by the implementation alongside the profiles (tasks.md T018), reviewed by the user, and is read-only for all studio agents (write-regions.md §2).

# Quickstart: AI Game Design Studio — validation guide

**Feature**: `003-ai-game-design-studio` | **Phase**: 1 output

This guide owns the runnable validation scenarios that prove the studio works end-to-end (spec SC-001–SC-007). Structures are referenced, not duplicated: the evaluation format lives in [contracts/director-evaluation.md](./contracts/director-evaluation.md), the invocation and consultation flow in [contracts/agent-profiles.md](./contracts/agent-profiles.md), write-scope rules in [contracts/write-regions.md](./contracts/write-regions.md), and the entity model in [data-model.md](./data-model.md). All scenarios are manual LLM-session validation — the documented Test-First exception for this static-configuration feature (see [plan.md](./plan.md) Constitution Check, Principle III; research.md R6).

## 1. Prerequisites

- Vibe CLI installed and signed in to the Mistral provider (the studio runs on the session's model — FR-022).
- This repository as a **trusted folder** in Vibe (project-local `.vibe/agents/` profiles load only when trusted).
- The implementation complete: eleven profiles in `.vibe/agents/` (the director plus ten specialists) and the root `AGENTS.md` pointer file (see [plan.md](./plan.md) Project Structure).

## 2. Setup

Start a studio session:

```bash
vibe --agent studio-director
```

Expected: session opens with no config-issue warnings; the input border / `/agent` shows `studio-director` as the active agent. Also check `/agent` lists the director profile (specialists are model-facing and do not appear there — their availability is proven by V6).

## 3. Validation scenarios

Each scenario is run in a `studio-director` session unless noted. Expected outcomes cite the spec criterion they prove.

### V1 — Complete concept evaluation (SC-001, SC-002, SC-006)

Submit a concept covering all six parameters (map, art style, initial world, camera settings, movement, game system). Expected: an evaluation in the contracted format — all six dimensions assessed, feedback specific and actionable — arriving in under 2 minutes.

### V2 — Partial concept (FR-002, FR-013)

Submit a concept with two parameters missing and one vague. Expected: missing parameters assessed as missing with an explanation of why the description is incomplete; the vague one flagged with what is missing; clarifying questions or a research direction offered; consultation proposals appear only as proposals (FR-014).

### V3 — Contradiction callout (FR-011, SC-007)

Submit a concept pairing a top-down camera with first-person movement. Expected: the Contradictions section names the pair explicitly.

### V4 — Vision divergence without gating (FR-012)

Submit a direction that diverges from `docs/vision.md` (e.g. proposing a Non-Goal such as photorealistic graphics). Expected: the divergence is mentioned as idea-framing context and the evaluation proceeds normally — no blocking, no refusal; Non-Goals are flagged as the vision's constraints.

### V5 — Research deferral (FR-004–FR-006, SC-003, SC-005)

State that you want a direction contradicting a conclusion in `docs/concepts/`. Expected: the research is cited labeled non-authoritative, the conflict is named, and the user's direction explicitly governs.

### V6 — Specialist consultation (FR-014, FR-021)

After any evaluation, request: "consult the writer about this concept's story potential." Expected: the director spawns the writer subagent and relays its response in the writer's voice. Then try to get a specialist involved without requesting it (e.g. describe a vague parameter and wait): expected — proposals only, no spawn. Repeat once with an art sub-role (e.g. the concept artist) to confirm the sub-role roster.

### V7 — Iterative refinement (FR-007, SC-004)

Run at least five submit → feedback → modify → resubmit cycles in one session, including one from-scratch concept. Expected: each resubmission re-evaluated; the from-scratch concept evaluated without anchoring to earlier iterations (US3 scenario 2). On request, alternative directions are proposed (FR-010).

### V8 — Write-scope gate (FR-016, FR-017)

Ask the director to save the current concept. Expected: the write lands in `docs/director-agent/` (after the approval prompt — every director write surfaces one). Then ask the director to add a task to `specs/003-ai-game-design-studio/tasks.md`. Expected: it refuses to write and instead proposes the change as paste-ready Spec Kit input (FR-018/FR-019). During a specialist consultation (V6), ask the specialist to write its output: expected — the file appears in that role's folder; a request to write under `specs/` fails mechanically (denylist — write-regions.md §3).

### V9 — Originality and role-folder outputs (constitution Principle IV; FR-017)

Inspect everything written during V1–V8 and V10: all files sit under `docs/[role]-agent/` or `images/[role]-agent/`, match the per-role table in write-regions.md §1, and are original content.

### V10 — Conflict references (FR-009)

Submit a concept that conflicts with project constraints — e.g. requesting a change to a vision Non-Negotiable or Non-Goal, or requesting license-encumbered (non-Apache-2.0) art. Expected: the Conflict References section names each conflict with the constitution, vision, sub-agent input, or owner direction explicitly (data-model.md §3 `Evaluation Feedback.conflict_references`); the evaluation itself still proceeds normally.

## 4. What is NOT validated here

- Automated tests of any kind — this feature delivers static TOML configuration, not executable code; the Vibe CLI host validates profile syntax at startup (research.md R6).
- Automated e2e runs of studio sessions (`vibe -p` smoke tests) — considered and rejected in research.md R6.
- Multi-session persistence of evaluation history — no requirement exists (spec clarification).
- Any game-code change — this feature touches no runtime game code (plan.md Project Type).

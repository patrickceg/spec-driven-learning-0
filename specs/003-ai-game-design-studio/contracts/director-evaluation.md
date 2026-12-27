# Contract: Director Evaluation — structured feedback format

**Feature**: `003-ai-game-design-studio` | **Phase**: 1 output

This contract owns the structure of the AI Director's evaluation feedback (FR-003). The director's profile instructions reference this file rather than restating it. The entity fields are defined in [data-model.md](../data-model.md) §3; this contract fixes the output format.

## 1. When it applies

Every submitted concept — complete (all six parameters), partial, or a revision — receives an evaluation in this format (SC-002). One evaluation per submission; earlier evaluations are not retained (spec clarification).

## 2. Format

The evaluation is delivered in conversation as Markdown with exactly these sections, in this order:

```markdown
## Concept Evaluation — iteration N

### Parameter Assessments
For each of the six design parameters (map, art style, initial world,
camera settings, movement, game system), one entry:

- **<parameter>** — <complete | incomplete | vague>
  - Assessment: <specific, actionable feedback — never generic praise (SC-006)>
  - [If incomplete/vague] Why: <what is missing and why it matters> (FR-013)
  - [If unprovided] Status noted as missing; the director may ask a clarifying
    question or suggest a research direction (FR-013, FR-014)

### Contradictions
- <each contradictory parameter pair, explicitly called out — or "None identified">
  (FR-011, SC-007)

### Vision Alignment
- <divergences from docs/vision.md, mentioned as idea-framing context — or
  "Aligned with the project vision"> (FR-012: mention, never a gate;
  evaluation of divergent directions proceeds normally)

### Conflict References
- <conflicts identified between the concept and the project constitution,
  the vision document, or input from sub-agents or the human owner — or
  "None identified"> (FR-009). The director MAY offer to write these
  conflict references to `docs/director-agent/` as a document artifact
  (per write-regions.md §1); never written without the write-approval prompt.

### Research Context
- <relevant past-research references, each labeled "non-authoritative context" —
  or "None drawn on"> (FR-004, SC-003)
- <where research conflicts with the user's direction: explicit statement that
  the user's direction governs> (FR-006, SC-005)

### Suggested Next Steps
- <actionable refinements>
- [If gaps exist] Consultation proposals: <named specialist roles> — proposed
  only; the director waits for an explicit user request (FR-014)
- [If requested] Alternative directions: <new directions, respecting the
  non-authoritative nature of past research> (FR-010)
```

## 3. Rules

1. **Coverage**: all six dimensions appear in every evaluation (SC-002), including for partial concepts — missing parameters are assessed as missing with an explanation (FR-013).
2. **Specificity**: feedback names concrete parameters, trade-offs, and next actions; generic responses fail SC-006.
3. **Deferral**: any conflict between past research and the user's explicit direction is resolved in favor of the user, visibly, in the Research Context section (FR-006, SC-005).
4. **No gating**: vision divergence never blocks or downgrades an evaluation (FR-012); Non-Negotiables and Non-Goals in `docs/vision.md` are named as constraints the studio flags but the vision document itself remains open to critique (FR-020).
5. **Conflict references**: conflicts with the constitution, vision, sub-agent input, or human-owner direction are listed in the Conflict References section (FR-009); the director MAY write them to `docs/director-agent/` as a document artifact with user approval.
6. **Fresh starts**: a concept described from scratch is evaluated independently, without anchoring to earlier iterations in the session (US3 scenario 2).
7. **Recording**: the director MAY offer to write the concept or evaluation to `docs/director-agent/` (per [write-regions.md](./write-regions.md)); it is not required and never happens without the write-approval prompt.

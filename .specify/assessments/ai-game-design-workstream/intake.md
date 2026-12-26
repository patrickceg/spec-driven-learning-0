# Idea Intake: AI-Driven Game Design Workstream

- **Slug**: ai-game-design-workstream
- **Created**: 2026-12-26T16:50:30-05:00
- **Source**: pasted text (user message, `/speckit-assess`)
- **Type**: new-capability

## Idea (as captured)

> "I want to build an AI-driven game design workstream inside this repository to perform the non-technical aspects of the game, including story/world building, concept art, map design, and combat system design. It must be able to live alongside the more technical focused spec kit."

## Restated

Add an AI-driven workstream to this repository that handles the non-technical, creative side of game development — story and world building, concept art, map design, and combat system design — as an upstream companion to the existing technically-focused Spec Kit workflow: its outputs must be passable into `/speckit-specify` or `/speckit-assess-intake` when a design phase transitions to technical implementation. A core motivation is **assessment**, not just generation: AI agents should evaluate game design aspects against best practices (e.g. a combat design agent gating whether the combat system is passable) so the author's own judgment is no longer the sole quality gate for non-technical aspects.

## Origin & Context

- **Raised by**: repository owner (user), via `/speckit-assess` on 2026-12-26
- **Trigger**: The halting of the trait-system study. `.specify/assessments/trait-system/problem.md` lists a success metric "Qualitative (author judgment, no playtesters)" with the open note "[NEEDS CLARIFICATION: no second player available — author-only validation]". The author is a back-end engineer with very little game design experience and does not trust their own "author judgment" (unreliable due to human nature) to be the sole gating function for non-technical game aspects. They want AI assistance to assess game design aspects instead — e.g. a combat design agent whose sole role is deciding whether the combat system meets enough game-design best practices to be passable, before the decision is passed to the author.

**Follow-up clarification (2026-12-26, quoted):**

> "The triggering event was the halting of the trait system study, specifically .specify/assessments/trait-system/problem.md 'Qualitative (author judgment, no playtesters)'. I (the author) am a back-end engineer with very little game design experience. I therefore want AI assistance to be able to assess any game design aspects rather than my 'author judgment' (which due to human nature is unreliable) to be the sole gating function of any non-technical aspects of the game. For example, perhaps we can have a combat design agent that has a sole role of deciding if the combat system meets enough best practices in game design to be passable before the decision gets passed to me."

**Follow-up clarification 2 (2026-12-26, quoted):**

> "For 'What does \"AI-driven workstream\" concretely mean here': Research will need to check. I don't really care how it is implemented as long as it is an AI assist and still matches the project's constitution (e.g. licensing). One possible approach I saw from podcasts is the idea of an AI game design studio with lots of agents (map design agent, writer agent, etc)."

**Follow-up clarification 3 (2026-12-26, quoted):**

> "The outputs will serve future additions to 001-3d-adv-game"

**Follow-up clarification 4 (2026-12-26, quoted):**

> "'Live alongside the spec kit' means that the outputs of the game design must be able to be passed into a spec kit /speckit-specify or /speckit-assess-intake when transitioning a game design phase to a technical implementation to try the game design changes/additions."

**Follow-up clarification 5 (2026-12-26, quoted):**

> "Concept art and map design should be also a visual format so that we don't have any graphics to text translation errors. If necessary, that means the game design workstream can have a tech stack for better hnadoff to the speckit. This relates to the suspended trait system because this game design workstream's output will be the keep/kill gate for the trait system. (e.g. if the AI combat designer thinks the trait system is bad, that assessment will be a NO GO)"

**Follow-up clarification 6 (2026-12-26, quoted):**

> "The success criteria for this system will be if this speckit-assess workflow (75% of weight) + my vote (25%) is sufficient to be able to properly assess the trait system."

**Repo context at intake time**: Spec Kit project for a browser 3D action-adventure game. `specs/001-3d-adv-game` (slice 1: launch + basic-attack encounter) is implemented and playable; `specs/002-one-shot-install` exists. Prior assessments: `3d-adv-game`, `trait-system` (suspended). Constitution at `.specify/memory/constitution.md`.

## First-Glance Unknowns

- ~~What does "AI-driven workstream" concretely mean here~~ — **deferred to research (2026-12-26)**: implementation-agnostic; any AI-assist mechanism is acceptable as long as it matches the project's constitution (e.g. licensing). One candidate approach seen in podcasts: an "AI game design studio" with many role-specialized agents (map design agent, writer agent, etc.). Mechanism selection is a research-stage question, not an intake blocker.
- ~~Which game do these creative outputs serve~~ — **answered 2026-12-26**: future additions to `001-3d-adv-game` (the existing browser 3D action-adventure), not future titles or a general capability.
- ~~What "live alongside the spec kit" requires concretely~~ — **answered 2026-12-26**: the game design workstream's outputs must be passable into `/speckit-specify` or `/speckit-assess-intake` when transitioning a game design phase to technical implementation (to try the design changes/additions). I.e. the design workstream feeds the existing Spec Kit pipeline as its upstream; the handoff format is the key design constraint.
- ~~Who consumes the workstream's outputs~~ — **answered 2026-12-26**: the author, with AI agents as the first assessment gate before decisions reach the author.
- ~~For concept art and map design — text descriptions/prompts, actual image/asset generation, or references to external tools?~~ — **answered 2026-12-26**: visual format output, to avoid graphics-to-text translation errors. If necessary, the game design workstream may have its own tech stack to enable better handoff to Spec Kit.
- ~~Success criteria — what would make this workstream valuable enough to keep vs. kill at the decide gate?~~ — **answered 2026-12-26**: success is whether this speckit-assess workflow (75% of weight) plus the author's vote (25%) is sufficient to properly assess the trait system.
- ~~How should AI assessment relate to the suspended `trait-system` assessment?~~ — **answered 2026-12-26**: this workstream's output will be the keep/kill gate for the suspended trait system. Example: if the AI combat designer assesses the trait system as bad, that assessment is a NO GO for the trait system.

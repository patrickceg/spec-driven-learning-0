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

**Repo context at intake time**: Spec Kit project for a browser 3D action-adventure game. `specs/001-3d-adv-game` (slice 1: launch + basic-attack encounter) is implemented and playable; `specs/002-one-shot-install` exists. Prior assessments: `3d-adv-game`, `trait-system` (suspended). Constitution at `.specify/memory/constitution.md`.

**Follow-up clarification 7 (2026-12-26, quoted):**

> "I want the AI workflow to generate as well, but the test for it right now would be if it is also smart enough to judge the trait system."

Generation is in scope from the start, alongside assessment; the trait-system judgment is the current *test* of the workflow, not its sole purpose. (Corrects any assessment-only reading; consistent with the Restated section's "assessment, not just generation".)

**Follow-up clarification 8 (2026-12-26, quoted):**

> "risk accepted: if you check the initial initiation of this project, it is a learning project. Therefore I want to see if the AI can make a judgment and really don't care how well the game performs."

Context: given in response to the research finding "The underlying problem (solo validation) will persist regardless of tooling". The author explicitly accepts the solo-validation risk: this is a learning project (authoritative record: `.specify/assessments/3d-adv-game/intake.md` Q8 "Learning project or serious product attempt? — Learning project"; `3d-adv-game/problem.md` "learning goals suffice for this learning project"), and the object of the experiment is whether the AI can make a judgment — game performance quality is not the success criterion.

**Follow-up clarification 9 (2026-12-26, quoted):**

> "this would be incorrect. You have to 'read between the lines' in gaming news to see that something like this is a problem. https://store.steampowered.com/news/group/4145017/view/696530069632320391 'An update on February 2027 Next Fest' - 'We're canceling this edition to give us time to make improvements for future Next Fest'. The previous next fest was flooded with low quality AI generated games, and while bad actors making spam will always exist, the games could have been made slightly better if there was a game design quality gate."

Context: given in response to the research finding "No observed market demand for this specific mechanism was found". The author cites Valve's cancellation of the February 2027 Steam Next Fest (user-provided URL, host store.steampowered.com — not fetched per URL Trust Policy, host not on allowlist) as industry signal that low-quality AI-generated games are a real market problem that a game design quality gate could partially address. Corroboration via web search recorded in `research.md` (Market & Context).

**Follow-up clarification 10 (2026-12-26, quoted):**

> "We don't care about the bad actors, but there are beginners who would want their game to be decent and have AI assist them, rather than be considered 'slop'."

This refines the target user segment for the workstream: well-meaning beginner developers who use AI tools and want design assistance to reach a decent quality bar — not spammers/bad actors (who the author accepts will persist regardless). The author also supplied the contents of the Valve Next Fest announcement page (follow-up clarification 9's URL) directly in conversation, with the instruction that it should NOT be placed verbatim in the repository; a paraphrased summary and its evidence-quality implications are recorded in `research.md` (Market & Context).

**Follow-up clarification 11 (2026-12-26, quoted):**

> "risk accepted. I will check licensing for any solution we try, and if incompatible, its outputs can go in the new encumbered folder (or be outright rejected and we do another study)"

Context: given in response to the research gap "Primary-source verification of concept-art toolchain licensing — which specific tool (if any) produces visual outputs verifiably redistributable under Apache-2.0". The author accepts the licensing risk as a per-solution check rather than a pre-resolved constraint: licensing will be verified for each toolchain when tried; incompatible outputs go to the gitignored `license-encumbered/` folder (kept out of the repository per constitution Principle IV), or the solution is rejected outright and another study is done. Recorded in `research.md` (Data & Constraints, licensing workflow ruling).

**Follow-up clarification 12 (2026-12-26, quoted):**

> "AI seeing recorded video is likely too expensive in tokens anyway, so the idea may need to include a debug hook in the game for the AI to find objective items like average time per encounter or even try the game headless in a debug mode."

Context: given in response to the research gap "Whether the AI combat-design agent can observe the actual running slice (e.g. browser automation, screenshots, play logs) or assesses text-only". The author indicates the observation channel should be structured/objective rather than video: in-game debug hooks exposing objective metrics (e.g. average time per encounter) and possibly a headless debug mode the AI can drive. Internal prior art noted: slice 1 already ships unit-tested telemetry math and an F3 telemetry overlay (`README.md`). Recorded in `research.md` (Data & Constraints, observation channel direction).

**Follow-up clarification 13 (2026-12-26, quoted):**

> "generation. As mentioned before, if generated concept art is encumbered, it can go in the encumbered folder or otherwise not be checked in (but the prompts to generate the images could be checked in assuming I made them or they otherwise were processed through a non-encumbered tool)"

Context: answers the research gap "Whether 'concept art' means generation of new images, or curation/annotation of existing license-clean references". Concept art means **generation of new images**. Licensing workflow per clarification 11: encumbered generated images go to the gitignored `license-encumbered/` folder or are not checked in; the **generation prompts** may be checked in provided the author made them or they were processed through a non-encumbered tool. Recorded in `research.md` (Data & Constraints, licensing workflow ruling).

**Follow-up clarification 14 (2026-12-26, quoted):**

> "Risk accepted for visual handoff being a problem for someone who doesn't have access to the encumbered artifacts."

Context: given in response to the visual-handoff tension (visual format requirement vs. encumbered images staying out of the repository). The author accepts the risk that consumers of the repository (anyone without access to the local `license-encumbered/` folder) may be unable to see the visual artifacts behind a design handoff. Recorded in `research.md` (Data & Constraints, handoff constraint).

**Follow-up clarification 15 (2026-12-26, quoted):**

> "1. Extend the research to look at objective metrics a combat design agent could use. 2. Delete the 75/25 item because looking at it now, it doesn't provide value. Propose some possibilities to replace the validation checks of the AI game design. 3. Artifact handoff is allowed to fail completely if there is a license issue"

Owner directives recorded 2026-12-26: (1) research extended with an objective-metrics catalog (`research.md`, objective metrics catalog); (2) the 75/25 success-weighting item deleted from this file (former clarification 6 block and the First-Glance Unknowns success-criteria line — numbering gap at 6 is intentional) and from `research.md` (prior versions recoverable in git history, commits 6a83097 and 2a794a9), with replacement validation-check possibilities proposed in `research.md` (candidate validation checks); (3) artifact handoff to the spec kit is allowed to fail completely when a license issue blocks it — an accepted outcome, not a defect.

**Follow-up clarification 16 (2026-12-26, quoted):**

> "The workflow is responsible to create an artifact that it knows speckit can ingest properly."

Context: resolves the define-stage open question on handoff artifact responsibility — the game design workstream itself owns producing an artifact that `/speckit-specify` or `/speckit-assess-intake` can ingest. The concrete artifact format is delegated to the workstream (a solution-space decision for the shape/plan stages), so it is no longer an open problem-definition question. Recorded in `problem.md` (Goals amended; Open Questions item removed).

**Follow-up clarification 17 (2026-12-26, quoted):**

> "Validation of the hypothesized target segment - is invalid: we don't need anyone to consume this workstream since this is a learning project"

Context: owner ruling that no external consumer segment needs to be validated or targeted — the repository author is the sole user and consumer of the workstream's outputs. The beginner-developer segment hypothesis from clarification 10 is dropped as a target (it remains recorded there as history). Recorded in `problem.md` (Users section amended; target-segment open question removed).

**Follow-up clarification 18 (2026-12-26, quoted):**

> "the workflow should have some component (skill, agent, tool, etc) that has a list of objective metrics it could choose to apply. If none apply, the AI judge can state it does not have enough criteria it can judge to make an assessment."

Context: resolves the define-stage open question on metric sufficiency and ownership — the workflow itself owns a component holding a list of objective metrics it may choose to apply (candidate source: the research.md objective metrics catalog); the concrete component type (skill, agent, tool, etc.) is a solution-space decision for the shape/plan stages. Defined failure mode: when no listed metric applies, the AI judge abstains, stating it lacks sufficient criteria, rather than rendering an unsupported verdict. Recorded in `problem.md` (Goals amended; metrics open question removed).

**Follow-up clarification 19 (2026-12-26, quoted):**

> "There will be no conflict resolution. If the AI 'design studio' thinks it is a no-go, I stop and ask them for alternatives."

Context: resolves the define-stage open question on conflict resolution — none exists. An AI NO GO verdict is authoritative: the author halts and requests alternatives from the AI design studio rather than overriding or negotiating the verdict. Recorded in `problem.md` (Goals amended; conflict-resolution open question removed).

**Follow-up clarification 20 (2026-12-26, quoted):**

> "Success basically capability - is if the workstream is able to produce clear artifacts supported by its evaluations that can then be taken into speckit to tryin the game. (Whether it is \"fun\" or not to me the author or anyone is irrelevant. I am just trying to see what will happen.) An outright failure condition would be if the workstream can't decide on anything. For example, it fails if it tells me the trait system is bad, I ask for alternatives, and it goes into a infinite loop of making up alternatives that it then judges are all bad."

Context: resolves the define-stage open question on learning success vs. failure. Success (capability): the workstream produces clear artifacts, supported by its evaluations, that can be taken into the spec kit to try in the game; fun/quality to the author or anyone is irrelevant — the object is observing what happens. Failure: the workstream cannot decide on anything, e.g. an indecision loop (NO GO verdict → author requests alternatives → alternatives judged all bad → repeat indefinitely). Recorded in `problem.md` (Success Metrics amended; open question removed).

**Follow-up clarification 21 (2026-12-26, quoted):**

> "Close the last open question. Mark the research to mention root cause of the Steam Next Fest issue is unknown (because Steam themselves have not publicly given a clear answer), and so is the idea of future AI having game design features."

Context: closes the final define-stage open question (developer-side gates vs. the platform-level Valve problem) as unknown/moot — Valve/Steam has not publicly given a clear root-cause answer for the Next Fest cancellation, and whether future AI tooling will natively include game-design quality features is likewise unknown; for a solo learning project with no external consumers, the market-facing question does not block. Recorded in `problem.md` (Open Questions: none remaining) and `research.md` (Market & Context root-cause note; Gaps & Open Questions list updated).

## First-Glance Unknowns

- ~~What does "AI-driven workstream" concretely mean here~~ — **deferred to research (2026-12-26)**: implementation-agnostic; any AI-assist mechanism is acceptable as long as it matches the project's constitution (e.g. licensing). One candidate approach seen in podcasts: an "AI game design studio" with many role-specialized agents (map design agent, writer agent, etc.). Mechanism selection is a research-stage question, not an intake blocker.
- ~~Which game do these creative outputs serve~~ — **answered 2026-12-26**: future additions to `001-3d-adv-game` (the existing browser 3D action-adventure), not future titles or a general capability.
- ~~What "live alongside the spec kit" requires concretely~~ — **answered 2026-12-26**: the game design workstream's outputs must be passable into `/speckit-specify` or `/speckit-assess-intake` when transitioning a game design phase to technical implementation (to try the design changes/additions). I.e. the design workstream feeds the existing Spec Kit pipeline as its upstream; the handoff format is the key design constraint.
- ~~Who consumes the workstream's outputs~~ — **answered 2026-12-26**: the author, with AI agents as the first assessment gate before decisions reach the author.
- ~~For concept art and map design — text descriptions/prompts, actual image/asset generation, or references to external tools?~~ — **answered 2026-12-26**: visual format output, to avoid graphics-to-text translation errors. If necessary, the game design workstream may have its own tech stack to enable better handoff to Spec Kit.
- ~~How should AI assessment relate to the suspended `trait-system` assessment?~~ — **answered 2026-12-26**: this workstream's output will be the keep/kill gate for the suspended trait system. Example: if the AI combat designer assesses the trait system as bad, that assessment is a NO GO for the trait system.

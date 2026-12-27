# Feature Specification: AI Game Design Studio

**Feature Branch**: `003-ai-game-design-studio`

**Created**: 2026-12-27

**Status**: Draft

**Input**: User description: "A set of agents to act as an 'AI game design studio' that I can use to bounce ideas off of to find a new direction for this project. Use old research as helpers to see the context that I was thinking about but do not use any of its directions, decisions, or conclusions as authoritative. My functional requirement for the virtual studio is to make a minimal viable product where I can make up an idea for the map, art style, initial world, camera settings, and movement, system of the game that an AI director evaluates for me."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Describe Game Concept to AI Director (Priority: P1)

As a game developer exploring new directions for the project, I want to describe my game idea — including map, art style, initial world, camera settings, movement, and game systems — to an AI director so that I can receive evaluation and feedback on my concept.

**Why this priority**: This is the core value proposition of the AI game design studio. Without the ability to input a concept and receive evaluation, the studio has no purpose.

**Independent Test**: Can be fully tested by providing a complete game concept (all six design parameters) to the AI director and receiving structured feedback on each parameter.

**Acceptance Scenarios**:

1. **Given** I have a game idea in mind, **When** I describe the map, art style, initial world, camera settings, movement, and game system to the AI director, **Then** the director evaluates each of the six dimensions and provides actionable feedback.
2. **Given** I provide a partial concept (some parameters missing), **When** I submit it to the AI director, **Then** the director evaluates what was provided, explains why each missing or vague dimension is incomplete, and may ask clarifying questions or suggest a research direction.
3. **Given** I describe an idea that conflicts with project constraints, **When** the AI director evaluates it, **Then** the director notes the conflict and suggests adjustments.

---

### User Story 2 - Research as Contextual Helper (Priority: P2)

As a game developer, I want the AI studio to use my past research and concept documents as contextual helpers so that the evaluation is informed by my previous thinking — but without treating any past direction, decision, or conclusion as authoritative.

**Why this priority**: The user explicitly wants continuity with past thinking without being constrained by it. This enables fresh ideas while preserving useful context.

**Independent Test**: Can be fully tested by verifying that the AI director can access and reference past research documents when relevant, while still allowing the user to override or ignore those references.

**Acceptance Scenarios**:

1. **Given** past research exists in the project, **When** the AI director evaluates a new idea, **Then** the director may reference relevant past research as context.
2. **Given** a past research conclusion conflicts with the user's current direction, **When** the AI director evaluates, **Then** the director defers to the user's explicit direction and does not enforce the past conclusion.
3. **Given** the user asks about past research, **When** the AI director responds, **Then** it provides the research as informational context clearly labeled as non-authoritative.

---

### User Story 3 - Iterative Idea Refinement (Priority: P3)

As a game developer, I want to iterate on my game ideas through conversation with the AI director so that I can refine my concept and find a new direction for the project.

**Why this priority**: Game design is iterative by nature. The ability to bounce ideas off the studio and refine through conversation is essential for the "bounce ideas off of" use case.

**Independent Test**: Can be fully tested by conducting a multi-turn conversation where the user proposes an idea, receives feedback, modifies the idea, and receives updated feedback.

**Acceptance Scenarios**:

1. **Given** I have received initial feedback on my concept, **When** I propose modifications based on that feedback, **Then** the AI director evaluates the revised concept.
2. **Given** I want to explore a radically different direction, **When** I describe a new concept from scratch, **Then** the AI director evaluates it independently without anchoring to previous iterations.
3. **Given** I am unsatisfied with the direction, **When** I ask the AI director for alternative suggestions, **Then** the director proposes new directions while respecting the non-authoritative nature of past research.

---

### Edge Cases

- **Contradictory design parameters** (e.g., a top-down camera with a first-person movement description): The AI director MUST explicitly call out each contradiction to the user.
- **Direction unrelated to the project vision**: The AI director SHOULD mention the divergence from the project vision document, but treats it as idea-framing context, not a gate — evaluation of the new direction proceeds normally.
- **Past research directly contradictory to the user's new idea**: Per FR-005 and FR-006, the director defers to the user's explicit direction and does not enforce the past research conclusion.
- **Incomplete or vague design parameter descriptions**: The AI director MUST explain why it considers the description incomplete or vague, and SHOULD consult specialist sub-agents or suggest a research direction to help resolve the gaps.

## Clarifications

### Session 2026-12-27

- Q: FR-017 states studio agents write outputs to a 'designated non-Spec-Kit region (exact location to be decided later)'. Where should agent outputs be written? → A: For each role, files go to `[root]/[role]-agent/` folder. Roots are `docs/` and `images/`. Examples: concept artist makes `images/concept-artist-agent/title-art.svg`, writer makes `docs/writer-agent/story-arc-1.md`.
- Q: The spec doesn't mention what powers the AI director agent. What AI backend/model should the studio agents use? → A: Same as Vibe (Mistral)
- Q: FR-020 states a project vision document must be created before the agent team, but docs/vision.md doesn't exist yet. FR-009 and FR-012 depend on it. How should this be handled? → A: Create it now (user will author docs/vision.md before implementation begins)
- Q: The spec doesn't define how game concepts and their evaluation history are persisted. How should concept submissions and feedback be stored? → A: No separate persistence layer needed. Game concepts are markdown files created by the respective agent roles in their role folders; concept art are images created by agent roles. Evaluation history does not need to persist — no audit log requirement exists for this MVP.
- Q: FR-014 says the AI director SHOULD consult specialist agents when descriptions are incomplete or vague. When should this consultation happen? → A: On user request — the director suggests consulting specialists but waits for explicit user request before involving other agents.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST provide an AI director agent capable of evaluating game design concepts
- **FR-002**: Users MUST be able to input six design parameters: map, art style, initial world, camera settings, movement, and game system
- **FR-003**: AI director MUST evaluate each provided design parameter and deliver structured feedback
- **FR-004**: System MUST provide access to historical research documents as contextual helpers
- **FR-005**: Historical research documents MUST be treated as non-authoritative context, not as binding direction, decisions, or conclusions
- **FR-006**: AI director MUST defer to user's explicit direction when it conflicts with past research conclusions
- **FR-007**: System MUST support iterative, multi-turn conversation for idea refinement
- **FR-008**: System MUST be a minimal viable product (MVP) with core evaluation capability
- **FR-009**: AI director MUST identify conflicts between design parameters or with project constraints (the project constitution and the project vision document)
- **FR-010**: Users MUST be able to request alternative suggestions when unsatisfied with the current direction
- **FR-011**: AI director MUST explicitly call out contradictory design parameters (e.g., a top-down camera with a first-person movement description)
- **FR-012**: AI director MUST mention when a user's direction diverges from the project vision document, without treating the divergence as a gate or blocking evaluation
- **FR-013**: AI director MUST explain why a design parameter description is incomplete or vague when one is encountered
- **FR-014**: AI director SHOULD suggest consulting the studio's specialist agents (see Key Entities) or suggest a research direction when design parameter descriptions are incomplete or vague; the director MUST wait for explicit user request before involving other agents
- **FR-015**: Studio agents (including the AI director) MUST be bound by the project constitution at all times, including when writing to any sandbox or non-Spec-Kit region
- **FR-016**: Studio agents MUST have read-only access to specs, source code, and Spec Kit files, and MUST NOT write to them
- **FR-017**: Studio agents MUST write outputs only to per-role subdirectories under `docs/` and `images/` (pattern: `[root]/[role]-agent/`); they MUST NOT overwrite Spec Kit files
- **FR-018**: Studio agents are NOT bound by Spec Kit gates, since they cannot write to Spec Kit-managed files
- **FR-019**: When a studio agent needs something in the Spec Kit-managed realm, it MUST propose the file to the user for addition via `/speckit-specify` rather than writing it directly
- **FR-020**: A project vision document MUST be created by the user before the agent team; studio agents MUST be able to critique the vision, including vagueness and contradictions
- **FR-021**: The studio MUST include the roles listed under Key Entities; it MUST NOT include developer or QA roles — code needs are proposed to the user via Spec Kit
- **FR-022**: Studio agents (including the AI director) MUST use the same AI provider and model as the Vibe CLI (Mistral)

### Key Entities

- **Game Concept**: Represents a user's game idea, comprising six design parameters (map, art style, initial world, camera settings, movement, game system)
- **AI Director**: The evaluating agent that provides feedback on game concepts
- **Studio Agents**: The director plus the specialist roles: Writer, Combat System Designer, Game Feel Specialist (non-combat interaction naturalness), UX Designer, Art Director with sub-roles (Character Design Artist, Map Designer, Concept Artist), Environmental Design Specialist (map feeling and player interaction), and Environmental Storytelling Specialist (story inter-woven with map elements). All are read-only with respect to Spec Kit files and bound by the project constitution
- **Project Vision**: The user-authored statement of the project's intended direction; created before the agent team and open to critique by studio agents. Planned location: `docs/vision.md`
- **Research Context**: Historical research documents and concept starters that provide background context without authoritative weight
- **Evaluation Feedback**: Structured response from the AI director containing assessments and suggestions for each design parameter

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can submit a complete game concept (all six parameters) and receive evaluation feedback in under 2 minutes
- **SC-002**: AI director provides feedback covering all six design dimensions (map, art style, initial world, camera settings, movement, game system) for every submitted concept
- **SC-003**: Historical research documents are accessible to the AI director and can be referenced during evaluation, with clear non-authoritative labeling
- **SC-004**: Users can complete at least 5 iterative refinement cycles (submit, receive feedback, modify, resubmit) in a single session
- **SC-005**: When user direction conflicts with past research, the AI director explicitly defers to the user's direction in 100% of cases
- **SC-006**: The MVP demonstrates value by producing actionable, specific feedback on game design concepts rather than generic responses
- **SC-007**: When a submitted concept contains contradictory parameters or incomplete/vague descriptions, the AI director's feedback explicitly identifies each issue

## Assumptions

- Users have access to the project's existing research documents in `docs/concepts/`
- Studio agents operate outside Spec Kit's write and gate rulings: they can read but never write specs, source code, or Spec Kit files, are not bound by Spec Kit gates, and remain bound by the project constitution (FR-015 through FR-018)
- The project vision does not exist yet; the user will create `docs/vision.md` before implementation begins. FR-009, FR-012, and FR-020 depend on it and are blocked until it exists
- Agent output write regions are per-role subdirectories under `docs/` and `images/` (e.g., `docs/writer-agent/`, `images/concept-artist-agent/`)
- "Minimal viable product" means a functional prototype that demonstrates the core evaluate-and-refine loop, not a production-scale multi-agent system
- The six design parameters (map, art style, initial world, camera settings, movement, game system) are sufficient for a meaningful MVP; additional parameters can be added later
- Past research includes files in `docs/concepts/` which are explicitly non-authoritative per the project constitution
- The AI director does not need to generate code or assets — it evaluates design concepts only

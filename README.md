# Browser 3D Action-Adventure — Tools & Dependency Inventory

Inventory of every tool, library, and piece of hardware required by the
upcoming implementation stages of `specs/001-3d-adv-game` (slice 1: launch +
basic-attack encounter), compiled from `tasks.md` (T001–T040), `plan.md`,
`research.md`, `contracts/`, `quickstart.md`, `.specify/memory/constitution.md`,
and `docs/security/asvs-l1.md`.

**Status: nothing is installed yet.** This list is the input for a follow-up
session that will research the best way to install each item.

## Authoritative source for tooling versions

Per the constitution's Single Source of Truth principle (Principle II,
`.specify/memory/constitution.md`), **this README is the authoritative home
for the current version of all tooling** — Node.js, npm packages, browsers,
browser flags, and hardware targets. Agents MUST look up current tool
versions here, not in feature documents; feature documents reference this
file instead of restating versions.

- When a tool version changes (e.g. the three.js pin is chosen at T002, or
  Node.js is upgraded), update this file in the same change.
- Exception: point-in-time records — `tasks.md`, assessment records under
  `.specify/assessments/`, and completed checklists — may snapshot tool
  versions as they stood when written; they are not synced to this file.

---

## 1. Runtime & package manager

| Tool | Requirement | Needed by |
|------|-------------|-----------|
| Node.js | 20+ (tooling runtime) | All stages; quickstart §1 |
| npm | Bundled with Node.js; package install & scripts | T002–T004, all test/build tasks |

## 2. Language & build tooling (npm dev dependencies)

| Tool | Requirement | Needed by |
|------|-------------|-----------|
| TypeScript | Strict mode, ES2022 target; `tsconfig.json` | T002; constitution quality gate (clean static type check, T038) |
| Vite | Dev server + production build; `vite.config.ts` | T002; quickstart §2 (`dev`/`build`/`preview`) |

## 3. Runtime libraries (npm dependencies)

| Library | Requirement | Needed by |
|---------|-------------|-----------|
| three.js | r18x line (decision: research.md R1); **exact pin recorded in this row and in `package.json` at T002** — this README is the authoritative home for the current pin; uses `WebGPURenderer` + TSL node materials; MIT license | T002, T016, T018, T028 |

Browser-native APIs used **without any npm dependency** (no install needed,
but require a supporting browser): WebGPU (`navigator.gpu`), W3C Gamepad API,
WebAudio API, User-Agent Client Hints (`navigator.userAgentData`).

## 4. Testing tools (npm dev dependencies)

| Tool | Requirement | Needed by |
|------|-------------|-----------|
| Vitest | Unit-test runner; `vitest.config.ts`; `npm run test:unit` | T003, T006, T009, T011, T019–T022, T029, T032, T039, T040 |
| Playwright | E2E runner (Chromium channel); `playwright.config.ts`; `npm run test:e2e` | T004, T012, T013 |
| Playwright Chromium browser | Downloaded via Playwright (`npx playwright install chromium`) | T004, T012, T013 |
| Chromium GPU flags | `--enable-gpu --use-angle=vulkan --enable-unsafe-webgpu --ignore-gpu-blocklist` for headless WebGPU e2e (research.md R4) | T004, T012, T013 |
| xvfb | Possibly required for headless WebGPU on Linux (research.md R4: "may also need") | T004, T012, T013 (conditional) |

## 5. Browsers & hardware (manual validation — not npm-installable)

| Item | Requirement | Needed by |
|------|-------------|-----------|
| Linux PC | Target platform (spec FR-001) | All validation |
| Chromium-based browser with WebGPU | Primary validation browser; optional Vulkan flags `--enable-vulkan --default-angle-vulkan --vulkan-from-angle` if WebGPU is unavailable/slow (quickstart §1) | V1–V5, T034, T036 |
| Firefox on Linux + Chromium on Windows | Unsupported-platform message checks (V2) | T036 (manual) |
| Xbox controller | Only input device this slice; W3C `standard` mapping | V3–V4, T036 (manual) |
| Reference hardware: Intel Iris Xe integrated graphics | SC-002 target: 45 fps at 720p, AA off (spec FR-005) | T034, T036 (performance evidence) |

## 6. Security & quality tooling

| Tool | Requirement | Needed by |
|------|-------------|-----------|
| `npm audit` | Dependency vulnerability scanning, run on every push and weekly (asvs-l1.md §6) | T035, continuous |
| Dependabot | Dependency alerts (GitHub), same policy as `npm audit` | T035, continuous |
| Static type check | `tsc` clean — constitution Development Workflow quality gate | T038 |
| Linter with a no-`eval` rule | ASVS 1.3.2 requires "lint + review"; **specific linter not yet chosen/pinned in plan.md** | T035, T038 |
| git | Commits after each task or logical group (tasks.md Notes) | All stages (repo already initialized) |

## 7. Deferred to pre-release (NOT needed for implementation stages)

Listed for completeness; out of scope for the next stages:

- Self-hosted static server with TLS 1.2/1.3, HSTS, no CORS headers (asvs-l1.md §3.2)
- Publicly trusted TLS certificate (e.g. Let's Encrypt)
- External TLS scan (e.g. SSL Labs) — asvs-l1.md §7

## 8. Install-script test tooling (specs/002-one-shot-install)

One-time **manual** installs — deliberately **not** installed by `install.sh`:
the feature's tests must run (test-first, constitution Principle III) before
the script exists, so the script cannot be what installs its own test tools
(chicken-and-egg in task ordering; decision recorded in
`specs/002-one-shot-install/research.md` R6 and `plan.md`).

| Tool | Requirement | Needed by |
|------|-------------|-----------|
| shellcheck | Lint test over `install.sh` + `scripts/lib/*.sh` (002 research R6) | 002 test tasks; 002 quickstart §0 |
| bats-core | Unit-test runner for the 002 bats tests, installers mocked (002 research R6) | 002 test tasks; 002 quickstart §0 |

- shellcheck: `sudo apt install shellcheck`
- bats-core (user-local, no sudo): `git clone https://github.com/bats-core/bats-core.git ~/.bats-core && ~/.bats-core/install.sh ~/.local`

Version pins for both tools are recorded in this section when adopted — this
README is the authoritative home per constitution Principle II. When the 002
install-manifest block is created (002 implementation, research R2), both items
are `installable: false` → classification `manual-only`: the script reports
them as remaining manual work (spec FR-009), it does not install them.

Presence and correct configuration of both tools are assumed
developer-verified and are not covered by project tests (documented exception:
`specs/002-one-shot-install/plan.md`, Constitution Check §III).

---

## Install status

| Category | Status |
|----------|--------|
| Node.js / npm | ❌ Not installed in current environment |
| npm dependencies (three.js, TypeScript, Vite, Vitest, Playwright) | ❌ No `package.json` yet (created at T002) |
| Playwright Chromium + GPU flags / xvfb | ❌ Not installed |
| 002 test tooling (shellcheck, bats-core) | ➖ Manual one-time install — see §8 |
| Browsers / controller / reference hardware | ➖ Physical/manual items — availability depends on the validation machine |
| git | ✅ Repository already initialized |

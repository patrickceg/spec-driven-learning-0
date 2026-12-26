# Browser 3D Action-Adventure — Tools & Dependency Inventory

Inventory of every tool, library, and piece of hardware required by
`specs/001-3d-adv-game` (slice 1: launch + basic-attack encounter, implemented
2026-12-26), compiled from `plan.md`, `research.md`, `contracts/`,
`quickstart.md`, `.specify/memory/constitution.md`, and `docs/security/asvs-l1.md`.

**Status: slice 1 is implemented and playable** — the install workflow below
was completed for the current implementation.

---

## Run & Validate (slice 1)

The full validation procedure and its scenarios are owned by
[`specs/001-3d-adv-game/quickstart.md`](specs/001-3d-adv-game/quickstart.md)
(§2 run, §3 automated tests, §4 scenarios V1–V5, §5 performance); the
commands are restated here for convenience.

```bash
npm install        # install dependencies (three.js, vite, vitest, playwright)
npm run dev        # start the Vite dev server; open the printed URL in Chromium on Linux
npm run build      # production static build (typecheck + vite build; output: dist/)
npm run preview    # serve the production build locally

npm run typecheck   # tsc --noEmit
npm run test:unit   # Vitest: combat math, state machines, deadzone/mapping, telemetry
npm run test:e2e    # Playwright (Chromium + GPU flags): launch, unsupported message, encounter, overlay
```

Play notes for manual validation (quickstart §4 scenarios V3–V5): connect an
Xbox controller and press any button on it — Chromium only exposes a gamepad
after that first press. Toggle the telemetry overlay with **F3** or
**LS+RS clicked together** while playing. If WebGPU is unavailable or slow,
launch Chromium with the Vulkan flags in section 5 below.

---

## Prerequisites

Before running `./install.sh`, ensure:

- **Ubuntu 26.04 LTS** — the script hard-gates on this OS/version and exits
  non-zero on anything else (FR-005)
- **sudo access** — required for `apt` and `snap` package installs
- **Internet connection** — for downloading packages and the Node.js tarball
- **git** — assumed pre-installed (the script warns if missing)

If any of these are not met, the script will exit with a clear error message
before installing anything.

---

## Manual Installation Steps

The following items cannot be automated in `install.sh` and require manual
intervention:

### Install-script test tooling (shellcheck + bats-core)

These are **one-time manual installs** — deliberately **not** installed by
`install.sh`. The feature's tests must run (test-first, constitution
Principle III) before the script exists, so the script cannot install its own
test tools (a chicken-and-egg constraint).

| Tool | Install command |
|------|-----------------|
| shellcheck | `sudo apt install shellcheck` |
| bats-core | `git clone https://github.com/bats-core/bats-core.git ~/.bats-core && ~/.bats-core/install.sh ~/.local` |

### Hardware & physical items

| Item | Notes |
|------|-------|
| Linux PC (target platform) | Required for all validation |
| Xbox controller | W3C Gamepad API `standard` mapping; connect via USB/Bluetooth |
| Reference GPU: Intel Iris Xe | Performance target: 45 fps at 720p, AA off (SC-002) |
| Firefox on Linux | For unsupported-platform message checks (manual) |
| Chromium on Windows | For unsupported-platform message checks (manual) |

### GUI applications requiring license acceptance

None currently — all scriptable dependencies use official, open-source
channels (Ubuntu apt, Canonical snap store, nodejs.org, npm).

---

## Quick Start: One-Shot Install Script

Once the prerequisites and manual steps above are addressed, run the install
script from the repo root:

```bash
./install.sh
```

The script is **idempotent** — run it as many times as needed. It installs all
system-level dependencies not managed by npm (Node.js runtime, Vulkan/WebGPU
stack, xvfb, Chromium, Playwright Chromium) with per-dependency verification
and aggregated reporting. It exits non-zero if any required dependency fails.

---

## 1. Runtime & package manager

| Tool | Requirement | Purpose |
|------|-------------|-----------|
| Node.js | 20+ (tooling runtime) | All stages; quickstart §1 |
| npm | Bundled with Node.js; package install & scripts | Dependency installation and all dev/build/test scripts |

## 2. Language & build tooling (npm dev dependencies)

| Tool | Requirement | Purpose |
|------|-------------|-----------|
| TypeScript | Strict mode, ES2022 target; `tsconfig.json` | Build-time type checking; constitution quality gate: clean static type check before merge |
| Vite | Dev server + production build; `vite.config.ts` | Dev server with HMR and production static build (quickstart §2: `dev`/`build`/`preview`) |

## 3. Runtime libraries (npm dependencies)

| Library | Requirement | Purpose |
|---------|-------------|-----------|
| three.js | r18x line (decision: research.md R1); exact pin authored in `package.json` + lock file — referenced from here, not restated; uses `WebGPURenderer` + TSL node materials; MIT license | Rendering: `WebGPURenderer` setup, placeholder arena, player and enemy geometry |

Browser-native APIs used **without any npm dependency** (no install needed,
but require a supporting browser): WebGPU (`navigator.gpu`), W3C Gamepad API,
WebAudio API, User-Agent Client Hints (`navigator.userAgentData`).

## 4. Testing tools (npm dev dependencies)

| Tool | Requirement | Purpose |
|------|-------------|-----------|
| Vitest | Unit-test runner; `vitest.config.ts`; `npm run test:unit` | Unit tests for pure game logic: hit detection, damage, state machines, input mapping/deadzone, telemetry math |
| Playwright | E2E runner (Chromium channel); `playwright.config.ts`; `npm run test:e2e` | End-to-end smoke tests: launch flow, unsupported-platform message, interactive smoke |
| Playwright Chromium browser | Downloaded via Playwright (`npx playwright install chromium`) | Browser for the e2e smoke tests (headless WebGPU) |
| Chromium GPU flags | `--enable-gpu --use-angle=vulkan --enable-unsafe-webgpu --ignore-gpu-blocklist` for headless WebGPU e2e (research.md R4) | Enable headless WebGPU for the e2e smoke tests |
| xvfb | Possibly required for headless WebGPU on Linux (research.md R4: "may also need") | Virtual framebuffer for headless WebGPU on Linux; conditional |

## 5. Browsers & hardware (manual validation — not npm-installable)

| Item | Requirement | Purpose |
|------|-------------|-----------|
| Linux PC | Target platform (spec FR-001) | All validation |
| Chromium-based browser with WebGPU | Primary validation browser; optional Vulkan flags `--enable-vulkan --default-angle-vulkan --vulkan-from-angle` if WebGPU is unavailable/slow (quickstart §1) | Quickstart scenarios V1–V5 and the SC-002 performance session (quickstart §5) |
| Firefox on Linux + Chromium on Windows | Unsupported-platform message checks (V2) | Manual unsupported-platform message checks (quickstart V2) |
| Xbox controller | Only input device this slice; W3C `standard` mapping | Manual controller validation (quickstart V3–V4) |
| Reference hardware: Intel Iris Xe integrated graphics | SC-002 target: 45 fps at 720p, AA off (spec FR-005) | Manual SC-002 performance validation; evidence record under `docs/performance/` (quickstart §5) |

## 6. Security & quality tooling

| Tool | Requirement | Purpose |
|------|-------------|-----------|
| `npm audit` | Dependency vulnerability scanning, run on every push and weekly (asvs-l1.md §6) | Keep the dependency tree free of known vulnerabilities |
| Dependabot | Dependency alerts (GitHub), same policy as `npm audit` — **not yet configured** (no `.github/dependabot.yml` exists) | Automated alerts for vulnerable dependencies, once configured |
| Static type check | `tsc` clean — constitution Development Workflow quality gate | Constitution quality gate before merge: clean static type check |
| Linter with a no-`eval` rule | ASVS 1.3.2 requires "lint + review"; **specific linter not yet chosen/pinned in plan.md** | Enforce ASVS 1.3.2 (no `eval`/`new Function`) via lint + review |
| git | Commits after each logical unit of work | All stages (repo already initialized) |

## 7. Deferred to pre-release (NOT needed for implementation stages)

Listed for completeness; out of scope for the next stages:

- Self-hosted static server with TLS 1.2/1.3, HSTS, no CORS headers (asvs-l1.md §3.2)
- Publicly trusted TLS certificate (e.g. Let's Encrypt)
- External TLS scan (e.g. SSL Labs) — asvs-l1.md §7

---

## Install status

| Category | Status |
|----------|--------|
| One-shot install script (`install.sh`) | ✅ Implemented — run `./install.sh` from repo root |
| Node.js / npm | 📦 Installed by `install.sh` (user-mode, nodejs.org tarball) |
| npm dependencies (three.js, TypeScript, Vite, Vitest, Playwright) | ✅ Present — `package.json` + lock file at repo root (created during project setup; exact pins authored there) |
| Vulkan/WebGPU stack + xvfb | 📦 Installed by `install.sh` (apt) |
| Chromium validation browser | 📦 Installed by `install.sh` (snap) |
| Playwright Chromium browser | 📦 Installed by `install.sh` (via pinned local Playwright) |
| Install-script test tooling (shellcheck, bats-core) | ➖ Manual one-time install — see [Manual Installation Steps](#manual-installation-steps) |
| Browsers / controller / reference hardware | ➖ Physical/manual items — see [Manual Installation Steps](#manual-installation-steps) |
| git | ✅ Repository already initialized |

---

## Post-implementation update plan (completed 2026-12-26, except as noted)

The slice-1 implementation is complete; this inventory was updated so each
dependency links to its authoritative location instead of a prose
description. Done: the status line and Install status table reflect the
implemented state, and npm dependencies reference `package.json` + lock file.
Still future work, applicable only if/when adopted: Dependabot
(`.github/dependabot.yml`) and a pinned linter with a no-`eval` rule.
Original plan, for record:

- **npm dependencies** (three.js, TypeScript, Vite, Vitest, Playwright): link
  to `package.json` + lock file — the authoritative source for exact pins.
- **System-level dependencies** (Node.js, Vulkan/WebGPU stack, xvfb, Chromium,
  Playwright Chromium browser): link to `install.sh` and
  `scripts/installers/*.sh`, which install and verify them.
- **Quality tooling** (`npm audit`, Dependabot, static type check, linter):
  link to the npm scripts in `package.json`, `.github/dependabot.yml`, and
  `docs/security/asvs-l1.md` as each comes into existence.
- **Hardware / manual items** (Xbox controller, reference GPU, Firefox on
  Linux, Chromium on Windows): remain prose — no linkable location exists.
- Refresh the status line at the top and the Install status table to reflect
  the actual installed state, recording measured versions where the
  installers report them.

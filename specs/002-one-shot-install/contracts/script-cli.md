# Contract: `install.sh` CLI

**Feature**: `002-one-shot-install`
**Implements**: spec FR-001–FR-006, FR-009; scenarios in [quickstart.md](./quickstart.md)

## Invocation

```text
./install.sh
```

- No arguments, no options, no environment variables required. (Research R6: no
  override flags — YAGNI.)
- Must be run from the repository root (the script resolves its own directory, so
  invocation via an absolute path also works).
- May prompt for the user's sudo password (apt/snap installs); the spec assumes the
  developer has sudo access and an internet connection.

## Pre-conditions (checked before any install action)

1. **OS gate (FR-005)**: `/etc/os-release` must report `ID=ubuntu` and
   `VERSION_ID=26.04`. Otherwise: print detected ID/VERSION_ID + supported target,
   exit non-zero, install nothing.
2. **Runtime dependencies (FR-009)**: bash, coreutils, `apt`, `sudo`, `curl`,
   `tar` + `xz` (nodejs.org tarball extraction) present.
   Otherwise: print the missing tool(s), exit non-zero, install nothing.
3. **git presence**: `command -v git` (spec assumes git pre-installed; reported like
   any other dependency).

## Behavior

For each registry dependency (data-model.md), in order:

1. `is_installed` → if present, run `verify`; record `skip` (verify ok) or `fail`.
2. If absent: run `install`; then `verify`; record `pass` (both ok) or `fail`.
3. A failure in one dependency MUST NOT abort the run — remaining dependencies are
   still processed (FR-004 aggregated reporting; research R8).

Special steps:

- **Node.js (FR-010)**: the node module installs user-mode — current LTS resolved at
  run time from nodejs.org `dist/index.json`, tarball SHA256-verified against the
  release's `SHASUMS256.txt`, extracted into `$HOME/.local/node-v<version>-linux-x64/`,
  with `node`/`npm`/`npx` symlinked into `$HOME/.local/bin` (no sudo). `install.sh`
  does NOT prepend `$HOME/.local/bin` to its own PATH — the same-run prepend was
  cancelled by owner decision (2026-12-27, UTC; see the research.md R1 cancellation
  note), so later steps in the same run see only what is already on PATH; post-run,
  a new login shell picks up `$HOME/.local/bin` via Ubuntu's default `~/.profile`.
  Skip rule: `node` on PATH with major ≥ the resolved LTS major → skip.
- **Playwright** (research R2): runs `npm ci` first when a `package.json` + lock file
  exist but `node_modules` is absent (delegation to npm; npm remains authoritative
  for code-level deps). Without a `package.json`, the step is skipped with a note.

## Output format (stdout)

```text
== One-Shot Install — Ubuntu 26.04 LTS ==
[skip] Node.js + npm (already present: v22.x)
[pass] Vulkan stack (verified: vulkaninfo lists 1 driver)
[fail] Chromium validation browser (snap install failed: <error tail>)
...
== Summary ==
PASS: Node.js + npm, Vulkan stack, xvfb, Playwright Chromium
SKIP: <none>
FAIL: Chromium validation browser
Manual steps remain — see README.md "Manual installation steps".
```

- One `[pass]` / `[skip]` / `[fail]` line per dependency, in processing order (FR-003).
- A final summary grouping all dependencies by outcome (FR-004).
- A pointer to the README manual-steps section when non-scriptable items exist (FR-007).

## Exit codes

| Code | Meaning |
|---|---|
| `0` | Every **required** dependency reached `pass` or `skip` (FR-004) |
| non-zero | OS gate failed, runtime deps unmet, or ≥1 required dependency `fail` |

## Guarantees

- **Idempotent (FR-002)**: any number of runs converge to the same end state; a second
  run reports `skip` for everything already present and exits 0 (SC-002: < 2 minutes).
- **Recoverable**: a re-run after a partial failure re-checks each dependency
  independently and completes what is missing (spec edge case).
- **No untrusted input**: the script processes no user-supplied data; no `eval`, no
  `curl | sh`; downloads only from official channels (plan ASVS checkpoint).

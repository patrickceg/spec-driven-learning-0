# Contract: Installer Module (`scripts/installers/*.sh`)

**Feature**: `002-one-shot-install` | **Date**: 2026-12-26
**Implements**: spec FR-002, FR-003, FR-008; structure per research.md R5; registry
semantics per [data-model.md](./data-model.md)

Every file `scripts/installers/<name>.sh` is a bash module **sourced** by
`install.sh` (not executed). It MUST define exactly this interface:

## Required definitions

```bash
dep_name="Human-readable dependency name"   # used verbatim in all report output
required=true                                # or false (see data-model.md)

is_installed() { ... }   # return 0 if already present, non-zero otherwise
install()       { ... }   # perform installation; return non-zero on failure
verify()        { ... }   # real post-install check; return 0 only if it works
```

## Rules

1. **Idempotency (FR-002)**: `is_installed` MUST be a cheap, read-only check
   (`command -v`, `dpkg -s`, `snap list`, version query). `install` MUST be safe to
   run only when `is_installed` fails — `install.sh` guarantees this ordering, and
   modules MUST NOT install unconditionally at source time.
2. **Verification (FR-003)**: `verify` MUST exercise the dependency (e.g.
   `node --version`, `vulkaninfo --summary`, `chromium --version`), not merely repeat
   `is_installed`'s file-existence logic.
3. **No side effects at source time**: sourcing the module defines functions and
   variables only; nothing runs until called.
4. **Error reporting**: `install`/`verify` print their error detail to stderr; the
   orchestrator captures it for the `[fail]` line detail (script-cli.md). Modules do
   not print `[pass]`/`[fail]` lines themselves — that is `install.sh`'s job.
5. **Comments (FR-008)**: the module header comment MUST state what the dependency is
   and why the project needs it.
6. **No `eval`, no untrusted input, official sources only** (plan ASVS checkpoint):
   install commands reference fixed package names/URLs from official channels
   (Ubuntu signed apt, Canonical snap store, pinned local `npx`).
7. **Testability (R7)**: all external commands (`apt`, `snap`, `npx`, `curl`,
   `vulkaninfo`, ...) MUST be invoked as plain command names resolvable via `PATH`, so
   bats tests can intercept them with PATH stubs. No absolute paths to
   system binaries inside module logic.

## Provided by `install.sh` (not by modules)

- `check_os_gate` — /etc/os-release parsing, Ubuntu 26.04 gate (FR-005, research R6)
- `record_pass` / `record_skip` / `record_fail` / `print_summary` — result recording
  and aggregated summary (FR-003/FR-004 output format per script-cli.md)
- orchestration, runtime-dep fail-fast (FR-009), exit-code logic

## Example skeleton (illustrative, not normative)

```bash
# <name>.sh — <what it installs> — why the project needs it (FR-008)
dep_name="Example tool"
required=true

is_installed() { command -v example-tool >/dev/null 2>&1; }
install()      { sudo apt-get install -y example-tool; }
verify()       { example-tool --version >/dev/null 2>&1; }
```

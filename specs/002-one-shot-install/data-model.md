# Data Model: One-Shot Install Script

**Feature**: `002-one-shot-install` | **Plan**: [plan.md](./plan.md)

No persistent application data. One entity, from spec.md Key Entities:

- **System Dependency** — name, installation method, verification command.
  Implemented as one sourced module `scripts/installers/<name>.sh` defining
  `dep_name`, `required`, `is_installed`, `install`, `verify` (interface:
  [contracts/installer-module.md](./contracts/installer-module.md)).

Authoritative homes (referenced, not restated):

- Which dependencies the script installs: the installer modules themselves —
  `scripts/installers/*.sh` (one module per dependency); until
  implementation, the intended set is recorded in plan.md Technical Context
- Install methods: [research.md](./research.md) R1–R4
- CLI/output format: [contracts/script-cli.md](./contracts/script-cli.md)

Per-run results (pass/skip/fail per dependency) are printed to stdout only;
no state is persisted (YAGNI, research R8).

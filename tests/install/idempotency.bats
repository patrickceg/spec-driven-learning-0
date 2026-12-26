#!/usr/bin/env bats
# idempotency.bats — Tests for install.sh idempotency (FR-002).
# Verifies check-then-install: present deps are skipped, no install is invoked,
# and partial-failure recovery converges on re-run.

setup() {
  INSTALL_SH="$BATS_TEST_DIRNAME/../../install.sh"
  REAL_BASH="$(command -v bash)"

  STUB_BIN="$BATS_TEST_TMPDIR/stub-bin"
  mkdir -p "$STUB_BIN"
  ln -s "$REAL_BASH" "$STUB_BIN/bash"

  OS_RELEASE_STUB="$BATS_TEST_TMPDIR/os-release"
  cat > "$OS_RELEASE_STUB" <<'EOF'
ID=ubuntu
VERSION_ID="26.04"
EOF

  for cmd in apt sudo curl tar xz git; do
    printf '#!/bin/bash\nexit 0\n' > "$STUB_BIN/$cmd"
    chmod +x "$STUB_BIN/$cmd"
  done

  STUB_INSTALLERS="$BATS_TEST_TMPDIR/installers"
  mkdir -p "$STUB_INSTALLERS"

  # Track install invocations
  INSTALL_LOG="$BATS_TEST_TMPDIR/install.log"
  touch "$INSTALL_LOG"

  export OS_RELEASE_FILE="$OS_RELEASE_STUB"
  export INSTALLERS_DIR="$STUB_INSTALLERS"
  export INSTALL_LOG
}

# Helper: create a stub installer module that logs install invocations
make_module() {
  local name="$1" dep_name="$2" required="$3" installed="$4"
  cat > "$STUB_INSTALLERS/$name.sh" <<EOF
dep_name="$dep_name"
required=$required

is_installed() { return $([ "$installed" = "yes" ] && echo 0 || echo 1); }
install() {
  echo "$dep_name" >> "\$INSTALL_LOG"
  return 0
}
verify() { return 0; }
EOF
}

run_install() {
  run env -i PATH="$STUB_BIN" HOME="$HOME" \
    OS_RELEASE_FILE="$OS_RELEASE_STUB" \
    INSTALLERS_DIR="$STUB_INSTALLERS" \
    INSTALL_LOG="$INSTALL_LOG" \
    "$REAL_BASH" "$INSTALL_SH"
}

@test "FR-002: all deps present → all skip, exit 0, no install invoked" {
  make_module "aaa" "Dep A" "true" "yes"
  make_module "bbb" "Dep B" "true" "yes"

  run_install
  [ "$status" -eq 0 ]
  [[ "$output" == *"[skip] Dep A"* ]]
  [[ "$output" == *"[skip] Dep B"* ]]
  [ ! -s "$INSTALL_LOG" ]
}

@test "FR-002: partial state → missing deps installed, present deps skipped" {
  make_module "aaa" "Dep A" "true" "yes"
  make_module "bbb" "Dep B" "true" "no"

  run_install
  [ "$status" -eq 0 ]
  [[ "$output" == *"[skip] Dep A"* ]]
  [[ "$output" == *"[pass] Dep B"* ]]
  [ "$(cat "$INSTALL_LOG")" = "Dep B" ]
}

@test "FR-002: re-run after install → previously-installed dep now skips" {
  # First run: Dep A not installed → gets installed
  make_module "aaa" "Dep A" "true" "no"
  make_module "bbb" "Dep B" "true" "yes"

  run_install
  [ "$status" -eq 0 ]
  [[ "$output" == *"[pass] Dep A"* ]]
  [[ "$output" == *"[skip] Dep B"* ]]

  # Simulate Dep A now being installed (is_installed returns 0)
  make_module "aaa" "Dep A" "true" "yes"
  : > "$INSTALL_LOG"

  # Second run: Dep A now skips
  run_install
  [ "$status" -eq 0 ]
  [[ "$output" == *"[skip] Dep A"* ]]
  [[ "$output" == *"[skip] Dep B"* ]]
  [ ! -s "$INSTALL_LOG" ]
}

@test "FR-002: repeated runs are stable — all skip on subsequent runs" {
  make_module "aaa" "Dep A" "true" "yes"
  make_module "bbb" "Dep B" "true" "yes"

  # Run 1
  run_install
  [ "$status" -eq 0 ]
  [[ "$output" == *"[skip] Dep A"* ]]
  [[ "$output" == *"[skip] Dep B"* ]]
  [ ! -s "$INSTALL_LOG" ]

  # Run 2 — identical result
  run_install
  [ "$status" -eq 0 ]
  [[ "$output" == *"[skip] Dep A"* ]]
  [[ "$output" == *"[skip] Dep B"* ]]
  [ ! -s "$INSTALL_LOG" ]
}

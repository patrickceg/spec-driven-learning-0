#!/usr/bin/env bats
# failure-reporting.bats — Tests for install.sh reporting framework (FR-003/FR-004).
# Uses stub installer modules generated in $BATS_TEST_TMPDIR.

setup() {
  INSTALL_SH="$BATS_TEST_DIRNAME/../../install.sh"
  REAL_BASH="$(command -v bash)"

  STUB_BIN="$BATS_TEST_TMPDIR/stub-bin"
  mkdir -p "$STUB_BIN"
  ln -s "$REAL_BASH" "$STUB_BIN/bash"

  # Stub os-release (Ubuntu 26.04)
  OS_RELEASE_STUB="$BATS_TEST_TMPDIR/os-release"
  cat > "$OS_RELEASE_STUB" <<'EOF'
ID=ubuntu
VERSION_ID="26.04"
EOF

  # Stub runtime deps
  for cmd in apt sudo curl tar xz git; do
    printf '#!/bin/bash\nexit 0\n' > "$STUB_BIN/$cmd"
    chmod +x "$STUB_BIN/$cmd"
  done

  # Create a stub installers directory
  STUB_INSTALLERS="$BATS_TEST_TMPDIR/installers"
  mkdir -p "$STUB_INSTALLERS"

  export OS_RELEASE_FILE="$OS_RELEASE_STUB"
  export INSTALLERS_DIR="$STUB_INSTALLERS"
}

# Helper: create a stub installer module
make_module() {
  local name="$1" dep_name="$2" required="$3" installed="$4" install_fails="$5"
  cat > "$STUB_INSTALLERS/$name.sh" <<EOF
dep_name="$dep_name"
required=$required

is_installed() { return $([ "$installed" = "yes" ] && echo 0 || echo 1); }
install() {
  $([ "$install_fails" = "yes" ] && echo "return 1" || echo "return 0")
}
verify() { return 0; }
EOF
}

run_install() {
  run env -i PATH="$STUB_BIN" HOME="$HOME" \
    OS_RELEASE_FILE="$OS_RELEASE_STUB" \
    INSTALLERS_DIR="$STUB_INSTALLERS" \
    "$REAL_BASH" "$INSTALL_SH"
}

@test "FR-003: per-dependency [pass] lines in processing order" {
  make_module "aaa" "Dep A" "true" "no" "no"
  make_module "bbb" "Dep B" "true" "no" "no"

  run_install
  [ "$status" -eq 0 ]
  [[ "$output" == *"[pass] Dep A"* ]]
  [[ "$output" == *"[pass] Dep B"* ]]
  # Check order: Dep A should appear before Dep B
  [[ "$output" =~ \[pass\]\ Dep\ A.*\[pass\]\ Dep\ B ]] || \
  [[ "$output" =~ \[pass\]\ Dep\ A[\s\S]*\[pass\]\ Dep\ B ]]
}

@test "FR-003: [skip] lines for already-installed dependencies" {
  make_module "aaa" "Dep A" "true" "yes" "no"
  make_module "bbb" "Dep B" "true" "no" "no"

  run_install
  [ "$status" -eq 0 ]
  [[ "$output" == *"[skip] Dep A"* ]]
  [[ "$output" == *"[pass] Dep B"* ]]
}

@test "FR-004: [fail] line and non-zero exit on required failure" {
  make_module "aaa" "Dep A" "true" "no" "yes"
  make_module "bbb" "Dep B" "true" "no" "no"

  run_install
  [ "$status" -ne 0 ]
  [[ "$output" == *"[fail] Dep A"* ]]
  [[ "$output" == *"[pass] Dep B"* ]]
}

@test "FR-004: continue-past-failure — later deps still processed after a failure" {
  make_module "aaa" "Dep A" "true" "no" "yes"
  make_module "bbb" "Dep B" "true" "no" "no"
  make_module "ccc" "Dep C" "true" "no" "no"

  run_install
  [ "$status" -ne 0 ]
  [[ "$output" == *"[fail] Dep A"* ]]
  [[ "$output" == *"[pass] Dep B"* ]]
  [[ "$output" == *"[pass] Dep C"* ]]
}

@test "FR-004: summary groups by outcome" {
  make_module "aaa" "Dep A" "true" "yes" "no"
  make_module "bbb" "Dep B" "true" "no" "no"
  make_module "ccc" "Dep C" "true" "no" "yes"

  run_install
  [ "$status" -ne 0 ]
  [[ "$output" == *"== Summary =="* ]]
  [[ "$output" == *"PASS:"* ]] && [[ "$output" == *"Dep B"* ]]
  [[ "$output" == *"SKIP:"* ]] && [[ "$output" == *"Dep A"* ]]
  [[ "$output" == *"FAIL:"* ]] && [[ "$output" == *"Dep C"* ]]
}

@test "FR-004: optional dependency failure does not cause non-zero exit" {
  make_module "aaa" "Dep A" "true" "no" "no"
  make_module "bbb" "Dep B" "false" "no" "yes"

  run_install
  [ "$status" -eq 0 ]
  [[ "$output" == *"[pass] Dep A"* ]]
  [[ "$output" == *"[fail] Dep B"* ]]
}

@test "FR-004: exit 0 when all required deps pass or skip" {
  make_module "aaa" "Dep A" "true" "yes" "no"
  make_module "bbb" "Dep B" "true" "no" "no"

  run_install
  [ "$status" -eq 0 ]
  [[ "$output" == *"[skip] Dep A"* ]]
  [[ "$output" == *"[pass] Dep B"* ]]
}

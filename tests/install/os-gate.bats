#!/usr/bin/env bats
# os-gate.bats — Tests for install.sh OS gate (FR-005), runtime-dep fail-fast (FR-009), and git presence check.
# Tests use PATH stubs and an OS_RELEASE_FILE override to simulate different environments.

setup() {
  # Resolve install.sh path relative to this test file (tests/install/ -> repo root)
  INSTALL_SH="$BATS_TEST_DIRNAME/../../install.sh"
  REAL_BASH="$(command -v bash)"

  # Create a stub bin directory for PATH interception
  STUB_BIN="$BATS_TEST_TMPDIR/stub-bin"
  mkdir -p "$STUB_BIN"

  # Symlink real bash into stub bin so `command -v bash` succeeds
  ln -s "$REAL_BASH" "$STUB_BIN/bash"

  # Create a stub os-release file (defaults to Ubuntu 26.04)
  OS_RELEASE_STUB="$BATS_TEST_TMPDIR/os-release"
  cat > "$OS_RELEASE_STUB" <<'EOF'
NAME="Ubuntu"
VERSION="26.04 LTS (Resolute)"
ID=ubuntu
VERSION_ID="26.04"
EOF

  # Create stub commands that the script checks for (all present by default).
  for cmd in apt sudo curl tar xz git; do
    cat > "$STUB_BIN/$cmd" <<'EOF'
#!/bin/bash
exit 0
EOF
    chmod +x "$STUB_BIN/$cmd"
  done

  export OS_RELEASE_FILE="$OS_RELEASE_STUB"
}

# Run install.sh with a restricted PATH containing only stub commands.
# This ensures `command -v` inside install.sh only sees our stubs.
run_install() {
  run env -i PATH="$STUB_BIN" HOME="$HOME" OS_RELEASE_FILE="$OS_RELEASE_FILE" "$REAL_BASH" "$INSTALL_SH"
}

@test "OS gate: non-Ubuntu ID exits non-zero with clear message" {
  cat > "$OS_RELEASE_STUB" <<'EOF'
NAME="Fedora"
ID=fedora
VERSION_ID="40"
EOF

  run_install
  [ "$status" -ne 0 ]
  [[ "$output" == *"fedora"* ]] || [[ "$output" == *"Fedora"* ]]
  [[ "$output" == *"Ubuntu 26.04"* ]] || [[ "$output" == *"26.04"* ]]
}

@test "OS gate: wrong Ubuntu version exits non-zero with clear message" {
  cat > "$OS_RELEASE_STUB" <<'EOF'
NAME="Ubuntu"
ID=ubuntu
VERSION_ID="24.04"
EOF

  run_install
  [ "$status" -ne 0 ]
  [[ "$output" == *"24.04"* ]]
  [[ "$output" == *"26.04"* ]]
}

@test "OS gate: Ubuntu 26.04 proceeds past OS check" {
  run_install
  # Should NOT be an OS-gate failure
  [[ "$output" != *"not supported"* ]] && [[ "$output" != *"Unsupported OS"* ]] && [[ "$output" != *"detected ID"* ]] && [[ "$output" != *"Unsupported Ubuntu version"* ]]
}

@test "FR-009: missing curl runtime dep exits non-zero before install" {
  rm -f "$STUB_BIN/curl"

  run_install
  [ "$status" -ne 0 ]
  [[ "$output" == *"curl"* ]]
}

@test "FR-009: missing apt runtime dep exits non-zero before install" {
  rm -f "$STUB_BIN/apt"

  run_install
  [ "$status" -ne 0 ]
  [[ "$output" == *"apt"* ]]
}

@test "FR-009: missing sudo runtime dep exits non-zero before install" {
  rm -f "$STUB_BIN/sudo"

  run_install
  [ "$status" -ne 0 ]
  [[ "$output" == *"sudo"* ]]
}

@test "git presence: missing git is reported" {
  rm -f "$STUB_BIN/git"

  run_install
  [[ "$output" == *"git"* ]]
}

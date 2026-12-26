#!/usr/bin/env bats
# installers.bats — Tests for individual installer modules in scripts/installers/.
# Each module is tested in isolation with PATH stubs and a stubbed $HOME.
# Uses full system PATH with stub bin prepended so standard utilities (cat, grep, etc.)
# remain available while key commands (curl, tar, node, etc.) are intercepted.

setup() {
  REAL_BASH="$(command -v bash)"
  MODULE_DIR="$BATS_TEST_DIRNAME/../../scripts/installers"

  STUB_BIN="$BATS_TEST_TMPDIR/stub-bin"
  mkdir -p "$STUB_BIN"

  # Stub $HOME
  STUB_HOME="$BATS_TEST_TMPDIR/home"
  mkdir -p "$STUB_HOME/.local/bin"

  # Stub curl log
  curl_log="$BATS_TEST_TMPDIR/curl.log"
  touch "$curl_log"

  # Build PATH: stub bin first, then system dirs
  TEST_PATH="$STUB_BIN:/usr/local/bin:/usr/bin:/bin"
}

# =============================================================================
# Node.js module (FR-010)
# =============================================================================

setup_node_stubs() {
  # Stub curl — extracts URL from args (the arg starting with http)
  cat > "$STUB_BIN/curl" <<'EOF'
#!/bin/bash
url=""
out=""
prev=""
for arg in "$@"; do
  if [[ "$arg" == http* ]]; then url="$arg"; fi
  if [[ "$prev" == "-o" ]]; then out="$arg"; fi
  prev="$arg"
done
echo "$url" >> "$CURL_LOG"
case "$url" in
  *"dist/index.json"*)
    cat <<'JSON'
[
  {"version":"v22.14.0","lts":"Jod","date":"2025-01-01"},
  {"version":"v23.0.0","lts":false,"date":"2025-01-01"},
  {"version":"v22.13.0","lts":"Jod","date":"2024-12-01"}
]
JSON
    ;;
  *"SHASUMS256.txt"*)
    cat <<'SUMS'
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa  node-v22.14.0-linux-x64.tar.xz
bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb  node-v22.13.0-linux-x64.tar.xz
SUMS
    ;;
  *"node-v22.14.0-linux-x64.tar.xz"*)
    if [[ -n "$out" ]]; then
      echo "FAKE_TARBALL_CONTENT" > "$out"
    else
      echo "FAKE_TARBALL_CONTENT"
    fi
    ;;
  *)
    echo "ERROR: unexpected URL: $url" >&2
    exit 1
    ;;
esac
EOF
  chmod +x "$STUB_BIN/curl"

  # Stub sha256sum — returns the expected hash for the fake tarball
  cat > "$STUB_BIN/sha256sum" <<'EOF'
#!/bin/bash
echo "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa  -"
EOF
  chmod +x "$STUB_BIN/sha256sum"

  # Stub tar — creates the extraction directory structure
  cat > "$STUB_BIN/tar" <<'EOF'
#!/bin/bash
target=""
while [[ $# -gt 0 ]]; do
  case "$1" in
    -C) shift; target="$1" ;;
  esac
  shift
done
if [[ -n "$target" ]]; then
  mkdir -p "$target/node-v22.14.0-linux-x64/bin"
  for tool in node npm npx; do
    printf '#!/bin/bash\necho "v22.14.0"\n' > "$target/node-v22.14.0-linux-x64/bin/$tool"
    chmod +x "$target/node-v22.14.0-linux-x64/bin/$tool"
  done
fi
exit 0
EOF
  chmod +x "$STUB_BIN/tar"

  # Stub xz
  cat > "$STUB_BIN/xz" <<'EOF'
#!/bin/bash
exit 0
EOF
  chmod +x "$STUB_BIN/xz"
}

@test "node.sh: defines required interface (dep_name, required, is_installed, install, verify)" {
  run env -i PATH="$TEST_PATH" HOME="$STUB_HOME" \
    "$REAL_BASH" -c "source '$MODULE_DIR/node.sh'; echo \"dep_name=\$dep_name\"; echo \"required=\$required\"; type is_installed >/dev/null && echo 'is_installed: ok'; type install >/dev/null && echo 'install: ok'; type verify >/dev/null && echo 'verify: ok'"
  [ "$status" -eq 0 ]
  [[ "$output" == *"dep_name="* ]]
  [[ "$output" == *"required=true"* ]]
  [[ "$output" == *"is_installed: ok"* ]]
  [[ "$output" == *"install: ok"* ]]
  [[ "$output" == *"verify: ok"* ]]
}

@test "node.sh: is_installed returns non-zero when node not on PATH" {
  run env -i PATH="$TEST_PATH" HOME="$STUB_HOME" \
    "$REAL_BASH" -c "source '$MODULE_DIR/node.sh'; is_installed"
  [ "$status" -ne 0 ]
}

@test "node.sh: is_installed returns 0 when node with sufficient major version on PATH" {
  setup_node_stubs

  cat > "$STUB_BIN/node" <<'EOF'
#!/bin/bash
echo "v22.14.0"
EOF
  chmod +x "$STUB_BIN/node"

  run env -i PATH="$TEST_PATH" HOME="$STUB_HOME" \
    CURL_LOG="$curl_log" \
    "$REAL_BASH" -c "source '$MODULE_DIR/node.sh'; is_installed"
  [ "$status" -eq 0 ]
}

@test "node.sh: install resolves LTS, downloads, verifies SHA256, extracts, symlinks" {
  setup_node_stubs

  run env -i PATH="$TEST_PATH" HOME="$STUB_HOME" \
    CURL_LOG="$curl_log" \
    "$REAL_BASH" -c "source '$MODULE_DIR/node.sh'; install"
  [ "$status" -eq 0 ]

  # Check that curl was called for index.json, SHASUMS256.txt, and the tarball
  [[ "$(cat "$curl_log")" == *"dist/index.json"* ]]
  [[ "$(cat "$curl_log")" == *"SHASUMS256.txt"* ]]
  [[ "$(cat "$curl_log")" == *"node-v22.14.0-linux-x64.tar.xz"* ]]

  # Check extraction directory was created
  [ -d "$STUB_HOME/.local/node-v22.14.0-linux-x64" ]

  # Check symlinks were created
  [ -L "$STUB_HOME/.local/bin/node" ]
  [ -L "$STUB_HOME/.local/bin/npm" ]
  [ -L "$STUB_HOME/.local/bin/npx" ]
}

@test "node.sh: install fails on SHA256 checksum mismatch" {
  setup_node_stubs

  # Override sha256sum to return wrong hash
  cat > "$STUB_BIN/sha256sum" <<'EOF'
#!/bin/bash
echo "cccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc  -"
EOF
  chmod +x "$STUB_BIN/sha256sum"

  run env -i PATH="$TEST_PATH" HOME="$STUB_HOME" \
    CURL_LOG="$curl_log" \
    "$REAL_BASH" -c "source '$MODULE_DIR/node.sh'; install"
  [ "$status" -ne 0 ]
}

@test "node.sh: install does not invoke sudo" {
  setup_node_stubs

  sudo_log="$BATS_TEST_TMPDIR/sudo.log"
  cat > "$STUB_BIN/sudo" <<EOF
#!/bin/bash
echo "sudo called: \$@" >> "$sudo_log"
exit 0
EOF
  chmod +x "$STUB_BIN/sudo"

  run env -i PATH="$TEST_PATH" HOME="$STUB_HOME" \
    CURL_LOG="$curl_log" \
    "$REAL_BASH" -c "source '$MODULE_DIR/node.sh'; install"
  [ "$status" -eq 0 ]

  [ ! -s "$sudo_log" ]
}

@test "node.sh: verify returns 0 when node works" {
  setup_node_stubs

  # First install
  env -i PATH="$TEST_PATH" HOME="$STUB_HOME" \
    CURL_LOG="$curl_log" \
    "$REAL_BASH" -c "source '$MODULE_DIR/node.sh'; install" >/dev/null 2>&1

  run env -i PATH="$STUB_HOME/.local/bin:$TEST_PATH" HOME="$STUB_HOME" \
    "$REAL_BASH" -c "source '$MODULE_DIR/node.sh'; verify"
  [ "$status" -eq 0 ]
}

@test "node.sh: skip rule — node with major >= LTS major is detected as installed" {
  setup_node_stubs

  cat > "$STUB_BIN/node" <<'EOF'
#!/bin/bash
echo "v22.14.0"
EOF
  chmod +x "$STUB_BIN/node"

  run env -i PATH="$TEST_PATH" HOME="$STUB_HOME" \
    CURL_LOG="$curl_log" \
    "$REAL_BASH" -c "source '$MODULE_DIR/node.sh'; is_installed"
  [ "$status" -eq 0 ]
}

# =============================================================================
# Vulkan stack module
# =============================================================================

setup_vulkan_stubs() {
  # Stub dpkg — reports packages as not installed
  cat > "$STUB_BIN/dpkg" <<'EOF'
#!/bin/bash
# dpkg -s <pkg> → exit 1 (not installed) by default
if [[ "$1" == "-s" ]]; then
  exit 1
fi
exit 0
EOF
  chmod +x "$STUB_BIN/dpkg"

  # Stub apt-get — logs invocation, exits 0
  apt_log="$BATS_TEST_TMPDIR/apt.log"
  cat > "$STUB_BIN/apt-get" <<EOF
#!/bin/bash
echo "\$@" >> "$apt_log"
exit 0
EOF
  chmod +x "$STUB_BIN/apt-get"

  # Stub sudo — passes through to apt-get
  cat > "$STUB_BIN/sudo" <<'EOF'
#!/bin/bash
exec "$@"
EOF
  chmod +x "$STUB_BIN/sudo"

  # Stub vulkaninfo — exits 0 with driver list
  cat > "$STUB_BIN/vulkaninfo" <<'EOF'
#!/bin/bash
if [[ "$1" == "--summary" ]]; then
  echo "Vulkan Driver Summary:"
  echo "  driver: Mesa lavapipe"
  exit 0
fi
exit 1
EOF
  chmod +x "$STUB_BIN/vulkaninfo"
}

@test "vulkan.sh: defines required interface" {
  run env -i PATH="$TEST_PATH" HOME="$STUB_HOME" \
    "$REAL_BASH" -c "source '$MODULE_DIR/vulkan.sh'; echo \"dep_name=\$dep_name\"; echo \"required=\$required\"; type is_installed >/dev/null && echo 'is_installed: ok'; type install >/dev/null && echo 'install: ok'; type verify >/dev/null && echo 'verify: ok'"
  [ "$status" -eq 0 ]
  [[ "$output" == *"dep_name="* ]]
  [[ "$output" == *"required=true"* ]]
  [[ "$output" == *"is_installed: ok"* ]]
  [[ "$output" == *"install: ok"* ]]
  [[ "$output" == *"verify: ok"* ]]
}

@test "vulkan.sh: is_installed returns non-zero when packages not installed" {
  setup_vulkan_stubs
  run env -i PATH="$TEST_PATH" HOME="$STUB_HOME" \
    "$REAL_BASH" -c "source '$MODULE_DIR/vulkan.sh'; is_installed"
  [ "$status" -ne 0 ]
}

@test "vulkan.sh: is_installed returns 0 when all packages installed" {
  setup_vulkan_stubs
  # Override dpkg to report packages as installed
  cat > "$STUB_BIN/dpkg" <<'EOF'
#!/bin/bash
if [[ "$1" == "-s" ]]; then
  exit 0
fi
exit 0
EOF
  chmod +x "$STUB_BIN/dpkg"

  run env -i PATH="$TEST_PATH" HOME="$STUB_HOME" \
    "$REAL_BASH" -c "source '$MODULE_DIR/vulkan.sh'; is_installed"
  [ "$status" -eq 0 ]
}

@test "vulkan.sh: install runs apt-get with correct packages" {
  setup_vulkan_stubs
  apt_log="$BATS_TEST_TMPDIR/apt.log"

  run env -i PATH="$TEST_PATH" HOME="$STUB_HOME" \
    "$REAL_BASH" -c "source '$MODULE_DIR/vulkan.sh'; install"
  [ "$status" -eq 0 ]

  [[ "$(cat "$apt_log")" == *"libvulkan1"* ]]
  [[ "$(cat "$apt_log")" == *"mesa-vulkan-drivers"* ]]
  [[ "$(cat "$apt_log")" == *"vulkan-tools"* ]]
}

@test "vulkan.sh: verify returns 0 when vulkaninfo lists a driver" {
  setup_vulkan_stubs
  run env -i PATH="$TEST_PATH" HOME="$STUB_HOME" \
    "$REAL_BASH" -c "source '$MODULE_DIR/vulkan.sh'; verify"
  [ "$status" -eq 0 ]
}

@test "vulkan.sh: verify returns non-zero when vulkaninfo fails" {
  setup_vulkan_stubs
  # Override vulkaninfo to fail
  cat > "$STUB_BIN/vulkaninfo" <<'EOF'
#!/bin/bash
exit 1
EOF
  chmod +x "$STUB_BIN/vulkaninfo"

  run env -i PATH="$TEST_PATH" HOME="$STUB_HOME" \
    "$REAL_BASH" -c "source '$MODULE_DIR/vulkan.sh'; verify"
  [ "$status" -ne 0 ]
}

# =============================================================================
# xvfb module
# =============================================================================

setup_xvfb_stubs() {
  # Stub dpkg
  cat > "$STUB_BIN/dpkg" <<'EOF'
#!/bin/bash
if [[ "$1" == "-s" ]]; then exit 1; fi
exit 0
EOF
  chmod +x "$STUB_BIN/dpkg"

  # Stub apt-get
  apt_log="$BATS_TEST_TMPDIR/apt.log"
  cat > "$STUB_BIN/apt-get" <<EOF
#!/bin/bash
echo "\$@" >> "$apt_log"
exit 0
EOF
  chmod +x "$STUB_BIN/apt-get"

  # Stub sudo
  cat > "$STUB_BIN/sudo" <<'EOF'
#!/bin/bash
exec "$@"
EOF
  chmod +x "$STUB_BIN/sudo"

  # Stub xvfb-run and Xvfb
  cat > "$STUB_BIN/xvfb-run" <<'EOF'
#!/bin/bash
exit 0
EOF
  chmod +x "$STUB_BIN/xvfb-run"
  cat > "$STUB_BIN/Xvfb" <<'EOF'
#!/bin/bash
exit 0
EOF
  chmod +x "$STUB_BIN/Xvfb"
}

@test "xvfb.sh: defines required interface" {
  run env -i PATH="$TEST_PATH" HOME="$STUB_HOME" \
    "$REAL_BASH" -c "source '$MODULE_DIR/xvfb.sh'; echo \"dep_name=\$dep_name\"; echo \"required=\$required\"; type is_installed >/dev/null && echo 'is_installed: ok'; type install >/dev/null && echo 'install: ok'; type verify >/dev/null && echo 'verify: ok'"
  [ "$status" -eq 0 ]
  [[ "$output" == *"dep_name="* ]]
  [[ "$output" == *"required=true"* ]]
  [[ "$output" == *"is_installed: ok"* ]]
  [[ "$output" == *"install: ok"* ]]
  [[ "$output" == *"verify: ok"* ]]
}

@test "xvfb.sh: is_installed returns non-zero when xvfb-run not on PATH" {
  # Don't create xvfb-run stub
  run env -i PATH="$TEST_PATH" HOME="$STUB_HOME" \
    "$REAL_BASH" -c "source '$MODULE_DIR/xvfb.sh'; is_installed"
  [ "$status" -ne 0 ]
}

@test "xvfb.sh: is_installed returns 0 when xvfb-run on PATH" {
  setup_xvfb_stubs
  run env -i PATH="$TEST_PATH" HOME="$STUB_HOME" \
    "$REAL_BASH" -c "source '$MODULE_DIR/xvfb.sh'; is_installed"
  [ "$status" -eq 0 ]
}

@test "xvfb.sh: install runs apt-get with xvfb and xauth" {
  setup_xvfb_stubs
  # Remove xvfb-run so is_installed would fail (but we call install directly)
  rm -f "$STUB_BIN/xvfb-run"
  apt_log="$BATS_TEST_TMPDIR/apt.log"

  run env -i PATH="$TEST_PATH" HOME="$STUB_HOME" \
    "$REAL_BASH" -c "source '$MODULE_DIR/xvfb.sh'; install"
  [ "$status" -eq 0 ]

  [[ "$(cat "$apt_log")" == *"xvfb"* ]]
  [[ "$(cat "$apt_log")" == *"xauth"* ]]
}

@test "xvfb.sh: verify returns 0 when Xvfb on PATH" {
  setup_xvfb_stubs
  run env -i PATH="$TEST_PATH" HOME="$STUB_HOME" \
    "$REAL_BASH" -c "source '$MODULE_DIR/xvfb.sh'; verify"
  [ "$status" -eq 0 ]
}

# =============================================================================
# Chromium module
# =============================================================================

setup_chromium_stubs() {
  # Stub snap
  snap_log="$BATS_TEST_TMPDIR/snap.log"
  cat > "$STUB_BIN/snap" <<EOF
#!/bin/bash
echo "\$@" >> "$snap_log"
exit 0
EOF
  chmod +x "$STUB_BIN/snap"

  # Stub sudo
  cat > "$STUB_BIN/sudo" <<'EOF'
#!/bin/bash
exec "$@"
EOF
  chmod +x "$STUB_BIN/sudo"

  # Stub chromium
  cat > "$STUB_BIN/chromium" <<'EOF'
#!/bin/bash
if [[ "$1" == "--version" ]]; then
  echo "Chromium 120.0.0"
  exit 0
fi
exit 0
EOF
  chmod +x "$STUB_BIN/chromium"
}

@test "chromium.sh: defines required interface" {
  run env -i PATH="$TEST_PATH" HOME="$STUB_HOME" \
    "$REAL_BASH" -c "source '$MODULE_DIR/chromium.sh'; echo \"dep_name=\$dep_name\"; echo \"required=\$required\"; type is_installed >/dev/null && echo 'is_installed: ok'; type install >/dev/null && echo 'install: ok'; type verify >/dev/null && echo 'verify: ok'"
  [ "$status" -eq 0 ]
  [[ "$output" == *"dep_name="* ]]
  [[ "$output" == *"required=true"* ]]
  [[ "$output" == *"is_installed: ok"* ]]
  [[ "$output" == *"install: ok"* ]]
  [[ "$output" == *"verify: ok"* ]]
}

@test "chromium.sh: is_installed returns non-zero when chromium not on PATH" {
  run env -i PATH="$TEST_PATH" HOME="$STUB_HOME" \
    "$REAL_BASH" -c "source '$MODULE_DIR/chromium.sh'; is_installed"
  [ "$status" -ne 0 ]
}

@test "chromium.sh: is_installed returns 0 when chromium on PATH" {
  setup_chromium_stubs
  run env -i PATH="$TEST_PATH" HOME="$STUB_HOME" \
    "$REAL_BASH" -c "source '$MODULE_DIR/chromium.sh'; is_installed"
  [ "$status" -eq 0 ]
}

@test "chromium.sh: install runs snap install chromium" {
  setup_chromium_stubs
  rm -f "$STUB_BIN/chromium"  # Ensure not installed
  snap_log="$BATS_TEST_TMPDIR/snap.log"

  run env -i PATH="$TEST_PATH" HOME="$STUB_HOME" \
    "$REAL_BASH" -c "source '$MODULE_DIR/chromium.sh'; install"
  [ "$status" -eq 0 ]

  [[ "$(cat "$snap_log")" == *"install chromium"* ]]
}

@test "chromium.sh: verify returns 0 when chromium --version works" {
  setup_chromium_stubs
  run env -i PATH="$TEST_PATH" HOME="$STUB_HOME" \
    "$REAL_BASH" -c "source '$MODULE_DIR/chromium.sh'; verify"
  [ "$status" -eq 0 ]
}

# =============================================================================
# Playwright module
# =============================================================================

setup_playwright_stubs() {
  # Stub npx
  npx_log="$BATS_TEST_TMPDIR/npx.log"
  cat > "$STUB_BIN/npx" <<EOF
#!/bin/bash
echo "\$@" >> "$npx_log"
exit 0
EOF
  chmod +x "$STUB_BIN/npx"

  # Stub npm
  cat > "$STUB_BIN/npm" <<'EOF'
#!/bin/bash
exit 0
EOF
  chmod +x "$STUB_BIN/npm"
}

@test "playwright.sh: defines required interface" {
  run env -i PATH="$TEST_PATH" HOME="$STUB_HOME" \
    "$REAL_BASH" -c "source '$MODULE_DIR/playwright.sh'; echo \"dep_name=\$dep_name\"; echo \"required=\$required\"; type is_installed >/dev/null && echo 'is_installed: ok'; type install >/dev/null && echo 'install: ok'; type verify >/dev/null && echo 'verify: ok'"
  [ "$status" -eq 0 ]
  [[ "$output" == *"dep_name="* ]]
  [[ "$output" == *"required=true"* ]]
  [[ "$output" == *"is_installed: ok"* ]]
  [[ "$output" == *"install: ok"* ]]
  [[ "$output" == *"verify: ok"* ]]
}

@test "playwright.sh: is_installed returns non-zero when playwright browser not present" {
  run env -i PATH="$TEST_PATH" HOME="$STUB_HOME" \
    "$REAL_BASH" -c "source '$MODULE_DIR/playwright.sh'; is_installed"
  [ "$status" -ne 0 ]
}

@test "playwright.sh: install runs npx playwright install --with-deps chromium" {
  setup_playwright_stubs
  npx_log="$BATS_TEST_TMPDIR/npx.log"

  # Create a minimal package.json in a temp repo root
  FAKE_REPO="$BATS_TEST_TMPDIR/fake-repo"
  mkdir -p "$FAKE_REPO"
  cat > "$FAKE_REPO/package.json" <<'EOF'
{"name":"test","version":"1.0.0"}
EOF
  # Also create a symlinked scripts/installers dir so _REPO_ROOT resolves correctly
  mkdir -p "$FAKE_REPO/scripts"
  ln -s "$MODULE_DIR" "$FAKE_REPO/scripts/installers"

  run env -i PATH="$TEST_PATH" HOME="$STUB_HOME" \
    "$REAL_BASH" -c "source '$FAKE_REPO/scripts/installers/playwright.sh'; install"
  [ "$status" -eq 0 ]

  [[ "$(cat "$npx_log")" == *"playwright install"* ]]
  [[ "$(cat "$npx_log")" == *"--with-deps"* ]]
  [[ "$(cat "$npx_log")" == *"chromium"* ]]
}

@test "playwright.sh: verify returns 0 when npx playwright works" {
  setup_playwright_stubs
  run env -i PATH="$TEST_PATH" HOME="$STUB_HOME" \
    "$REAL_BASH" -c "source '$MODULE_DIR/playwright.sh'; verify"
  [ "$status" -eq 0 ]
}


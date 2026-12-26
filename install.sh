#!/usr/bin/env bash
# install.sh — One-shot install script for project system dependencies.
# Installs all system-level dependencies not managed by npm on Ubuntu 26.04 LTS.
# See specs/002-one-shot-install/ for the full specification.

# Resolve script directory (works when invoked via absolute path too)
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# Allow os-release override for testing (defaults to /etc/os-release)
OS_RELEASE_FILE="${OS_RELEASE_FILE:-/etc/os-release}"

# Allow installers directory override for testing
INSTALLERS_DIR="${INSTALLERS_DIR:-$SCRIPT_DIR/scripts/installers}"

# ---------------------------------------------------------------------------
# Result tracking (FR-003/FR-004)
# ---------------------------------------------------------------------------
declare -a PASS_LIST=()
declare -a SKIP_LIST=()
declare -a FAIL_LIST=()
declare -a FAIL_REQUIRED_LIST=()

record_pass() { PASS_LIST+=("$1"); echo "[pass] $1"; }
record_skip() { SKIP_LIST+=("$1"); echo "[skip] $1"; }
record_fail() {
    FAIL_LIST+=("$1")
    echo "[fail] $1"
    if [[ "$2" == "true" ]]; then
        FAIL_REQUIRED_LIST+=("$1")
    fi
}

print_summary() {
    echo ""
    echo "== Summary =="
    local joined
    joined=$(IFS=", "; echo "${PASS_LIST[*]}")
    echo "PASS: ${joined:-<none>}"
    joined=$(IFS=", "; echo "${SKIP_LIST[*]}")
    echo "SKIP: ${joined:-<none>}"
    joined=$(IFS=", "; echo "${FAIL_LIST[*]}")
    echo "FAIL: ${joined:-<none>}"
    echo "Manual steps remain — see README.md \"Manual installation steps\"."
}

# ---------------------------------------------------------------------------
# OS Gate (FR-005): Must be Ubuntu 26.04 LTS
# ---------------------------------------------------------------------------
check_os_gate() {
    if [[ ! -f "$OS_RELEASE_FILE" ]]; then
        echo "ERROR: Cannot read $OS_RELEASE_FILE — cannot detect OS." >&2
        return 1
    fi

    local os_id="" os_version=""
    while IFS='=' read -r key value; do
        value="${value%\"}"; value="${value#\"}"
        case "$key" in
            ID) os_id="$value" ;;
            VERSION_ID) os_version="$value" ;;
        esac
    done < "$OS_RELEASE_FILE"

    if [[ "$os_id" != "ubuntu" ]]; then
        echo "ERROR: Unsupported OS — detected ID='$os_id'. This script supports Ubuntu 26.04 LTS only." >&2
        return 1
    fi

    if [[ "$os_version" != "26.04" ]]; then
        echo "ERROR: Unsupported Ubuntu version — detected VERSION_ID='$os_version'. This script supports Ubuntu 26.04 LTS only." >&2
        return 1
    fi
    return 0
}

# ---------------------------------------------------------------------------
# Runtime dependency fail-fast (FR-009)
# ---------------------------------------------------------------------------
check_runtime_deps() {
    local missing=()
    local cmd
    for cmd in bash apt sudo curl tar xz; do
        if ! command -v "$cmd" >/dev/null 2>&1; then
            missing+=("$cmd")
        fi
    done
    if [[ ${#missing[@]} -gt 0 ]]; then
        echo "ERROR: Missing required runtime dependencies: ${missing[*]}" >&2
        echo "Please install them and re-run." >&2
        return 1
    fi
    return 0
}

# ---------------------------------------------------------------------------
# Orchestration: source modules, check-then-install, record results
# ---------------------------------------------------------------------------
run_installers() {
    local module_file
    local -a modules=()

    # Discover installer modules
    for module_file in "$INSTALLERS_DIR"/*.sh; do
        [[ -f "$module_file" ]] && modules+=("$module_file")
    done

    if [[ ${#modules[@]} -eq 0 ]]; then
        echo "WARNING: No installer modules found in $INSTALLERS_DIR"
        return 0
    fi

    # Source each module and process its dependency
    for module_file in "${modules[@]}"; do
        # Initialize module contract variables (set by sourced module)
        dep_name=""
        required="false"
        # shellcheck disable=SC1090
        source "$module_file"

        local dep="$dep_name"
        local req="$required"

        # Check-then-install pattern (FR-002)
        if is_installed; then
            if verify; then
                record_skip "$dep"
            else
                record_fail "$dep" "$req"
            fi
        else
            if install && verify; then
                record_pass "$dep"
            else
                record_fail "$dep" "$req"
            fi
        fi
    done
}

# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------
main() {
    echo "== One-Shot Install — Ubuntu 26.04 LTS =="
    echo ""

    if ! check_os_gate; then
        exit 1
    fi

    if ! check_runtime_deps; then
        exit 1
    fi

    if ! command -v git >/dev/null 2>&1; then
        echo "WARNING: git not found on PATH. git is assumed pre-installed."
    fi

    run_installers
    print_summary

    # Exit non-zero if any required dependency failed
    if [[ ${#FAIL_REQUIRED_LIST[@]} -gt 0 ]]; then
        exit 1
    fi
    exit 0
}

main "$@"

#!/usr/bin/env bash
# shellcheck shell=bash
# node.sh — Node.js + npm runtime (FR-010)
# Why: The project requires Node.js 20+ for all tooling (TypeScript, Vite, Vitest, Playwright).
# Installed user-mode from the official nodejs.org prebuilt tarball — no sudo,
# entirely within $HOME. Current LTS is resolved at run time from dist/index.json.
# The tarball is SHA256-verified against the release's SHASUMS256.txt before extraction.

# shellcheck disable=SC2034
dep_name="Node.js + npm"
# shellcheck disable=SC2034
required=true

# Resolve the current LTS version from nodejs.org dist/index.json
# Index is ordered newest-first. Find the first entry where lts is a string (not false).
_resolve_lts() {
    local index_json entries entry version
    index_json=$(curl -fsSL "https://nodejs.org/dist/index.json") || return 1

    # Split JSON array into individual object entries
    entries=$(echo "$index_json" | sed 's/^\[//; s/\]$//' | tr '}' '\n')

    while IFS= read -r entry; do
        # Match entries where lts is a quoted string (not false)
        if [[ "$entry" == *'"lts":"'* ]]; then
            version=$(echo "$entry" | grep -o '"version":"v[0-9.]*"' | head -1 | cut -d'"' -f4)
            if [[ -n "$version" ]]; then
                echo "$version"
                return 0
            fi
        fi
    done <<< "$entries"
    return 1
}

is_installed() {
    # Skip if node on PATH already has major version >= resolved LTS major
    local lts_version lts_major node_version node_major
    lts_version=$(_resolve_lts) || return 1
    lts_major="${lts_version#v}"; lts_major="${lts_major%%.*}"

    if ! command -v node >/dev/null 2>&1; then
        return 1
    fi

    node_version=$(node --version 2>/dev/null) || return 1
    node_major="${node_version#v}"; node_major="${node_major%%.*}"

    [[ "$node_major" -ge "$lts_major" ]]
}

install() {
    local lts_version tarball_url sums_url tarball_file expected_sha actual_sha
    local extract_dir bin_dir

    lts_version=$(_resolve_lts) || { echo "ERROR: Failed to resolve current LTS version" >&2; return 1; }
    [[ -n "$lts_version" ]] || { echo "ERROR: Empty LTS version" >&2; return 1; }

    tarball_url="https://nodejs.org/dist/v${lts_version#v}/node-${lts_version}-linux-x64.tar.xz"
    sums_url="https://nodejs.org/dist/v${lts_version#v}/SHASUMS256.txt"
    tarball_file="$(mktemp)"

    # Download tarball
    curl -fsSL "$tarball_url" -o "$tarball_file" || { echo "ERROR: Failed to download $tarball_url" >&2; rm -f "$tarball_file"; return 1; }

    # Download SHASUMS256.txt and find expected hash
    local sums_content
    sums_content=$(curl -fsSL "$sums_url") || { echo "ERROR: Failed to download $sums_url" >&2; rm -f "$tarball_file"; return 1; }
    expected_sha=$(echo "$sums_content" | grep "node-${lts_version}-linux-x64.tar.xz" | awk '{print $1}')
    [[ -n "$expected_sha" ]] || { echo "ERROR: Hash not found in SHASUMS256.txt" >&2; rm -f "$tarball_file"; return 1; }

    # Verify SHA256
    actual_sha=$(sha256sum "$tarball_file" | awk '{print $1}')
    if [[ "$actual_sha" != "$expected_sha" ]]; then
        echo "ERROR: SHA256 mismatch! Expected $expected_sha, got $actual_sha" >&2
        rm -f "$tarball_file"
        return 1
    fi

    # Extract to $HOME/.local/
    extract_dir="$HOME/.local/node-${lts_version}-linux-x64"
    mkdir -p "$HOME/.local"
    tar -xJf "$tarball_file" -C "$HOME/.local" || { echo "ERROR: Failed to extract tarball" >&2; rm -f "$tarball_file"; return 1; }
    rm -f "$tarball_file"

    # Symlink node/npm/npx into $HOME/.local/bin
    bin_dir="$HOME/.local/bin"
    mkdir -p "$bin_dir"
    for tool in node npm npx; do
        ln -sf "$extract_dir/bin/$tool" "$bin_dir/$tool"
    done

    return 0
}

verify() {
    command -v node >/dev/null 2>&1 && node --version >/dev/null 2>&1
}

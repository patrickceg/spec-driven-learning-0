#!/usr/bin/env bash
# shellcheck shell=bash
# playwright.sh — Playwright Chromium browser + system libs (research R2)
# Why: E2E testing uses Playwright with Chromium and GPU flags for WebGPU
# validation. The browser binary and its system libraries are not npm-managed.
# Uses the project-pinned Playwright from node_modules (lock file authoritative).

# shellcheck disable=SC2034
dep_name="Playwright Chromium"
# shellcheck disable=SC2034
required=true

# Resolve repo root (where package.json lives)
_REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"

is_installed() {
    # Check if Playwright Chromium browser is installed
    # Playwright caches browsers in ~/.cache/ms-playwright
    local dir
    [[ -d "$HOME/.cache/ms-playwright" ]] || return 1
    for dir in "$HOME/.cache/ms-playwright"/chromium*; do
        [[ -d "$dir" ]] && return 0
    done
    return 1
}

install() {
    cd "$_REPO_ROOT" || return 1

    # If package.json + lock file exist but node_modules absent, delegate npm ci
    if [[ -f package.json && -f package-lock.json && ! -d node_modules ]]; then
        npm ci || return 1
    fi

    # Skip with note if no package.json (script run outside project)
    if [[ ! -f package.json ]]; then
        echo "NOTE: No package.json found — skipping Playwright install."
        return 0
    fi

    # Install Playwright Chromium browser + system dependencies
    npx playwright install --with-deps chromium
}

verify() {
    npx playwright --version >/dev/null 2>&1
}

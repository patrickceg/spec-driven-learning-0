#!/usr/bin/env bash
# shellcheck shell=bash
# chromium.sh — Chromium validation browser (research R3)
# Why: Primary manual-validation browser with WebGPU support (README §5).
# Installed via snap from the Canonical snap store — the official path on
# Ubuntu 26.04 (apt chromium-browser is a snap transitional wrapper).

# shellcheck disable=SC2034
dep_name="Chromium validation browser"
# shellcheck disable=SC2034
required=true

is_installed() {
    command -v chromium >/dev/null 2>&1
}

install() {
    # Fail fast if snapd is not available
    if ! command -v snap >/dev/null 2>&1; then
        echo "ERROR: snap not found. Install snapd first: sudo apt install snapd" >&2
        return 1
    fi
    sudo snap install chromium
}

verify() {
    chromium --version >/dev/null 2>&1
}

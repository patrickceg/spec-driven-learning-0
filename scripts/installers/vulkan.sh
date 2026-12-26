#!/usr/bin/env bash
# shellcheck shell=bash
# vulkan.sh — Vulkan/WebGPU stack (research R4)
# Why: Headless WebGPU e2e testing (Playwright Chromium with GPU flags) needs
# Vulkan drivers. Mesa lavapipe provides software Vulkan rendering.
# Installed via apt from the Ubuntu 26.04 signed archive.

# shellcheck disable=SC2034
dep_name="Vulkan/WebGPU stack"
# shellcheck disable=SC2034
required=true

_PACKAGES="libvulkan1 mesa-vulkan-drivers vulkan-tools"

is_installed() {
    local pkg
    for pkg in $_PACKAGES; do
        dpkg -s "$pkg" >/dev/null 2>&1 || return 1
    done
    return 0
}

install() {
    sudo apt-get update -qq
    # shellcheck disable=SC2086
    sudo apt-get install -y $_PACKAGES
}

verify() {
    # vulkaninfo --summary must list at least one driver
    vulkaninfo --summary 2>/dev/null | grep -qi "driver"
}

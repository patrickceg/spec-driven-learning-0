#!/usr/bin/env bash
# shellcheck shell=bash
# xvfb.sh — Virtual framebuffer (xvfb + xauth) (research R4)
# Why: Headless Chromium WebGPU rendering with canvas capture/screenshots
# requires a virtual display. xvfb provides the X server; xauth handles auth.
# Installed via apt from the Ubuntu 26.04 signed archive.

# shellcheck disable=SC2034
dep_name="xvfb (virtual display)"
# shellcheck disable=SC2034
required=true

_PACKAGES="xvfb xauth"

is_installed() {
    command -v xvfb-run >/dev/null 2>&1
}

install() {
    sudo apt-get update -qq
    # shellcheck disable=SC2086
    sudo apt-get install -y $_PACKAGES
}

verify() {
    command -v Xvfb >/dev/null 2>&1
}

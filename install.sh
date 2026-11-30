#!/usr/bin/env bash
set -euo pipefail

plugin_root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd -P)"
install_mode=
force=false
accept_capabilities=false
state_dir="${OPENCLAW_STATE_DIR:-${OPENCLAW_CONFIG_DIR:-}}"

usage() {
    cat <<'USAGE'
Usage: bash install.sh [--local | --global] [--force] [--accept-capabilities] [--openclaw-dir DIR]
  --local             Link the directory that contains this script (default).
  --global            Install a managed copy into the selected OpenClaw profile.
  --force             Confirm the local source and permit replacing an installation.
  --accept-capabilities
                      Accept the plugin capabilities required by OpenClaw.
  --openclaw-dir DIR  Override the OpenClaw state directory for this invocation.
Set TDX_API_KEY in the OpenClaw process environment for online queries.
USAGE
}

while (($#)); do
    case "$1" in
        --local|--global)
            if [[ -n "$install_mode" && "$install_mode" != "$1" ]]; then
                usage >&2
                exit 2
            fi
            install_mode="$1"
            ;;
        --force) force=true ;;
        --accept-capabilities) accept_capabilities=true ;;
        --openclaw-dir)
            if (($# < 2)) || [[ -z "$2" ]]; then
                usage >&2
                exit 2
            fi
            state_dir="$2"
            shift
            ;;
        -h|--help) usage; exit 0 ;;
        *) usage >&2; exit 2 ;;
    esac
    shift
done

if ! command -v node >/dev/null ||
   ! node -e 'const [major, minor] = process.versions.node.split(".").map(Number); process.exit(major > 22 || (major === 22 && minor >= 16) ? 0 : 1)'; then
    echo "Node.js 22.16.0 or later is required." >&2
    exit 1
fi
if ! command -v openclaw >/dev/null; then
    echo "Install the OpenClaw CLI and add it to PATH." >&2
    exit 1
fi

if [[ ! -f "$plugin_root/node_modules/@sinclair/typebox/package.json" ]]; then
    npm --prefix "$plugin_root" install --omit=dev --ignore-scripts --no-package-lock
fi

if [[ -n "$state_dir" ]]; then
    export OPENCLAW_STATE_DIR="$state_dir"
fi
args=(plugins install)
if [[ "$install_mode" != --global ]]; then
    args+=(--link)
fi
if "$force"; then
    args+=(--force)
fi
if "$accept_capabilities"; then
    args+=(--accept-capabilities)
fi
exec openclaw "${args[@]}" "$plugin_root"

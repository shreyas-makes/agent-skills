#!/bin/sh
set -eu

REPO="${CONTEXT7_CLI_REPO:-}"

if command -v c7 >/dev/null 2>&1; then
  exec c7 "$@"
fi

if [ -n "$REPO" ] && [ -x "$REPO/c7" ]; then
  exec "$REPO/c7" "$@"
fi

if [ -n "$REPO" ] && command -v bun >/dev/null 2>&1 && [ -f "$REPO/src/index.ts" ]; then
  exec bun "$REPO/src/index.ts" "$@"
fi

echo "context7 wrapper error: could not find c7 on PATH, and CONTEXT7_CLI_REPO is not set to a runnable context7-cli checkout" >&2
exit 1

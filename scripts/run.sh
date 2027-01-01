#!/usr/bin/env bash
# run.sh <case_name> [app_dir]
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
rm -rf "${UD:=/tmp/deskud}"
if [ -n "${SEED:-}" ]; then
  mkdir -p "$UD"
  cp "$SEED"/* "$UD/"
fi
env -u NODE_OPTIONS \
  UD="$UD" \
  APPDIR="${2:-$ROOT/app}" \
  CASE="$ROOT/tests/manual/electron/$1.js" \
  timeout "${TMO:-120}" xvfb-run -a -s "-screen 0 3500x1400x24" \
  "$ROOT/tool/node_modules/electron/dist/electron" --no-sandbox ${GL:---disable-gpu --disable-gpu-compositing} \
  "$ROOT/tests/manual/electron/tm.js" 2>&1 | grep -v "ERROR:\|dbus\|WARNING:" | cut -c1-700

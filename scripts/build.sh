#!/usr/bin/env bash
# 从 src/ 生成 app/，并做语法检查
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PYTHON="${PYTHON:-python3}"

(cd "$ROOT/src" && "$PYTHON" gen_main.py && "$PYTHON" build.py)
node --check "$ROOT/app/main.js"
node --check "$ROOT/app/world-sim.js"
node --check "$ROOT/app/world-view.js"
node --check "$ROOT/app/panel.js"
node --check "$ROOT/app/table.js"
echo "Build OK"

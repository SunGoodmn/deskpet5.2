#!/usr/bin/env bash
# 打包：Mac（arm64）和 Windows（x64）。用法：./pack.sh [mac|win]
# 可选环境变量：EZ=/path/to/electron-zips（离线缓存目录）
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

./scripts/build.sh
V="$(node -p "require('./app/package.json').version")"
ELECTRON_VER="$(node -p "require('./tool/package.json').dependencies.electron.replace(/^[^\d]*/, '')")"
PACKAGER="$ROOT/tool/node_modules/.bin/electron-packager"

EXTRA_ARGS=()
if [ -n "${EZ:-}" ] && [ -d "$EZ" ]; then
  EXTRA_ARGS+=("--electron-zip-dir=$EZ")
fi

if [ "${1:-all}" != "win" ]; then
  "$PACKAGER" app DeskPet5 \
    --electron-version="$ELECTRON_VER" \
    --app-version="$V" \
    --out=out \
    --asar \
    --overwrite \
    --platform=darwin \
    --arch=arm64 \
    --icon=assets/icons/icon.icns \
    --app-bundle-id=local.deskpet5 \
    --extend-info=assets/macos/Info.extra.xml \
    "${EXTRA_ARGS[@]}"

  APP_DIR="out/DeskPet5-darwin-arm64"
  if [ -x "tool/rc/rcodesign" ]; then
    tool/rc/rcodesign sign "$APP_DIR/DeskPet5.app" >/dev/null 2>&1 || true
  elif command -v codesign >/dev/null 2>&1; then
    codesign --force --deep --sign - "$APP_DIR/DeskPet5.app" >/dev/null 2>&1 || true
  fi
  rm -f "out/DeskPet5-$V-mac-arm64.zip"
  (cd "$APP_DIR" && zip -qry "../DeskPet5-$V-mac-arm64.zip" DeskPet5.app)
fi

if [ "${1:-all}" != "mac" ]; then
  "$PACKAGER" app DeskPet5 \
    --electron-version="$ELECTRON_VER" \
    --app-version="$V" \
    --out=out \
    --asar \
    --overwrite \
    --platform=win32 \
    --arch=x64 \
    --icon=assets/icons/icon.ico \
    "${EXTRA_ARGS[@]}"

  rm -f "out/DeskPet5-$V-win-x64.zip"
  (cd out && zip -qr "DeskPet5-$V-win-x64.zip" DeskPet5-win32-x64)
fi

ls -la out/*.zip

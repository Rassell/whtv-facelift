#!/usr/bin/env bash
# Rebuilds the extension and creates the store-ready zip:
#   dist/whtv-facelift-extension-<version>.zip  (manifest.json at zip root)
set -euo pipefail
cd "$(dirname "$0")/.."

node build.mjs

VERSION=$(python3 - <<'PY'
import json
print(json.load(open('extension/manifest.json'))['version'])
PY
)

OUT="dist/whtv-facelift-extension-${VERSION}.zip"
rm -f "$OUT"
(cd extension && zip -qr "../${OUT}" manifest.json content.js icons -x "*.DS_Store" "__MACOSX/*")
echo "built ${OUT} ($(du -h "$OUT" | cut -f1))"
unzip -l "$OUT"

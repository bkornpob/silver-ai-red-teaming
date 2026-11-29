#!/usr/bin/env bash
# Build the SILVER AI Red Teaming & Security Engineering static portal into ./docs
# Usage: ./build.sh   (or override CZONE path: CZONE=/path/to/C-ZONE ./build.sh)
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
CZONE="${CZONE:-$HOME/C-ZONE}"

if [ ! -x "$CZONE/czone" ]; then
  echo "ERROR: C-ZONE CLI not found at $CZONE/czone"
  echo "Set CZONE=/path/to/C-ZONE and retry."
  exit 1
fi

echo "=== 1. Validate source div-slots ==="
( cd "$CZONE" && ./czone portal-validate --root "$ROOT" --levels 10 )

echo "=== 2. Render static GitHub Pages site into docs/ ==="
( cd "$CZONE" && ./czone portal-render --root "$ROOT" --out docs --title "SILVER AI Red Teaming & Security Engineering" )

echo "=== DONE: Open docs/index.html via local HTTP server or deploy GitHub Pages from /docs ==="

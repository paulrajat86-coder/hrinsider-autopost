#!/bin/bash
# Push only content/<date>/ media to an orphan branch media/<date> and print its commit SHA.
# Why: jsDelivr refuses (403) files from a repo snapshot larger than 50 MB, so each day gets its own small snapshot.
# Usage: scripts/publish_media.sh 2026-12-18   -> prints SHA to pass to scripts/schedule_plan.py
set -euo pipefail
DATE="$1"; ROOT="$(cd "$(dirname "$0")/.." && pwd)"; SRC="$ROOT/content/$DATE"
TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT
mkdir -p "$TMP/content/$DATE"
cp "$SRC"/*.jpg "$SRC"/*.mp4 "$SRC"/manifest.json "$TMP/content/$DATE/"
cd "$TMP"; git init -q; git checkout -q -b "media/$DATE"
git add -A; git -c user.name="HR Insider bot" -c user.email="bot@users.noreply.github.com" commit -qm "media $DATE"
URL="$(git -C "$ROOT" remote get-url origin)"
for i in 1 2 3 4; do git push -q -f "$URL" "media/$DATE" && break; sleep $((i*2)); done
git rev-parse HEAD

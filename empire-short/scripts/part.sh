#!/usr/bin/env bash
# Render one part of a composition in a fresh cloud session (split rendering, one part per session).
# usage: scripts/part.sh <CompositionId> <from-to frames, inclusive> <out.mp4>
# e.g.   scripts/part.sh OrthoReel 0-899 renders/ortho/part1.mp4
set -euo pipefail
cd "$(dirname "$0")/.."
[ -d node_modules/remotion ] || npm ci --no-audit --no-fund
mkdir -p "$(dirname "$3")"
COMP="$1" node scripts/render.mjs "$3" "$2" 1 1
ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames -of csv=p=0 "$3"

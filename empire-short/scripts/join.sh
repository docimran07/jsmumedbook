#!/usr/bin/env bash
# Join rendered parts (same codec settings, each starts on a keyframe) without re-encoding, then add the mix.
# usage: scripts/join.sh <out_final.mp4> <mix.wav> <part1.mp4> <part2.mp4> ...
set -euo pipefail
out="$1"; mix="$2"; shift 2
list=$(mktemp); for p in "$@"; do echo "file '$(realpath "$p")'" >> "$list"; done
ffmpeg -y -v error -f concat -safe 0 -i "$list" -i "$mix" -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -movflags +faststart -shortest "$out"
rm -f "$list"
ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames,duration -of compact "$out"

# re-render frame ranges and splice them into out/video.mp4 -> out/video2.mp4 (frame-exact, re-encoded once)
set -e
cd "$(dirname "$0")/.."
RANGES="$*"
for r in $RANGES; do node scripts/render.mjs out/patch_$r.mp4 $r 1 1 > out/patch_$r.log 2>&1; done

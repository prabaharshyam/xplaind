#!/usr/bin/env bash
# Renders reels and covers from the Remotion bundle in two lanes of one Chromium tab each.
# --concurrency above 1 drops stage frames on a 4-core machine (see qc.py), so each lane is
# single-tab and two lanes run side by side.
#
#   marketing/reels/s1/render.sh 1 2 3 ...      (bundle first: cd studio && npx remotion bundle src/index.ts --out-dir=build)
#
# Writes $BUILD/xs1/NN/reel.mp4 and cover.png. Re-renders a reel once if qc.py finds flicker, and
# re-encodes it if it is 20 MiB or more.
set -u
HERE="$(cd "$(dirname "$0")" && pwd)"
STUDIO="$HERE/../studio"
OUT="${BUILD:-/home/user/reels-build}/xs1"
CHROME="${CHROME:-/opt/pw-browsers/chromium}"
cd "$STUDIO" || exit 1

one() {
  local n; n=$(printf %02d "$1")
  local props="public/props/s1-$n.json" dir="$OUT/$n"
  mkdir -p "$dir"
  for attempt in 1 2; do
    npx remotion render build Reel2 "$dir/reel.mp4" --props="$props" --browser-executable="$CHROME" --codec=h264 --concurrency=1 --log=error >/dev/null 2>&1
    if [ "$(stat -c %s "$dir/reel.mp4")" -ge 20971520 ]; then
      ffmpeg -hide_banner -loglevel error -y -i "$dir/reel.mp4" -c:v libx264 -crf 23 -preset slow -pix_fmt yuv420p -c:a copy -movflags +faststart "$dir/reel-small.mp4" && mv "$dir/reel-small.mp4" "$dir/reel.mp4"
    fi
    python3 "$HERE/qc.py" "$dir/reel.mp4" "$props" && break
  done
  python3 -c "
import json,sys; p=json.load(open('$props'))
json.dump({'day': p['day'], 'hook': p['hook'], 'title': p['title'], 'pillar': p['pillar'], 'promise': p['promise'], 'chapters': p['chapters']}, open('$dir/cover-props.json','w'))"
  npx remotion still build Cover2 "$dir/cover.png" --props="$dir/cover-props.json" --browser-executable="$CHROME" --log=error >/dev/null 2>&1
  echo "done $n $(date +%H:%M)"
}

lane() { for n in "$@"; do one "$n"; done; }

args=("$@"); half=$(( (${#args[@]} + 1) / 2 ))
lane "${args[@]:0:$half}" & lane "${args[@]:$half}" & wait

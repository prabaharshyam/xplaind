#!/bin/bash
# VID-1: the YouTube cut of a finished lesson video. The platform cut ends on a 3.5 s "keep going" card; the YouTube
# cut swaps that for the shared spoken end card (rendered once, video/out/youtube/_endcard.mp4), so no lesson is
# rendered twice. Usage: bash scripts/video-youtube.sh what-is-ai [embeddings ...]
set -euo pipefail
cd "$(dirname "$0")/../video/out"
CARD=youtube/_endcard.mp4
for id in "$@"; do
  src="$id-platform.mp4"; dst="youtube/$id.mp4"
  [ -f "$dst" ] && { echo "skip $id"; continue; }
  frames=$(ffprobe -v error -count_frames -select_streams v -show_entries stream=nb_read_frames -of csv=p=0 "$src" | tr -dc 0-9)
  cut=$((frames - 105))   # the platform end card is PLATFORM_END = 3.5 s at 30 fps
  secs=$(python3 -c "print($cut/30)")
  nice -n 10 ffmpeg -loglevel error -y -i "$src" -i "$CARD" -filter_complex \
    "[0:v]trim=end_frame=$cut,setpts=PTS-STARTPTS[v0];[0:a]atrim=end=$secs,asetpts=PTS-STARTPTS[a0];[v0][1:v]concat=n=2:v=1:a=0[v];[a0][1:a]acrossfade=d=0.3[a]" \
    -map "[v]" -map "[a]" -c:v libx264 -crf 18 -preset veryfast -pix_fmt yuv420p -r 30 -c:a aac -b:a 192k -movflags +faststart "$dst.tmp.mp4"
  mv "$dst.tmp.mp4" "$dst"
  echo "done $id"
done

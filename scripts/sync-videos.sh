#!/bin/bash
# VID-1: download the finished Xplaind explainer videos into a folder on your Mac, named by lesson title.
# Skips videos you already have, so run it whenever you like:
#   curl -fsSL https://github.com/prabaharshyam/xplaind/releases/download/explainer-videos/sync-videos.sh | bash
set -euo pipefail
DEST="${XPLAIND_VIDEOS:-$HOME/Desktop/Xplaind/lessons videos}"
BASE="https://github.com/prabaharshyam/xplaind/releases/download/explainer-videos"
mkdir -p "$DEST"
count=0
while IFS=$'\t' read -r file title; do
  [ -z "$file" ] && continue
  out="$DEST/$title.mp4"
  if [ ! -f "$out" ]; then
    echo "Downloading: $title"
    curl -fsSL -o "$out.part" "$BASE/$file" && mv "$out.part" "$out"
    count=$((count + 1))
  fi
done < <(curl -fsSL "$BASE/videos.tsv")
echo "Done: $count new video(s) in $DEST"

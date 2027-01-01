#!/bin/bash
# make.sh <lesson> <out folder>: renders one lesson to <lesson>.mp4 with captions beside it. Pieces that would look the same as last time are not drawn again.
cd "$(dirname "$0")"; L=$1; O=$2; PY="${PY:-/tmp/ml/bin/python}"; W=/tmp/render/$L; mkdir -p "$W" "$O"
# work from a copy, so that editing the drawings during a render can't mix two versions in one film
R="$(cd ../../../.. && pwd)"; S="$W/src/docs/plans/long-lesson"; rm -rf "$W/src"; mkdir -p "$S/lessons" "$W/src/public/brand"; cp -r . "$S/engine"; cp -r "../lessons/$L" "$S/lessons/"; cp "$R/public/brand/xplaind-wordmark.png" "$W/src/public/brand/"; cd "$S/engine"; export FILM_LESSON="$S/lessons/$L"
$PY film.py still 1 "$W/warm.png" 2>/dev/null; K=$($PY film.py pieces 2>/dev/null)
seq 0 $((K-1)) | xargs -P 4 -I{} $PY film.py piece {} "$W" 2>/dev/null
for i in $(seq 0 $((K-1))); do echo "file '$W/$(printf %02d $i).mp4'"; done > "$W/list.txt"
$PY sound.py "$W/sound.wav" 2>/dev/null && $PY captions.py "$O/$L.vtt" && ffmpeg -y -loglevel error -f concat -safe 0 -i "$W/list.txt" -i "$W/sound.wav" -c:v copy -c:a aac -b:a 160k -movflags +faststart -shortest "$W/done.mp4" && mv "$W/done.mp4" "$O/$L.mp4"  # appears only when it is whole
ffprobe -v error -show_entries format=duration,size -of csv=p=0 "$O/$L.mp4"

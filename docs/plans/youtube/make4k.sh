#!/bin/bash
# make4k.sh <lesson> <folder with the lesson's own recordings> <out.mp4>: the film that make.sh has just made, drawn again in real 4K (3840x2160).
# Everything is drawn at that size, nothing is enlarged. Sound, timing, captions and description are those of the 1080p film. Run make.sh first; FILM_VOICE holds the intro, outro and opening.
# A piece that is already drawn is kept, so a stopped run goes on where it was. Empty /tmp/yt4k/<lesson> after changing a drawing.
set -e; cd "$(dirname "$0")"; export YT_LESSON=$1 YT_SCALE=2; PY="${PY:-/tmp/ml/bin/python}"; V=$2; O=$3; A=/tmp/yt/$1; W=/tmp/yt4k/$1; C=/tmp/yt4k/card; N=${N:-60}; mkdir -p "$W" "$C"
L="$YT_ENGINE/../lessons/$1"; cp "$A/at.txt" "$A/plan.json" "$W/"
[ -e "$C/done" ] || { YT_SIDE=front $PY yt.py subpictures "$C" 2>/dev/null; touch "$C/done"; }; ln -sf "$C"/sub-*.png "$W/"
les() { FILM_LESSON="$L" FILM_VOICE="$V" $PY lesson.py "$@" 2>>"$W/errors.txt"; }; side() { [ -e "$W/$1-$2.ok" ] || { YT_SIDE=$1 $PY yt.py piece $2 4 "$W" 2>/dev/null && touch "$W/$1-$2.ok"; }; }; one() { if [ "$1" = lesson ]; then f=$(printf %02d $2); [ -e "$W/lesson-$f.mp4" ] || les piece $2 $N "$W"; else side $1 $2; fi; }
les grid "$W"; export YT_GRID=$(cat "$W/grid.txt") L V W N PY; export -f les side one
( for s in front back; do for i in 0 1 2 3; do echo "$s $i"; done; done; for i in $(seq 0 $((N-1))); do echo "lesson $i"; done ) | xargs -P 4 -L 1 bash -c 'one $0 $1'
( for i in 0 1 2 3; do echo "file '$W/front-$i.mp4'"; done; for i in $(seq 0 $((N-1))); do printf "file '$W/lesson-%02d.mp4'\n" $i; done; for i in 0 1 2 3; do echo "file '$W/back-$i.mp4'"; done ) > "$W/list.txt"
ffmpeg -y -loglevel error -f concat -safe 0 -i "$W/list.txt" -i "$A/all.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -movflags +faststart "$W/done.mp4"; mv "$W/done.mp4" "$O"
ffprobe -v error -show_entries stream=width,height,nb_frames:format=duration,size -of compact "$O"

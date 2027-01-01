#!/bin/bash
# make.sh <lesson> <lesson film> <lesson captions> <out folder> [seconds into the lesson for the Subscribe card; default: "subscribe_at" in meta.json, else chosen by join.py]
# Draws the opening, intro and outro, lays the Subscribe card over the lesson, and joins everything into one file with its captions.
# The lesson's pictures are copied, not encoded again, except for the few seconds under the card and the last ones before the outro.
set -e; cd "$(dirname "$0")"; export YT_LESSON=$1; F=$2; V=$3; O=$4; PY="${PY:-/tmp/ml/bin/python}"; AT=${5:-$($PY -c "import json; print(json.load(open('lessons/$1/meta.json')).get('subscribe_at', ''))")}; W=/tmp/yt/$1; rm -rf "$W"; mkdir -p "$W" "$O"
$PY join.py plan "$F" "$V" "$W" $AT
export YT_GRID=$(cat "$W/grid.txt")
( for s in front back; do for i in 0 1 2 3; do echo "$s piece $i 4 $W"; done; done; echo "front subscribe $F $(cat "$W/at.txt") $W" ) | xargs -P 4 -L 1 bash -c 'YT_SIDE=$0 '"$PY"' yt.py "$@" 2>/dev/null'
YT_SIDE=front $PY yt.py sound "$W/front.wav" 2>/dev/null & YT_SIDE=back $PY yt.py sound "$W/back.wav" 2>/dev/null & wait
for s in front back; do YT_SIDE=$s $PY yt.py captions "$W/$s.vtt" 2>/dev/null; done
$PY join.py join "$F" "$V" "$W" "$O/$1.mp4"
$PY describe.py "$1" "$O/$1.mp4" "$V" "$W"

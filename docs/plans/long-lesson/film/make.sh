#!/bin/bash
# Renders the whole lesson: pictures on four cores, then the sound. Usage: make.sh <python> <out.mp4>
cd "$(dirname "$0")"; PY=$1; OUT=$2; W=/tmp/work; mkdir -p $W
N=$($PY -c "import timeline as t; print(int(t.TOTAL*30))"); K=16; rm -f $W/part-*.mp4
seq 0 $((K-1)) | xargs -P 4 -I{} bash -c "$PY film.py chunk \$(( {} * $N / $K )) \$(( ({} + 1) * $N / $K )) $W/part-\$(printf %02d {}).mp4 2>/dev/null"
for f in $W/part-*.mp4; do echo "file '$f'"; done > $W/list.txt
$PY sound.py $W/sound.wav && ffmpeg -y -loglevel error -f concat -safe 0 -i $W/list.txt -i $W/sound.wav -c:v copy -c:a aac -b:a 160k -movflags +faststart -shortest "$OUT"
ffprobe -v error -show_entries format=duration,size -of csv=p=0 "$OUT"

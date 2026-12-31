#!/bin/bash
# sheets cut from a finished film: fsheets.sh lesson step offset  (49 pictures a sheet)
L=$1; ST=$2; O=$3; f=/tmp/out/$L.mp4; D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $f); rm -f /tmp/s/F-$L-*.png
SP=$(python3 -c "print($ST*49)"); n=$(python3 -c "import math;print(math.ceil(($D-$O)/$SP))")
for k in $(seq 0 $((n-1))); do echo $k; done | xargs -P 2 -I{} bash -c "ffmpeg -v error -y -threads 2 -skip_frame default -ss \$(python3 -c 'print($O+{}*$SP)') -t $SP -i $f -vf 'fps=1/$ST,scale=384:-1,tile=7x7' -frames:v 1 /tmp/s/F-$L-{}.png"
ls /tmp/s/F-$L-*

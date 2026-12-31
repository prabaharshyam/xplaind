#!/bin/bash
# all measurements of one finished film
L=$1; f=/tmp/out/$L.mp4
( timeout 280 /tmp/ml/bin/python "$(dirname "$0")/finished.py" $f $L 2>&1 | grep -v rawvideo | cut -c1-300 ) &
( timeout 280 /tmp/ml/bin/python "$(dirname "$0")/blank.py" $f 2>&1 | grep -v rawvideo | cut -c1-500 ) &
( ffmpeg -hide_banner -nostats -i $f -vn -af ebur128=peak=true -f null - 2>&1 | tail -14 | grep "I:\|Peak:\|LRA:" | tr -s ' \n' ' '; echo ) &
wait
/tmp/ml/bin/python - "$L" <<'P'
import re,sys
t=open(f'/tmp/out/{sys.argv[1]}.vtt').read(); c=re.findall(r'(\d+):(\d+):([\d.]+) --> (\d+):(\d+):([\d.]+)\n(.+)',t)
s=[(int(a)*3600+int(b)*60+float(d),int(e)*3600+int(g)*60+float(h),x) for a,b,d,e,g,h,x in c]
print('captions',len(s),'overlaps',sum(s[i][1]>s[i+1][0]+.001 for i in range(len(s)-1)),'last ends',s[-1][1],'longest',max(len(x[2]) for x in s))
P

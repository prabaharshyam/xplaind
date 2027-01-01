#!/bin/bash
# walk.sh <lesson> <out prefix> <from> <to> <step>: the film as sheets of 24 pictures, four at once
cd "$(dirname "$0")"; L=$1; O=$2; ./try.sh "$L" still 1 /tmp/cam-warm.png 2>/dev/null
python3 -c "
a,b,s=map(float,('$3','$4','$5')); i=0
while a<b: print('$O-%02d.png'%i,*[round(a+s*k,2) for k in range(24) if a+s*k<b]); a+=24*s; i+=1" | xargs -P ${JOBS:-4} -L 1 ./try.sh "$L" at 2> >(grep Error >&2)

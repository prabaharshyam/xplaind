#!/bin/bash
# check.sh <lesson>: the layout and stillness check, in four parts at once
cd "$(dirname "$0")"; N=$(./try.sh "$1" info 2>/dev/null | cut -d' ' -f1); ./try.sh "$1" still 1 /tmp/cam-warm.png 2>/dev/null; for i in 0 1 2 3; do ./try.sh "$1" check .4 $(python3 -c "print($N*$i/4)") $(python3 -c "print($N*($i+1)/4)") 2>/dev/null > /tmp/check-$1-$i & done; wait; cat /tmp/check-$1-[0-3]

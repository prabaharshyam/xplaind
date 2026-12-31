#!/bin/bash
# sheets.sh <lesson> <out prefix> <parts> [<parts> ...]: contact sheets, in parallel. STEP=seconds between frames (default: end of each clip)
cd "$(dirname "$0")"; L=$1; O=$2; shift 2; ./try.sh "$L" still 1 /tmp/cam-warm.png 2>/dev/null; for p in "$@"; do ./try.sh "$L" sheet "$p" "$O-$p.png" $STEP 2>/dev/null & done; wait

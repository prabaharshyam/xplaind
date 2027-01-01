#!/bin/bash
# The balloon, the sieve and the script of the lesson, for real. Run as root on a test machine: it makes a 50 MB box in memory and takes it away again.
D=$(mktemp -d); mount -t tmpfs -o size=50m tmpfs "$D"
(exec 3>"$D/app.log"; head -c 40M /dev/zero >&3; sleep 4) & sleep 1
echo "full:"; df -h "$D" | tail -1; rm "$D/app.log"; echo "deleted:"; df -h "$D" | tail -1; du -sh "$D" | cut -f1
wait; echo "the program has ended:"; df -h "$D" | tail -1; umount "$D"; rmdir "$D"
L=$(printf '2026-12-04 13:38:%s\n' '03 ERROR Timeout' '09 ERROR Timeout' '10 ERROR Disk full' '15 ERROR Timeout')
echo "$L" | sort | uniq -c; echo "--- time cut off"; echo "$L" | cut -d' ' -f3- | sort | uniq -c | sort -rn
bash -c 'set -e; backup() { return 1; }; backup && echo "backup done"; echo "line two still runs"'

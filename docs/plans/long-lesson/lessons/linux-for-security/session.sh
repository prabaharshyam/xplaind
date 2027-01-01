#!/bin/bash
# A harmless stand-in for the miner (a loop that runs 12 seconds) and the locked key file, in a folder of its own. Run as root on a test machine.
D=$(mktemp -d); cp /usr/bin/python3 /tmp/kworkerd
(setpriv --reuid=33 --regid=33 --clear-groups /tmp/kworkerd -c "
import time
t = time.time()
while time.time() - t < 12: pass" &); sleep 5
ps -eo user,pid,pcpu,args --sort=-pcpu | head -3 | cut -c1-90; ps -eo user,pid,args | grep '\[kworker' | head -2
chmod 755 $D; cd $D; echo 'DB_KEY=not-a-real-key' > keys.env; chmod 600 keys.env; ls -l keys.env; setpriv --reuid=33 --regid=33 --clear-groups cat keys.env; chmod 644 keys.env; ls -l keys.env; rm -r $D /tmp/kworkerd

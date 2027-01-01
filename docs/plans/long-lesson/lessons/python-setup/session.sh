#!/bin/sh
# Every message the film shows, for real (Python 3.13 on this computer; the wording of a hint can differ a little in other versions).
D=$(mktemp -d); mkdir $D/first-steps; cd $D; PY=python3
printf 'from datetime import date\n\nname = "Tom"\nprint("Helo, I am", name)\nprint("Today is", date(2027, 1, 4))\n' > first-steps/hello.py
echo "--- wrong folder"; $PY hello.py; cd first-steps; echo "--- right folder"; ls; $PY hello.py; echo "--- saved"; sed -i 's/Helo/Hello/' hello.py; $PY hello.py
echo "--- at the other prompt"; printf 'python hello.py\n' | $PY -i -q 2>&1 | head -6
echo "--- bracket"; sed 's/4))/4)/' hello.py > broken.py; $PY broken.py; echo "--- misspelt"; sed 's/name)/nane)/' hello.py > broken.py; $PY broken.py; echo "--- package"; echo 'import reqests' > p.py; $PY p.py; rm -rf $D

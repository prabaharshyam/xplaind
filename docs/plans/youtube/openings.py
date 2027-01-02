"""Writes lessons/<id>/opening.txt from the list that is recorded: python openings.py <openings-for-recording.txt> <lesson> ... The silence after a question is a little longer."""
import os, re, sys
t = open(sys.argv[1], encoding="utf8").read()
for l in sys.argv[2:]:
    L = re.search(rf"## \d+ {l}\n((?:a\d\d \| .+\n?)+)", t)[1].strip().split("\n"); d = os.path.join(os.path.dirname(os.path.abspath(__file__)), "lessons", l); os.makedirs(d, exist_ok=True)
    open(f"{d}/opening.txt", "w", encoding="utf8").write("".join(f"{x[:3]} {.35 if i == len(L) - 1 else .6 if x.endswith('?') else .4:.2f} | {x[6:]}\n" for i, x in enumerate(L)))

"""Reads captions, and finds where each part of a lesson starts in them."""
import os, re
sec = lambda s: sum(float(x) * 60 ** i for i, x in enumerate(reversed(s.split(":"))))
cl = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
def caps(p): return [(sec(a), sec(b), c.strip()) for a, b, c in re.findall(r"([\d:.]+) --> ([\d:.]+)[^\n]*\n((?:[^\n]+\n?)+)", open(p, encoding="utf8").read())]
def parts(lesson, C):
    """{letter: seconds} for every part of the lesson's script."""
    L = [l.split(" | ", 1) for l in open(os.path.join(os.environ["YT_ENGINE"], "../lessons", lesson, "script.txt"), encoding="utf8") if " | " in l]; out = {}; i = 0
    for a, b in zip([["-"]] + L, L):
        if a[0][0] == b[0][0]: continue
        w = cl(b[1])[:14]; j = next((j for j in range(i, len(C)) if cl("".join(c[2] for c in C[j:j + 3])).startswith(w)), None)
        if j is not None: out[b[0][0]] = C[j][0]; i = j + 1
    return out

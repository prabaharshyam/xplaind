"""Every number in the What is AI video, worked out from the examples on screen."""
import re
from collections import Counter
JUNK = ["urgent job offer pay today", "free job offer click now", "claim your free prize now", "urgent claim your prize today"]
REAL = ["feel free to call me", "job interview moved to today", "your leave is approved", "call me about the offer letter"]
J, R = Counter(w for m in JUNK for w in set(m.split())), Counter(w for m in REAL for w in set(m.split()))
SCORE = {w: J[w] - R[w] for w in {**J, **R}}
add = lambda s: [SCORE.get(w, 0) for w in s.split()]
NOTES = ["Nina is on leave until Friday", "Ravi is on leave until Friday", "Meera is on leave until Monday", "Tom is on site until Friday"]
NEXT = {}
for m in NOTES:
    w = m.split()
    for a, b in zip(w, w[1:]): NEXT.setdefault(a, Counter())[b] += 1
def write(start):
    s = start.split()
    while s[-1] in NEXT: s.append(NEXT[s[-1]].most_common(1)[0][0])
    return " ".join(s)
if __name__ == "__main__":
    print("rule 'free' finds", [m for m in JUNK if "free" in m.split()], "and throws out", [m for m in REAL if "free" in m.split()])
    print({w: SCORE[w] for w in ("urgent", "free", "call", "job", "offer", "claim", "now", "to", "feel", "about", "the")})
    for s in ("free job offer claim now", "feel free to call about the job"): print(s, add(s), sum(add(s)))
    side, W = [[1, 5, 9]] * 3, [[-1, 0, 1]] * 3
    print("edge", sum(a * b for r, w in zip(side, W) for a, b in zip(r, w)), "cheek", sum(8 * b for w in W for b in w))
    print({k: dict(v) for k, v in NEXT.items()}); print(write("Tom is"), "| in the notes:", write("Tom is") in NOTES)

"""Recompute every figure used in the batch 11 explainer scripts (VID-1)."""

def h(age, half):
    return 0.5 ** (age / half)

print("== memory-recall-scoring")
mem = {"window": (0.80, 0.5, 10), "upgrade": (0.86, 0.2, 3), "dubai": (0.55, 0.95, 300), "aisle": (0.82, 0.6, 200)}
for half in (30, 180):
    print(half, {k: round(r + i + h(a, half), 2) for k, (r, i, a) in mem.items()})
print("paper half-life hours", round(__import__("math").log(0.5) / __import__("math").log(0.995)))
print("one of top 20 is theirs", round(1 - (1999 / 2000) ** 20, 4))
print("recall", 91 / 140, 113 / 140, 124 / 140)
lo, hi = 0.80, 0.86
print("rescaled", [round((x - lo) / (hi - lo), 2) for x in (0.80, 0.82, 0.86)])

print("== memory-extraction-updates")
print("precision", round(150 / 167, 3), "recall", 150 / 200)
for p in (0.90, 0.98):
    print(p, "wrong of 30", round(30 * (1 - p), 1), "no error", round(p ** 30, 3))
print("wrong changes", 19 + 3, round(22 / 80, 3), "moves", 52 + 19 + 6 + 3)

print("== context-compaction-in-depth")
for r in (0.95, 0.90, 0.80):
    print(r, [round(r ** k, 2) for k in (1, 3, 5, 8)])
print("six constraints, four compactions", round(0.95 ** 24, 3))
for t in (60000, 120000, 180000):
    between = (t - 12000) // 4000
    n = 200 // between
    avg = 12000 + between * 4000 / 2
    print(t, between, n, avg, 200 * avg / 1e6, round(0.95 ** n, 2))
print("summary of summaries", round(0.9 ** 7, 3), "input cut", round(1 - 13.2 / 19.2, 3))

print("== memory-evaluation")
print("success", 142 / 200, 157 / 200, "net", 24 - 9, "paired", round((24 - 9) ** 2 / (24 + 9), 2))
p = 9 / 150
se = (p * (1 - p) / 150) ** 0.5
print("stale", p, "interval", round(p - 1.96 * se, 3), round(p + 1.96 * se, 3))
print("rule of three", 3 / 300, 3 / 3000, "of 40,000", 40000 * 0.01, "abstention", 3 / 40)
print("rerun", (142 + 25 - 2) / 200)

print("== agent-run-statistics")
from math import comb
ps = [0.95] * 30 + [0.5] * 12 + [0.05] * 8
m = sum(ps) / 50
between = sum((p - m) ** 2 for p in ps) / 50  # population variance, as the lesson
within = sum(p * (1 - p) for p in ps) / 50
print("mean", m, "between", round(between, 3), "within", round(within, 3))
for t, r in ((50, 1), (50, 5), (50, 20), (250, 1)):
    se = (between / t + within / (t * r)) ** 0.5
    pooled = (m * (1 - m) / (t * r)) ** 0.5
    print(t, r, "margin", round(196 * se, 1), "pooled", round(196 * pooled, 1))
print("effective n", round(m * (1 - m) / (between / 50 + within / 250)))
print("pass^3", round(sum(p ** 3 for p in ps) / 50, 3), "cube", round(m ** 3, 3))
print("pass@3", round(1 - sum((1 - p) ** 3 for p in ps) / 50, 3), "simple", round(1 - (1 - m) ** 3, 3))
print("4 of 5", 0.8 ** 3, comb(4, 3) / comb(5, 3))

print("== agent-test-environments")
for o in (0.70, 0.50):
    print(o, "true", round((o - 0.10) / (0.95 - 0.10), 3))
print("empty agent", round(11 / 90, 3), "checker", round(29 / 30, 3), round(1 / 30, 3))

print("== failure-attribution")
print("margin at 50%, 20 replays", round(196 * (0.25 / 20) ** 0.5, 1))
print("all points", 16 * 20, "binary", 4 * 20 + 20)
print("causes", [round(n / 120, 3) for n in (46, 31, 18, 25)], "top two", round(77 / 120, 3))

print("== simulated-users-in-depth")
print("invalid counted as failure", 0.80 * (1 - 0.08))
s = (0.88, 0.70, 0.45)
for name, mix in (("cooperative", (0.80, 0.15, 0.05)), ("equal", (1 / 3,) * 3), ("real", (0.55, 0.30, 0.15))):
    print(name, round(sum(w * x for w, x in zip(mix, s)), 4), [round(w * (1 - x) * 100, 2) for w, x in zip(mix, s)])

"""Figures drawn in the batch 7 explainer videos (VID-1), recomputed from the lessons' own examples. Standard library only."""
import random
from collections import Counter
from math import sqrt

def wilson(k, n, z=1.96):
    p = k / n; mid = (p + z * z / (2 * n)) / (1 + z * z / n); half = z * sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / (1 + z * z / n)
    return round(mid - half, 3), round(mid + half, 3)

print("== golden-sets-with-experts")
pairs = Counter({("right", "right"): 21, ("incomplete", "incomplete"): 3, ("wrong", "wrong"): 5, ("right", "incomplete"): 6,
                 ("incomplete", "right"): 2, ("incomplete", "wrong"): 2, ("wrong", "incomplete"): 1})
def agree(pairs):
    n = sum(pairs.values()); same = sum(c for (a, b), c in pairs.items() if a == b); f, s = Counter(), Counter()
    for (a, b), c in pairs.items(): f[a] += c; s[b] += c
    luck = sum(f[k] * s[k] for k in f) / n**2
    return same, n, round(luck, 3), round((same / n - luck) / (1 - luck), 2)
print("three grades (same, all, luck, kappa):", agree(pairs))
two = Counter()
for (a, b), c in pairs.items(): two[tuple("right" if x == "incomplete" else x for x in (a, b))] += c
print("two grades:", agree(two), "| 6 of 8 could be", wilson(6, 8))
print("groups:", 19 / 30, 6 / 15, "->", 27 / 30, 13 / 15)

print("== weekly-error-analysis")
for name, k, harm, days in (("old price list", 11, 4, 2), ("wrong paragraph", 7, 3, 5), ("two questions", 6, 2, 8), ("tone", 5, 1, 1), ("country", 3, 5, 3)):
    print(f"  {name}: {k / 120 * 6400:.0f} a week, {k / 120 * 6400 * harm / days:.0f} harm removed a day of work")
print("32 of 120:", wilson(32, 120))
for after in (26, 24, 20, 19, 15):
    pool = (32 + after) / 240; print(f"  32 then {after}: z = {(32 - after) / 120 / sqrt(pool * (1 - pool) / 60):.2f}", end="")
print("\nchance that a cause with 11 of 120 is absent by luck:", (1 - 11 / 120) ** 120)

print("== customer-incidents-in-depth: 458 answers, 153 about fees, 14 acted (the lesson's code); not about fees:", 458 - 153)

print("== adoption-and-renewal: the lesson's simulated teams (seed 8)")
random.seed(8)
def team(size, keep):
    out = []
    for _ in range(size):
        weeks, active = [], random.random() < 0.8
        for _ in range(12):
            weeks.append(active); active = random.random() < (keep if active else 0.06)
        out.append(weeks)
    return out
teams = {"claims": team(60, 0.93), "sales": team(90, 0.70), "legal": team(20, 0.88)}
print("all teams:", [sum(h[w] for t in teams.values() for h in t) for w in range(12)])
for name, t in teams.items():
    first = [h for h in t if h[0]]
    print(f"  {name}: week-1 users still active, %:", [round(100 * sum(h[w] for h in first) / len(first)) for w in range(12)], "week 4:", sum(h[3] for h in t))
print("a month:", 170 * 40, "| per active person:", round(170 * 40 / 46), "| region:", 21 / 30, round(16 / 60, 3))

print("== ai-metric-trees")
r = [0.60, 0.85, 0.88, 0.75]; n = 40_000; step = [n]
for x in r: step.append(step[-1] * x)
print("path:", [round(s) for s in step])
for i in range(4):
    q = r[:]; q[i] += 0.05; print(f"  +5 points at step {i + 1}: {n * q[0] * q[1] * q[2] * q[3] - step[-1]:+.0f}", end="")
print("\nafter ten weeks:", round(n * 0.71 * 0.85 * 0.88 * 0.83), "| cost per settled case:", round(0.03 * step[2] / step[-1], 4))

print("== cost-of-errors-and-thresholds")
table = {0.2: (190, 1500), 0.4: (176, 520), 0.6: (150, 160), 0.8: (104, 30)}
for miss in (60, 15, 600):
    print(f"  a miss costs ${miss}:", {t: (200 - c) * miss + h * 2 for t, (c, h) in table.items()})
print("flags at 0.4:", 176 + 520, "| left after the automatic zone:", 696 - 90)

print("== measuring-trust-and-reliance")
print("wrong and accepted:", 66 / 120, "| right in the end:", 840 + 54, "| accepted:", 840 + 66, "| seeded:", 33 / 60, "| choosing first, hours:", round(35 * 1000 / 3600, 1))

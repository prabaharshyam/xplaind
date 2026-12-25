"""Figures drawn in the batch 10 explainer videos (VID-1), recomputed from the lessons' own examples. Standard library only."""
from math import log, sqrt

print("== agent-reliability-maths")
print("  runs right:", {f"{p}^{n}": round(100 * p ** n, 1) for p in (0.97, 0.99) for n in (10, 20)})
print("  one retry, all chance:", round(100 * (1 - 0.03 * 0.03) ** 20, 1), "| half persistent:", round(100 * (1 - (0.015 + 0.015 * 0.03)) ** 20, 1))
def work(p, n, k, c):
    segs = [k] * (n // k) + ([n % k] if n % k else [])
    return sum((s + c) / p ** s for s in segs)
print("  expected work:", {k: round(work(0.97, 20, k, 1), 1) for k in (1, 2, 4, 5, 10, 20)}, "| best k ~", round(sqrt(1 / -log(0.97)), 1))
def right_after_pass(p, k, r, f=0.05):
    good = p ** k * (1 - f); return good / (good + (1 - p ** k) * (1 - r))
print("  recall:", {r: round(100 * right_after_pass(0.97, 5, r) ** 4, 1) for r in (1.0, 0.9, 0.7, 0.5)})
print("  easy/hard:", round(100 * 0.99 ** 20, 1), round(100 * 0.93 ** 20, 1), "mean", round(50 * (0.99 ** 20 + 0.93 ** 20), 1), "| from 96%:", round(100 * 0.96 ** 20, 1))

print("== plan-graphs-and-search")
print("  serial:", 20 + 45 + 60 + 50 + 40 + 30 + 25 + 30, "| critical path:", 20 + 60 + 30 + 25 + 30)
loop = lambda n, b=2000, o=1500: (n + 1) * b + o * n * (n + 1) // 2
print("  tokens, 8 calls:", loop(8), "vs", 2 * 2000 + 8 * 1500, "| 16 calls:", loop(16), "vs", 2 * 2000 + 16 * 1500)
print("  one run of 6 at 80%:", round(100 * 0.8 ** 6, 1))
for a in (0.9, 0.7, 1 / 3):
    good_present = 1 - 0.8 ** 3 - 0.2 ** 3; step = 0.8 ** 3 + good_present * a
    print(f"  scorer {a:.0%}: per step {step:.1%}, six steps {step ** 6:.1%}")
q = 0.8 ** 6
for fp in (0.0, 0.1, 0.2):
    passed_right, passed_wrong = q, (1 - q) * fp; keep = passed_right + passed_wrong
    delivered_right = sum(passed_right * (1 - keep) ** i for i in range(6))
    print(f"  repeat up to 6, check passes {fp:.0%} wrong: {delivered_right:.1%} delivered right")
print("  scorer 33 of 60:", round(33 / 60, 2))

print("== verifiers-and-self-correction (q = 70%, a = 90%)")
for b in (1.0, 0.5, 0.2): print(f"  false pass {b:.0%}: {0.63 / (0.63 + 0.3 * b):.1%}")
print("  run and compare (a 98%, b 3%):", f"{0.686 / (0.686 + 0.3 * 0.03):.1%}")
for n in (1, 3, 10):
    s = sum(0.31 ** i for i in range(n)); print(f"  {n} attempts: right {0.63 * s:.1%}, wrong {0.06 * s:.1%}, person {0.31 ** n:.1%}")
for fix, brk in ((0.15, 0.08), (0.30, 0.05), (0.50, 0.02)): print(f"  revise fix {fix:.0%} break {brk:.0%}: {0.7 + 0.3 * fix - 0.7 * brk:.1%}")
print("  turning point:", round(0.2 / 0.3, 3), "| two independent passes:", f"{0.7 * 0.81 / (0.7 * 0.81 + 0.3 * 0.04):.1%}", "| correlated:", f"{0.7 * 0.9 * 0.95 / (0.7 * 0.9 * 0.95 + 0.3 * 0.2 * 0.7):.1%}")
s = 1 + 0.305 + 0.305 ** 2; print("  team's check, 3 attempts:", f"right {0.686 * s:.1%}, wrong {0.009 * s:.1%}, person {0.305 ** 3:.1%}")

print("== agent-stopping-and-escalation (s = 80%, r = 50%, V = $2, c = $0.15)")
for k in range(6):
    solv = 0.8 * 0.5 ** k / (0.8 * 0.5 ** k + 0.2); print(f"  after {k} failures: next attempt worth ${2 * 0.5 * solv:.2f}")
solved = sum(0.8 * 0.5 ** i * 0.5 for i in range(5)); attempts = sum((0.8 * 0.5 ** i + 0.2) for i in range(5))
print("  five attempts solve", f"{solved:.1%}", "at", round(attempts, 2), "attempts, net", round(2 * solved - 0.15 * attempts, 2))
print("  threshold:", 1 - 3 / 40, 1 - 3 / 400, 1 - 3 / 5)
bands = ((0.98, 500), (0.90, 250), (0.78, 150), (0.55, 100))
act = [round((1 - a) * n * 40) for a, n in bands]; rev = [n * 3 for _, n in bands]
print("  bands act", act, sum(act), "| review", rev, sum(rev), "| cheaper", sum(map(min, act, rev)))
print("  miscalibrated 300:", round(300 * 0.16 * 40), "vs", 300 * 3, "| check:", round(0.1 + (0.9 * 0.9 + 0.1 * 0.2) * (0.1 * 0.2 / (0.9 * 0.9 + 0.1 * 0.2)) * 40 + (1 - 0.83) * 3, 2))

print("== tool-selection-at-scale")
for f, c in ((1, 0.62), (0.8, 0.93), (0.95, 0.93), (0.95, 0.98)): print(f"  found {f:.0%} x chosen {c:.0%} = {f * c:.1%}, four choices {(f * c) ** 4:.1%}")
print("  definition tokens:", 120 * 250, "vs", 5 * 250 + 300 + 5 * 250, "| per 10-call task at $3/M:", 120 * 250 * 10 * 3 / 1e6, 2800 * 10 * 3 / 1e6)
print("  ±", round(196 * sqrt(0.88 * 0.12 / 200), 1), "points at 88% of 200")

print("== tool-contracts")
print("  six calls:", f"{1 - 0.96 ** 6:.1%}", f"{1 - 0.997 ** 6:.1%}", "| mask:", [round(x / 0.5, 2) for x in (0.30, 0.15, 0.05)])
print("  sofa: left after phone", 1240 - 1000, "| refunded without the check", 1000 + 320)

print("== code-as-tool-caller")
print("  direct:", 3000 + 9000 + 18000 + 22000, "| script:", 3000 + 3600, f"({1 - 6600 / 52000:.0%} less)", "| one small result:", 3000 + 3200, "vs", 6600)
print("  turns: 21 x 3 s =", 21 * 3, "| missing rows share:", 140 / 2800, "= 1 store x 7 days x 20 products:", 7 * 20)

print("== mcp-in-production")
print("  in progress:", 50 * 1.2, 50 * 6, "| tool list fetches a second:", round(2000 / 300, 1), round(2000 / 3600, 1))
print("  ticket shares:", 600 / 40, "| left for 39 teams:", 600 - 500, round(100 / 39, 1))

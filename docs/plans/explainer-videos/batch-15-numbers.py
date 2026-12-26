"""Recomputes the figures in the batch 15 explainer scripts from the lessons' own assumptions."""
from math import comb

# iso-42001-in-depth
print("controls", 33 + 5, "templates kept share", round(11 / 64, 3))

# ai-inventory-and-tiering
print("levels", 26 + 11 + 4, "sources", 17, 22, 9, 14, "together", 41)

# one-control-set
print("controls", 34, "of requirements", 120, "pillar skipped", "2 of 20")

# fairness-testing-in-depth
a_ok, b_ok = 540 + 40, 320 + 48
print("approval", a_ok / 1000, b_ok / 1000, "ratio", round((b_ok / 1000) / (a_ok / 1000), 2))
print("opportunity", 540 / 600, 320 / 400, "reliability", round(540 / a_ok, 3), round(320 / b_ok, 3))

# risk-limits-and-monitoring: wrong refusals in 200 checked
tail = lambda k, p, n=200: sum(comb(n, i) * p ** i * (1 - p) ** (n - i) for i in range(k, n + 1))
for k in (7, 9, 11, 12):
    print("at least", k, "at 3%:", round(tail(k, 0.03), 3), "at 6%:", round(tail(k, 0.06), 3))

"""Figures drawn in the batch 8 explainer videos (VID-1), recomputed from the lessons' own examples. Standard library only."""
from math import sqrt

def wilson(k, n, z=1.96):
    p = k / n; mid = (p + z * z / (2 * n)) / (1 + z * z / n); half = z * sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / (1 + z * z / n)
    return round(100 * (mid - half), 1), round(100 * (mid + half), 1)

print("== rubrics-and-error-taxonomies")
print("all mistakes:", 9 + 3 + 7 + 41 + 26, "| level one:", (9 + 3) / 200, "| second round:", 1 / 200, "| all checked:", 4 / 800, "true percent", wilson(4, 800))

print("== quality-bars-and-launch-thresholds")
print("total:", 184 / 200, wilson(184, 200), "| with 500:", wilson(460, 500))
for name, k, n in (("English", 131, 136), ("Spanish", 39, 44), ("Polish", 14, 20)): print(f"  {name}: {k / n:.1%}", wilson(k, n))
print("none in 200: up to", 3 / 200, "| none in 600: up to", 3 / 600, "| four in 600:", round(4 / 600, 4))

print("== choosing-models-as-a-pm")
models = {"A": (0.004, 0.82), "B": (0.012, 0.90), "C": (0.060, 0.93)}
for name, (price, right) in models.items():
    full = price + (1 - right) * 0.90; print(f"  {name}: full price {full:.3f}, a month {300_000 * full:,.0f}, repairs / price {(1 - right) * 0.9 / price:.0f}")
cost = lambda m, right: models[m][0] + (1 - right) * 0.90
print("A easy + B hard:", round(0.7 * cost("A", 0.95) + 0.3 * cost("B", 0.76), 4), "| A easy + C hard:", round(0.7 * cost("A", 0.95) + 0.3 * cost("C", 0.84), 4))
print("one language (4%) to C:", round(0.102 - 0.04 * (cost("B", 0.74) - cost("C", 0.91)), 4))
print("90% and 93% of 200:", wilson(180, 200), wilson(186, 200))

print("== vendor-and-model-lock-in")
print("days:", 34 / 2, 20, 30, 25, "=", 34 / 2 + 20 + 30 + 25, "| months of 21 working days:", round(92 / 21, 1), "| prompts:", 9 + 18 + 7)
print("weeks left after week seven of five months:", round(5 * 365 / 12 / 7 - 7, 1))

print("== build-or-buy-as-staged-bets (thousands of dollars)")
def values(chance, right=0.85, win=900, lose=300, test=40):
    return round(chance * win - (1 - chance) * lose), round(chance * right * win - (1 - chance) * (1 - right) * lose - test)
for chance in (0.2, 0.4, 0.8): print("  chance", chance, "build now, test first:", values(chance))
print("of 100 projects:", 40 * 0.85, 40 * 0.15, 60 * 0.15, 60 * 0.85, "| daily users:", round(31 / 44, 3), "| saved:", 420 - 165)

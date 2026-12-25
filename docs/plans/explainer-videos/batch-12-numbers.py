"""Recomputes the figures in the batch 12 explainer scripts from the lessons' own assumptions."""
from math import comb, exp

# when-more-agents-help
t = lambda n: 12 * (0.25 + 0.75 / n + 0.02 * n) if n > 1 else 12
print("minutes", {n: round(t(n), 1) for n in (1, 2, 4, 6, 8, 16)}, "best", round((0.75 / 0.02) ** 0.5, 1))
print("all right 0.9^5", round(0.9 ** 5, 3), "with check", round((0.9 + 0.1 * 0.8 * 0.9) ** 5, 3), round(0.9 + 0.1 * 0.8 * 0.9, 3))

# shared-state-for-agents: 4 changes an hour
for label, hours in (("50 ms", 0.05 / 3600), ("3 min", 3 / 60), ("10 min", 10 / 60)):
    print("change in gap", label, f"{1 - exp(-4 * hours):.4%}")

# agent-voting-and-debate
maj = lambda p, n: sum(comb(n, k) * p ** k * (1 - p) ** (n - k) for k in range(n // 2 + 1, n + 1))
print("5 runs at 78%", round(maj(0.78, 5), 3))
for p in (0.7, 0.45):
    print("majority", p, [round(maj(p, n), 3) for n in (3, 5, 9)])
for s in (0, 0.3, 0.5, 0.8):
    print("9 voters, shared", s, round(s * 0.7 + (1 - s) * maj(0.7, 9), 3))
agree = 0.7 ** 3 + 0.3 ** 3
print("3 agree", round(agree, 3), "right", round(0.7 ** 3 / agree, 3))
a = 0.5 + 0.5 * agree
print("half shared agree", round(a, 3), "right", round((0.5 * 0.7 + 0.5 * 0.7 ** 3) / a, 3))

# agents-across-organisations
print("10 min of 24 h", 10 / (24 * 60), "four hops", round(0.99 ** 4, 3), "orders", 212 + 19 + 7 + 2)

# workflow-states-and-patterns
print("12 steps", round(0.99 ** 12, 3), "stopped a day", round(400 * (1 - 0.99 ** 12)))

# idempotency-in-depth: five invoices
inv = [("Baker", "2026-114", 480, 1), ("Baker", "2026-114", 480, 2), ("Baker", "2026 114", 480, 3),
       ("Baker", "2026-115", 480, 4), ("Adler", "2026-114", 210, 5)]
clean = lambda s: "".join(c for c in s if c.isalnum())
keys = {"run": lambda i: i[3], "number": lambda i: i[1], "supplier+amount": lambda i: (i[0], i[2]),
        "supplier+clean": lambda i: (i[0], clean(i[1]))}
for name, k in keys.items():
    seen, paid = set(), 0
    for i in inv:
        if k(i) not in seen:
            seen.add(k(i)); paid += i[2]
    print("key", name, paid)

# recovery-and-reconciliation
shop = {"A1": 40, "A2": 65, "A3": 20, "A4": 90, "A5": 15, "A6": 70}
books = {"A1": 40, "A2": 56, "A4": 90, "A5": 15, "A6": 70, "A6b": 70}
print("counts", len(shop), len(books), "sums", sum(shop.values()), sum(books.values()))

# changing-live-workflows
print("exactly 100 share", round(64 / 300, 3), "rule of three", {n: f"{3 / n:.1%}" for n in (100, 300, 1000)})

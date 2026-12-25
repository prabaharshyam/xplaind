"""Figures drawn in the batch 6 explainer videos (VID-1), recomputed from the lessons' own examples. Standard library only."""
import random
from collections import Counter

print("== change-data-capture-in-depth: the lesson's simulated hour (seed 3)")
random.seed(3)
changes = []
for i in range(3_000):
    written = random.uniform(0, 3_600)
    slow = random.random() < 0.04
    changes.append((i, written, written + (random.uniform(20, 300) if slow else random.uniform(0, 1)), slow))
def polling(every, overlap=0):
    seen, mark = set(), 0.0
    for now in range(every, 4_200, every):
        rows = [(i, w) for i, w, c, _ in changes if w > mark - overlap and c <= now]
        seen |= {i for i, _ in rows}
        mark = max([mark] + [w for _, w in rows])
    return seen
seen = polling(60)
slow = [c[0] for c in changes if c[3]]
print("slow:", len(slow), "lost:", 3_000 - len(seen), "lost among the slow:", sum(i not in seen for i in slow))
print("lost with 5 minutes of overlap:", 3_000 - len(polling(60, 300)))
print("missing orders in the worked example:", 42_310 - 41_870)

print("== legacy-system-integration")
print("line length:", 8 + 20 + 10 + 8 + 2, "| records:", 41_120 + 80, "| sum:", round(8_190_120.05 + 24_180.50, 2))
print("share set aside: normal", f"{80 / 41_200:.2%}", "| the bad night", f"{3_900 / 41_200:.1%}")

print("== testing-and-cutover: the lesson's 5,000 simulated orders (seed 6)")
random.seed(6)
orders = [{"price": random.choice([4.99, 12.5, 80]), "pieces": random.randint(1, 14),
           "country": random.choices(["DE", "AT", "CH"], [80, 14, 6])[0]} for _ in range(5_000)]
def old(o): return round(o["price"] * o["pieces"] * (0.9 if o["pieces"] >= 10 else 1) + 0.0001, 2)
def new(o):
    t = o["price"] * o["pieces"] * (0.9 if o["pieces"] > 10 else 1)
    return round(t if o["country"] != "CH" else t * 1.081, 2)
bad = [o for o in orders if abs(old(o) - new(o)) > 0.01]
print("different:", len(bad), f"{len(bad) / 5_000:.2%}", Counter("one country" if o["country"] == "CH" else f"{o['pieces']} pieces" for o in bad))
by = Counter(o["pieces"] for o in bad)
print("by number of pieces, 1 to 14:", [by[n] for n in range(1, 15)])
rate = len(bad) / 5_000
print("chance to miss, 0 to 30 orders:", [round((1 - rate) ** n, 3) for n in range(0, 31, 2)])
print("10 orders miss:", f"{(1 - rate) ** 10:.1%}", "| 20:", f"{(1 - rate) ** 20:.1%}")
print("second comparison:", 45 / 5_000, "| first Monday:", f"{3 / 88:.1%}")

print("== customer-cloud-architectures: hours a month, by hand and from one template")
print([(n, 8 * n, 6 + 2 * n) for n in (1, 5, 10, 15, 20)])

print("== air-gapped-releases")
print("one copy of 140 GB at 200 Mbit/s:", round(140 * 8_000 / 200 / 3600, 2), "h | 2 GB:", 2 * 8_000 / 200, "s")

print("== one-codebase-many-customers: hours a month, shared and copies")
print([(n, 8 * 6 + 2 * n, 8 * (6 + 3 * n) + 2 * n) for n in range(1, 13)])
print("differences:", 160 + 31 + 14 + 9)

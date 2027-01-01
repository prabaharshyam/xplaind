"""Weighted points, cost of one question, and the free version."""
W = 3, 2, 2, 2, 1
for n, s in {"homework chat": (5,5,3,4,4), "emails": (3,4,5,5,5), "essays": (4,3,2,3,4), "who gives up": (5,3,2,2,5)}.items(): print(n, sum(a*b for a, b in zip(W, s)))
print("teacher", 36*5/60, "AI", .005 + .05*3, "free:", 200000*.005, "| 2% of 6000:", .02*6000)

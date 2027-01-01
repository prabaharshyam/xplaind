"""The cinema's price, before and after the tidy-up that wasn't one."""
def old(p, n): return round(p * .9, 2) * n
def new(p, n): return round(p * n * .9, 2)
for p in (9.95, 11.95, 12.45, 12.95, 13.45):
    for n in (1, 2, 3, 4): a, b = round(old(p, n), 2), new(p, n); print(p, n, a, b, "" if a == b else f"<- {round((a - b) * 100)} cent")
print(repr(p := 0), repr(0.0), sum([99*1.18, 449*1.18, 4999*1.18])); t = 0
for x in (99, 449, 4999): t += x * 1.18
print("loop", t)

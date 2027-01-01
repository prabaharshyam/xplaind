"""The price check behind the clever box, and what a month costs at the made-up prices of the lesson."""
import re, timeit
SHEET = {"cleaning": 14, "filling": 40, "check-up": 10}
def check(reply):
    """Every price in the reply has to be on the list."""
    prices = [int(p) for p in re.findall(r"\$(\d+)", reply)]
    return [p for p in prices if p not in SHEET.values()]
R = "Hello! Cleaning costs $14, and whitening costs $30."
print("not on the list:", check(R), "| seconds:", timeit.timeit(lambda: check(R), number=1000) / 1000)
def month(calls, tin, tout): return calls * (tin * .5 + tout * 2) / 1e6
a = month(600, 500, 10), month(240, 2000, 300), month(630, 2500, 150); print([round(x, 2) for x in a], "a month", round(sum(a), 2), "| agent for all", round(month(1800, 2500, 150), 2))

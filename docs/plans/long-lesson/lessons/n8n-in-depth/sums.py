"""Two lists, four ways to keep them, the cent that goes missing, the pace, and the same write three times."""
orders = {"p1": 25.00, "p2": 19.99, "p3": 40.00}; money = {"p1": 25.00, "p2": 19.99, "p9": 32.00}
print("only both:", sorted(orders.keys() & money.keys()), "| only left over:", sorted(orders.keys() ^ money.keys()), "| everything:", sorted(orders.keys() | money.keys()))
print("19.99 * 100 =", 19.99 * 100, "| cut:", int(19.99 * 100), "| rounded:", round(19.99 * 100), "| odd prices under $100:", sum(int(c / 100 * 100) != c for c in range(1, 10000)), "of 9999")
print("wait between lots of 20 at 60 a minute:", 20 * 60 / 60, "s")
add, up = [], {}
for run in range(3):
    for k, v in money.items(): add.append((k, v)); up[k] = v
print("three runs: added at the bottom", len(add), "rows | upsert", len(up), "rows")

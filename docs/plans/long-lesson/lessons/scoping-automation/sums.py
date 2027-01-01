"""What is in forty messages, lines against orders, and the price."""
n = {"typed": 22, "photos": 12, "voice": 5, "PDF": 1}; print(n, sum(n.values()), "not text:", round(1 - 22/40, 2))
print("an order of five lines at 0.9 each:", round(.9**5, 3)); d = [1, 1.5, 3, 2, 1, 1.5, .5]; print("days", sum(d), "+ 1.5 =", sum(d) + 1.5, "price", (sum(d) + 1.5) * 720, "parts", [round(8640 * p) for p in (.4, .4, .2)])

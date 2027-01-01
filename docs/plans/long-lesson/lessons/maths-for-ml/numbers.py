"""The taxi with one unknown number, film tastes as arrows, and the smoke alarm."""
import math
def steps(w, lr, n, x=2, y=6):
    for i in range(n + 1): e = w * x - y; print(f"  w {w:.2f} guess {w * x:.2f} error {e:.2f} loss {e * e:.2f} slope {2 * e * x:.2f}"); w -= lr * 2 * e * x
print("rate 0.05"); steps(1, .05, 4); print("rate 0.3"); steps(1, .3, 3)
dot = lambda a, b: sum(p * q for p, q in zip(a, b)); ln = lambda a: math.sqrt(dot(a, a)); cos = lambda a, b: dot(a, b) / ln(a) / ln(b)
F = dict(mia=(5, 1, 4), theo=(4, 1, 5), rex=(1, 5, 1), big=(10, 2, 8)); [print(a, b, "dot", dot(F[a], F[b]), "cos", round(cos(F[a], F[b]), 2)) for a, b in (("mia", "theo"), ("mia", "rex"), ("mia", "big"))]
print("matrix", [dot(r, (3, 1)) for r in ((3, 1), (1, 4), (5, 2))])
print("sigmoid", [round(1 / (1 + math.exp(-s)), 2) for s in (-2, 0, 2)], "log loss", [round(-math.log(p), 2) for p in (.9, .5, .1, .01)])
n = 10000; fire = 10; hit = 9; false = (n - fire) // 100; print("fires", fire, "caught", hit, "false", false, "alarms", hit + false, "real share", round(hit / (hit + false), 3)); print("chain", .5 ** 10, .5 ** 20)

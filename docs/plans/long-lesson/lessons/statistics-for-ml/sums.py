"""Everything in the statistics film, counted or simulated with fixed seeds."""
import math, numpy as np
W = [2100, 2300, 2400, 2600, 2700, 2800, 2900, 3100, 3300, 3800]; print("ten guests mean", np.mean(W), "median", np.median(W)); B = W + [500000]; print("with the footballer", round(np.mean(B)), np.median(B))
r = np.random.default_rng(1); f = r.binomial(10, .5, (100_000, 20)).max(axis=1); print("best of 20 coins, 10 throws: 8 or more", (f >= 8).mean().round(3), "9 or more", (f >= 9).mean().round(3)); print("one coin 8+", sum(math.comb(10, k) for k in (8, 9, 10)) / 1024)
se = lambda p, n: 2 * math.sqrt(p * (1 - p) / n); print("87% on 200", round(se(.87, 200) * 100, 1), "on 800", round(se(.87, 800) * 100, 1), "on 5,000", round(se(.87, 5000) * 100, 1)); print("60% of 20", round(se(.6, 20) * 100), "of 2,000", round(se(.6, 2000) * 100, 1))
def peek(days=14, n=500, p=.1, runs=4000):
    a = r.binomial(n, p, (runs, days)).cumsum(1); b = r.binomial(n, p, (runs, days)).cumsum(1); N = n * np.arange(1, days + 1); q = (a + b) / 2 / N; z = np.abs(a - b) / N / np.sqrt(2 * q * (1 - q) / N); return (z > 1.96).any(1).mean(), (z[:, -1] > 1.96).mean()
print("nothing changed: look every day", peek(), "(any day, last day only)"); print("20 numbers:", 1 - .95 ** 20)
S = dict(easy=((720, 900), (255, 300)), hard=((50, 100), (385, 700))); [print(k, [round(a / b, 2) for a, b in v]) for k, v in S.items()]; print("all", (720 + 50) / 1000, (255 + 385) / 1000)
def users(p, l):
    d = p * l; q = p + d / 2; return 2 * (1.96 * math.sqrt(2 * q * (1 - q)) + .8416 * math.sqrt(p * (1 - p) + (p + d) * (1 - p - d))) ** 2 / d ** 2 / 2
print("per group, 4% buyers, 10% more:", round(users(.04, .1)), "5% more:", round(users(.04, .05)))

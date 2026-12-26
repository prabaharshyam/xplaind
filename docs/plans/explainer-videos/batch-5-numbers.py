"""VID-1, batch 5 (25 Dec 2026): the numbers the seven cost and discovery videos show that their lessons don't print, and the
lesson figures recomputed. Needs numpy for the lessons' own simulations: python3 docs/plans/explainer-videos/batch-5-numbers.py"""
import random
from collections import Counter, defaultdict
from math import comb
from statistics import median
import numpy as np
r = lambda x, n=2: round(float(x), n)
print("== ai-unit-economics"); c = lambda pre, new, out, i, o, ca: (pre * ca + new * i + out * o) / 1e6
start, cached, short = c(0, 3000, 400, 4, 20, 0), c(2000, 1000, 400, 4, 20, .4), c(2000, 1000, 250, 4, 20, .4)
small = c(0, 3000, 250, .1, .5, 0); mix = .4 * short + .6 * small
print("parts of the first request: prefix", 2000 * 4 / 1e6, "ticket", 1000 * 4 / 1e6, "answer", 400 * 20 / 1e6)
for n, x in dict(start=start, cached=cached, short=short, small=small, mix=mix).items(): print(n, "a request", r(x, 6), "a user a month", r(x * 300, 3), "share of $20", r(x * 300 / 20, 3))
print("a user at 50,000 a month:", start * 50000, "then", r(mix * 50000), "; uses at which the feature costs $20:", r(20 / start, 0), r(20 / mix, 0))
print("== capacity-and-pricing-plans"); seg = {"light": (7000, .2), "regular": (2500, 2), "heavy": (500, 20)}
cost = {k: n * m * 5 for k, (n, m) in seg.items()}; tot = sum(cost.values()); print("cost", cost, tot, "share of heavy", r(cost["heavy"] / tot, 3), "average", tot / 10000, "of revenue", tot / 200000, "margin", 200000 - tot)
tok = 7000 * .2 + 2500 * 2 + 250 * 3 + 250 * 20; rev = 9750 * 20 + 250 * 120
print("new tokens (million)", tok, "cost", tok * 5, "revenue", rev, "share", tok * 5 / rev, "margin", rev - tok * 5, "old tokens", sum(n * m for n, m in seg.values()))
print("Pro at full use: cost", 20 * 5, "of 120 =", r(100 / 120, 3), "; peak tokens a minute", [r(t / 30 * .12 / 60, 3) for t in (16400, 12150)], "if nobody upgraded, heavy at the cap:", 7000 * 1 + 2500 * 10 + 500 * 15, "against", 200000)
print("== ai-spend-forecasting"); d = [100000, 40, 3000, 4]; a = [110000, 46, 3300, 3.6]; f = lambda v: v[0] * v[1] * v[2] * v[3] / 1e6; cur = list(d); prev = f(cur); print("budget", prev)
for i, n in enumerate(("users", "requests", "tokens", "price")): cur[i] = a[i]; print(n, r(f(cur) - prev, 0), "running", r(f(cur), 0)); prev = f(cur)
rcur = list(d); prev = f(rcur); print("the other way round:", end=" ")
for i in (3, 2, 1, 0): rcur[i] = a[i]; print(("users", "requests", "tokens", "price")[i], r(f(rcur) - prev, 0), end="; "); prev = f(rcur)
base = 48000; print("\n12 months at 8% growth from", base, [r(base * 1.08 ** k, 0) for k in range(12)], "sum", r(sum(base * 1.08 ** k for k in range(12)), 0), "| from the actual month's cost", [r(f(a) * 1.08 ** k, 0) for k in (1, 11, 12)], "sum of the next 12 from month 0", r(sum(f(a) * 1.08 ** k for k in range(12)), 0), r(sum(f(a) * 1.08 ** k for k in range(1, 13)), 0))
print("with price -2% a month:", r(base * (1.08 * .98) ** 11, 0), r(sum(base * (1.08 * .98) ** k for k in range(12)), 0), "| commitment:", r(.3 * 24 + .5 * 30 + .2 * 36), "smaller commitment, $20,000 for 6 billion then $4:", [20 + max(0, t - 6) * 4 for t in (6, 7.5, 9)], "expected", r(.3 * 20 + .5 * 26 + .2 * 32))
print("== process-mining-for-discovery"); random.seed(4)
def case(i):
    steps, t = [("received", 0)], 0.0
    def go(name, w):
        nonlocal t
        t += random.expovariate(1 / w); steps.append((name, t))
    go("checked", 6)
    while random.random() < .38: go("asked customer", 1); go("checked", 52)
    if random.random() < .25: go("sent to supplier", 3); go("supplier answered", 70)
    go("decided", 4); go("refunded", 26); return steps
log = [case(i) for i in range(2000)]; paths = Counter(" > ".join(n for n, _ in s) for s in log); w = defaultdict(float); total = 0
print("paths", len(paths), [(r(n / 2000, 3), p) for p, n in paths.most_common(6)], "sizes", [n for _, n in paths.most_common()])
for s in log:
    for (x, ta), (y, tb) in zip(s, s[1:]): w[x + " > " + y] += tb - ta; total += tb - ta
for k, v in sorted(w.items(), key=lambda q: -q[1]): print("  ", k, r(v / total, 3), "hours", r(v, 0))
ends = [s[-1][1] / 24 for s in log]; print("median days", r(median(ends)), "clean", r(median(s[-1][1] / 24 for s in log if len(s) == 4)), "mean", r(sum(ends) / 2000), "share asked at least once", r(sum(any(n == "asked customer" for n, _ in s) for s in log) / 2000, 3), "slowest tenth from", r(sorted(ends)[1800]))
print("== value-models-with-ranges"); rng = np.random.default_rng(1); N = 100000
def between(lo, hi): m, s = (np.log(lo) + np.log(hi)) / 2, (np.log(hi) - np.log(lo)) / 2 / 1.2816; return rng.lognormal(m, s, N)
X = {"letters": between(70000, 90000), "minutes": between(1.5, 6), "used": np.minimum(between(.35, .85), 1), "minute $": between(.45, .6), "running": between(40000, 90000)}
val = lambda x: x["letters"] * x["minutes"] * x["used"] * x["minute $"] - x["running"]; R = val(X)
print("one guess", 80000 * 3 * .55 * .52 - 60000, "10/50/90", [r(p, 0) for p in np.percentile(R, [10, 50, 90])], "below 0", r(np.mean(R < 0)), "below 60,000", r(np.mean(R < 60000)))
h, e = np.histogram(R, bins=np.arange(-100000, 260001, 20000)); print("share in $20,000 steps from -100,000:", [r(q / N * 100, 1) for q in h]); mid = {k: np.median(v) for k, v in X.items()}
print("swings", {k: [r(val({**mid, k: q}), 0) for q in np.percentile(v, [10, 90])] for k, v in X.items()}); s2 = {"letters": np.full(N, 48000), "minutes": between(4.1, 5.1), "used": np.minimum(between(.6, .85), 1), "minute $": between(.45, .6), "running": between(20000, 35000)}
R2 = val(s2); print("smaller project", [r(p, 0) for p in np.percentile(R2, [10, 50, 90])], "below 0", r(np.mean(R2 < 0), 4), "supplier slide", 80000 * 12 * .54, "minutes 5 / 2:", [r(val({**mid, "minutes": q}), 0) for q in (5, 2)], "hours saved a year", r(48000 * 4.6 * .72 / 60, 0))
print("== estimating-uncertain-work"); rng = np.random.default_rng(2); N = 200000
T = {"mail": (4, 6, 20), "forms": (5, 8, 25), "search": (6, 9, 18), "test set": (4, 5, 15), "screen": (6, 8, 14), "security": (5, 10, 40)}
def pert(lo, li, hi): return lo + (hi - lo) * rng.beta(1 + 4 * (li - lo) / (hi - lo), 1 + 4 * (hi - li) / (hi - lo), N)
D = {k: pert(*t) for k, t in T.items()}; tt = sum(D.values()); print("sum likely", sum(t[1] for t in T.values()), "within 46", r(np.mean(tt <= 46), 3), "within 45", r(np.mean(tt <= 45), 3), "50/85", [r(np.percentile(tt, p), 1) for p in (50, 85)])
h, e = np.histogram(tt, bins=np.arange(36, 97, 3)); print("share in 3-day steps from 36:", [r(q / N * 100, 1) for q in h]); print("cumulative by 5 days from 40:", {int(x): r(np.mean(tt <= x), 2) for x in range(40, 91, 5)})
sh = tt * rng.lognormal(0, .25, N); print("shared", [r(np.percentile(sh, p), 1) for p in (50, 85)]); print("settled", {k: r(np.percentile(tt - D[k] + T[k][1], 85), 1) for k in T})
print("== statistical-acceptance-tests"); al = lambda k, n, p: sum(comb(n, i) * p ** i * (1 - p) ** (n - i) for i in range(k, n + 1))
print("50 cases, need 45: 86/90/94:", [r(al(45, 50, p), 3) for p in (.86, .9, .94)], "118 need 108:", [r(al(108, 118, p), 3) for p in (.86, .9, .94)], "zero of n: 100, 300, 1000", [r((1 - .05 ** (1 / n)) * 100) for n in (100, 300, 1000)])
print("chance of k right of 50 at 86%, k=35..50", [r(comb(50, k) * .86 ** k * .14 ** (50 - k) * 100, 1) for k in range(35, 51)]); print("86% and 94% on 118, k=92..118 step 2 bins", [r((al(k, 118, .86) - al(k + 2, 118, .86)) * 100, 1) for k in range(92, 119, 2)], [r((al(k, 118, .94) - al(k + 2, 118, .94)) * 100, 1) for k in range(92, 119, 2)])
print("monthly check, 40 answers, 34 or more: at 94%", r(al(34, 40, .94), 3), "at 86%", r(al(34, 40, .86), 3))

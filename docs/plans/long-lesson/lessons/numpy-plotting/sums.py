"""Anscombe's four tables (1973, real) and one week of bike rides (invented, drawn with a fixed seed)."""
import numpy as np
x = np.array([10, 8, 13, 9, 11, 14, 6, 4, 12, 7, 5.]); x4 = np.array([8.] * 7 + [19.] + [8.] * 3)
Y = [[8.04, 6.95, 7.58, 8.81, 8.33, 9.96, 7.24, 4.26, 10.84, 4.82, 5.68], [9.14, 8.14, 8.74, 8.77, 9.26, 8.10, 6.13, 3.10, 9.13, 7.26, 4.74], [7.46, 6.77, 12.74, 7.11, 7.81, 8.84, 6.08, 5.39, 8.15, 6.42, 5.73], [6.58, 5.76, 7.71, 8.84, 8.47, 7.04, 5.25, 12.50, 5.56, 7.91, 6.89]]
for i, y in enumerate(Y): X = x4 if i == 3 else x; y = np.array(y); m, b = np.polyfit(X, y, 1); print(i + 1, "mean", X.mean(), round(y.mean(), 2), "spread", round(X.std(ddof=1), 2), round(y.std(ddof=1), 2), "together", round(np.corrcoef(X, y)[0, 1], 2), "line", round(m, 2), round(b, 2))
def rides():
    r = np.random.default_rng(5); n = 4000; st = r.integers(0, 5, n); km = r.gamma(2.2, 1.3, n); mi = km * 4.1 + r.gamma(3, 1.3, n) + (st == 3) * 9; z = r.random(n) < .031; mi[z] = 0; return st, km, mi
if __name__ == "__main__":
    st, km, mi = rides(); print("rides", len(mi), "mean", mi.mean().round(1), "median", np.median(mi).round(1), "zeros", (mi == 0).sum(), "without zeros", mi[mi > 0].mean().round(1), "per station", [float(np.median(mi[(st == s) & (mi > 0)]).round(1)) for s in range(5)])
    import timeit; v = np.random.default_rng(0).random(1_000_000); a = timeit.timeit(lambda: [p * 1.2 for p in v], number=3) / 3; b = timeit.timeit(lambda: v * 1.2, number=3) / 3; print("a million: loop", round(a * 1000), "ms, numpy", round(b * 1000, 1), "ms, times", round(a / b))
    T = np.array([[12, 15, 11], [20, 22, 24], [9, 9, 12]]); print(T.shape, T.mean(axis=0), T.mean(axis=1), (T - T.mean(axis=0)).round(1).tolist()); y = np.array([12, 45, 8, 33]); l = y[y > 30]; l[:] = 30; print(y); s = y[1:3]; s[:] = 0; print(y)
    print(np.array([1, 2, np.nan]).mean(), np.nanmean([1, 2, np.nan]), np.array([250], dtype=np.uint8) + np.uint8(10))
    try: np.ones((7, 5)) - np.ones(7)
    except ValueError as e: print(e)

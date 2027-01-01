"""Two books for exactly fifty dollars; words grouped by their letters; two ways to write the same word."""
import random, time, unicodedata
from collections import Counter, defaultdict
def pairs(a, t):
    k = 0
    for i in range(len(a)):
        for j in range(i + 1, len(a)):
            k += 1
            if a[i] + a[j] == t: return i, j, k
    return None, None, k
def once(a, t):
    seen = {}
    for i, x in enumerate(a):
        if t - x in seen: return seen[t - x], i, i + 1
        seen[x] = i
    return None, None, len(a)
S = [18, 27, 9, 32, 14]; print(pairs(S, 50), once(S, 50), once([25, 30], 50), once([25, 25], 50))
n = 2000; print("pairs of", n, n * (n - 1) // 2, "of 5", 10)
rng = random.Random(3); A = [rng.randrange(1, 10**9) * 2 + 1 for _ in range(4000)]
t = time.time(); pairs(A, 50); a = time.time() - t; t = time.time(); once(A, 50); b = time.time() - t; print("4,000 books, no pair:", round(a, 2), "s against", round(b * 1000, 2), "ms")
g = defaultdict(list)
for w in "listen pots silent stop enlist tops".split(): g["".join(sorted(w))].append(w)
print(dict(g)); print(Counter("the cat and the dog and the fish".split()).most_common(2))
x, y = "café", "cafe\u0301"; print(x, y, x == y, len(x), len(y), unicodedata.normalize("NFC", y) == x)
L = list(range(100_000)); t = time.time(); [L.insert(0, 0) for _ in range(2000)]; a = time.time() - t; t = time.time(); [L.append(0) for _ in range(2000)]; print("front", round(a * 1000), "ms, end", round((time.time() - t) * 1000, 2), "ms")
try: {[1]: 2}
except TypeError as e: print(e)
def longest(s):
    last = {}; st = best = 0
    for i, c in enumerate(s):
        if last.get(c, -1) >= st: st = last[c] + 1
        last[c] = i; best = max(best, i - st + 1)
    return best
print(longest("barcelona"), longest("abba"))

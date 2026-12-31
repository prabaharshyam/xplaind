"""Every figure in the long Attention video that is worked out by hand, plus the two random-number tests. Seeded."""
import numpy as np
words = ["phone", "won't", "take", "charge"]
q = np.array([3, 1]); K = np.array([[1, 0], [0, 0], [0, 2], [0, 1]])
V = np.array([[10, 0], [0, 0], [5, 5], [10, 10]])
soft = lambda s: np.exp(s) / np.exp(s).sum()
print("plain average", V.sum(0), V.mean(0))
s = K @ q; print("scores", s)
print("coins", 2.0 ** s, (2.0 ** s).sum(), (100 * 2.0 ** s / (2.0 ** s).sum()).round(1))
print("e", np.exp(s).round(2), np.exp(s).sum().round(2), (100 * soft(s)).round(1))
print("mix", (soft(s) @ V).round(3), "from rounded shares", np.array([.64, .03, .24, .09]) @ V)
V2 = V.copy(); V2[0] = [0, 10]; print("card", (soft(s) @ V2).round(3))
print("with the square root", (100 * soft(s / 2 ** .5)).round(1), "one point is worth x", np.exp(1 / 2 ** .5).round(3))
p = [2, 0, 1, 3]; print("reordered", (soft(K[p] @ q) @ V[p]).round(3))
print("note (0,3)", (100 * soft(K @ np.array([0, 3]))).round(1))
r = np.random.default_rng(7)
for d in (2, 128): print("typical score, lists of", d, (r.standard_normal((200000, d)) * r.standard_normal((200000, d))).sum(1).std().round(2), "root", round(d ** .5, 2))
print("e^11", np.exp(11).round())
a = b = 0
ex = None
for _ in range(2000):
    qq, kk = r.standard_normal(128), r.standard_normal((8, 128)); z = kk @ qq
    a += soft(z).max(); b += soft(z / 128 ** .5).max()
print("winner's share, 8 random words, 2000 tries:", round(a / 2000, 3), "->", round(b / 2000, 3))
print("squares", 6 * 6, 12 * 12, 131072 ** 2, "bytes at 2 each", 131072 ** 2 * 2 / 1e9, "GB")

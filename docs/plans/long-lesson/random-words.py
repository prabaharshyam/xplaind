"""The eight-random-words test: how much the winner gets, before and after dividing by the square root. 20,000 tries, seed 7."""
import json, os, numpy as np
r = np.random.default_rng(7); a = np.zeros(8); b = np.zeros(8); n = 20000
soft = lambda z: np.exp(z - z.max()) / np.exp(z - z.max()).sum()
for _ in range(n):
    z = r.standard_normal((8, 128)) @ r.standard_normal(128); a += np.sort(soft(z))[::-1]; b += np.sort(soft(z / 128 ** .5))[::-1]
print((a / n).round(3), (b / n).round(3))
json.dump({"raw": (a / n).tolist(), "scaled": (b / n).tolist()}, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "random-words.json"), "w"))

"""VID-1, batch 3 (25 Dec 2026): the numbers the eight training and transformer videos show that their lessons don't print, and the
lesson figures recomputed. Standard library only: python3 docs/plans/explainer-videos/batch-3-numbers.py"""
from math import comb, exp, log, sqrt
import random
from collections import Counter
r = lambda x, n=3: round(x, n)
def softmax(x, t=1):
    e = [exp(v / t) for v in x]; return [v / sum(e) for v in e]
print("== preference-tuning"); sig = lambda z: 1 / (1 + exp(-z)); loss = lambda z: -log(sig(z))
print("loss at 0, 0.3, 1.5:", r(loss(0)), r(loss(.3)), r(loss(1.5)), "curve by beta x gap 0..3 step .25:", [r(loss(i / 4), 2) for i in range(13)])
print("== fine-tuning-data-quality"); left = 50000 * .82; other = left * .66
print("after duplicates", left, "product line", left * .34, "others", other, "at 10%", other / 9, "total", r(other / .9, 0), "less 240 leaks", r(other / .9 - 240, 0), "general at 15% of the whole", r((other / .9 - 240) / .85 * .15, 0))
def near(a, b, n=3):
    g = lambda s: {s[i:i + n] for i in range(len(s) - n + 1)}
    return len(g(a) & g(b)) / len(g(a) | g(b))
print("similarity", r(near("where is my order 4471", "where is my order 8820"), 2), r(near("where is my order 4471", "my card was charged twice"), 2))
print("== distillation-in-depth"); print("T=1", [r(p) for p in softmax([4, 2, 1])], "T=4", [r(p) for p in softmax([4, 2, 1], 4)])
print("large", 3e6 * .012, "labels once", 60000 * .012, "lesson's fallback cost", 2.7e6 * .0006 + 3e5 * .012, "with the student reading every email", 3e6 * .0006 + 3e5 * .012)
print("== reasoning-model-training"); maj = lambda n, p=.6: sum(comb(n, k) * p ** k * (1 - p) ** (n - k) for k in range(n // 2 + 1, n + 1))
print("majority of n at 60%", {n: r(maj(n)) for n in (1, 3, 5, 7, 9, 11, 15, 21)})
R = [1, 0, 1, 0, 0, 0]; m = sum(R) / 6; s = sqrt(sum((x - m) ** 2 for x in R) / 6); print("mean", r(m), "sd", r(s), "advantages", [r((x - m) / s, 2) for x in R])
save = lambda share: 100000 * share * .07 * 4
print("cost", 100000 * 2000 * 15 / 1e6, "saved if every invoice has an error", save(1), "break-even share", r(3000 / save(1), 4), "by share 0..20% step 2:", [r(save(i / 50), 0) for i in range(11)])
print("== attention-mechanics"); S = [1 / sqrt(2), 1 / sqrt(2), 2 / sqrt(2)]; W = softmax(S); V = [(1, 0), (0, 2), (1, 1)]
print("scores", [r(x) for x in S], "weights", [r(w) for w in W], "output", [r(sum(w * v[i] for w, v in zip(W, V)), 2) for i in (0, 1)])
rng = random.Random(7); d = 128; top = {"raw": 0, "scaled": 0}; N = 2000; example = None
for t in range(N):
    q = [rng.gauss(0, 1) for _ in range(d)]; sc = [sum(a * rng.gauss(0, 1) for a in q) for _ in range(8)]
    a, b = sorted(softmax(sc), reverse=True), sorted(softmax([x / sqrt(d) for x in sc]), reverse=True)
    top["raw"] += a[0] / N; top["scaled"] += b[0] / N
    if t == 0: example = [r(x, 2) for x in a], [r(x, 2) for x in b]
print("simulated, seed 7, 8 tokens, d=128: average top weight", {k: r(v, 2) for k, v in top.items()}, "first draw", example)
print("score matrix GiB", {n: n * n * 2 / 2 ** 30 for n in (32768, 65536, 131072)})
print("== transformer-block-in-depth"); D, L, F, VOC = 4096, 32, 11008, 32000
att, ff, nm, emb = 4 * D * D, 3 * D * F, 2 * D, 2 * VOC * D; tot = L * (att + ff + nm) + emb + D
print("att", att, "ff", ff, "block", att + ff + nm, "embeddings", emb, "total", tot, "shares", r(L * att / tot), r(L * ff / tot), r(emb / tot), "GB", r(tot * 2 / 1e9, 1), r(tot / 2 / 1e9, 1))
print("same card with a 128,000 vocabulary", tot - emb + 2 * 128000 * D, "rms of (3,4)", r(sqrt(12.5), 2), r(3 / sqrt(12.5), 2), r(4 / sqrt(12.5), 2), "and (30,40) gives the same")
print("== tokenisation-in-depth"); words = {tuple("low") + ("_",): 5, tuple("lower") + ("_",): 2, tuple("newest") + ("_",): 6, tuple("widest") + ("_",): 3}
for step in range(5):
    pairs = Counter()
    for w, n in words.items():
        for p in zip(w, w[1:]): pairs[p] += n
    best = max(pairs, key=pairs.get); print(" merge", step + 1, best, pairs[best]); new = {}
    for w, n in words.items():
        o, i = [], 0
        while i < len(w):
            if w[i:i + 2] == best: o.append(w[i] + w[i + 1]); i += 2
            else: o.append(w[i]); i += 1
        new[tuple(o)] = n
    words = new
print(" then", words)
for f in (1.3, 4.0, 1.8): print(" tokens a word", f, "60 words", 60 * f, "$ a month", 2e6 * 60 * f * 3 / 1e6, "words in 8,000", r(8000 / f, 0), "seconds for 200 words at 50/s", 200 * f / 50)
print("== long-context-in-depth"); per = 2 * 32 * 8 * 128 * 2
print("per token", per / 1024, "KiB; GiB at", {n: n * per / 2 ** 30 for n in (32768, 131072)}, "users in 60 GiB", 60 // 4, 60 // 16)
pa = lambda n: 2 * n * n * 4096 * 32 / 1e15; rest = lambda n: 16e9 * n / 1e15
print("reading a prompt, 1e15 operations, by 10,000 tokens to 130,000: attention", [r(pa(n * 1e4), 2) for n in range(14)], "rest", [r(rest(n * 1e4), 2) for n in range(14)], "equal at", 16e9 / (2 * 4096 * 32), "share at 100k", r(pa(1e5) / (pa(1e5) + rest(1e5)), 2))
print("a tenth of the prompt: total", r(pa(1e4) + rest(1e4), 3), "against", r(pa(1e5) + rest(1e5), 2))

"""VID-1, batch 2 (25 Dec 2026): the numbers the nine retrieval and serving videos show that their lessons don't print, and the
lesson figures recomputed. Standard library only: python3 docs/plans/explainer-videos/batch-2-numbers.py"""
from math import log, log2, exp, ceil
r = lambda x, n=2: round(x, n)
print("== retrieval-scoring-internals")
idf = lambda df, N=1000: log(1 + (N - df + .5) / (df + .5))
part = lambda tf, L, k1=1.2, b=.75, avg=100: tf * (k1 + 1) / (tf + k1 * (1 - b + b * L / avg))
CF, LV = idf(12), idf(300)
print("idf", r(CF, 3), r(LV, 3), "ratio", r(CF / LV, 2))
print("tf part by mentions 1..20", [r(part(t, 100)) for t in range(1, 21)], "100:", r(part(100, 100)))
A = lambda b=.75: CF * part(1, 40, b=b) + LV * part(2, 40, b=b)
B = lambda b=.75: LV * part(6, 250, b=b)
# The whole handbook as one passage: 4,000 words; 20 and 120 mentions are made up to show the mechanism.
H = lambda b=.75: CF * part(20, 4000, b=b) + LV * part(120, 4000, b=b)
print("A", r(A()), "B", r(B()), "handbook", r(H()))
print("by b 0..1 step .125: clause", [r(A(b / 8)) for b in range(9)], "handbook", [r(H(b / 8)) for b in range(9)])
print("rrf k=60: 1st+1st", r(2 / 61, 4), "2nd+3rd", r(1 / 62 + 1 / 63, 4), "1st only", r(1 / 61, 4))
print("== embedding-models-in-depth")
def nce(pos, neg, t):
    z = exp(pos / t) / (exp(pos / t) + sum(exp(n / t) for n in neg)); return z, -log(z)
for name, neg in (("easy", [.3, .1, 0]), ("hard", [.75, .3, .1])):
    for t in (.05, 1): z, l = nce(.8, neg, t); print(name, "t", t, "p", r(z, 5), "loss", r(l, 5))
print("hard set, probability by temperature", {t: r(nce(.8, [.75, .3, .1], t)[0]) for t in (.02, .05, .1, .2, .5, 1)})
print("GB: 1024 f32", 12e6 * 1024 * 4 / 1e9, "256 f32", 12e6 * 256 * 4 / 1e9, "256 int8", 12e6 * 256 / 1e9)
print("== rerankers-in-depth"); print({d: 60 + d * 1.5 for d in (20, 50, 100)}, "6% of 200 =", .06 * 200, "distilled, 0.5 ms each:", {d: 60 + d * .5 for d in (50, 100)})
print("== index-freshness-and-versioning"); n = 12e6
print("full: $", n * 300 / 1e6 * .02, "hours", r(n / 2000 / 3600), "| delta: chunks", n * .03, "$", n * .03 * 300 / 1e6 * .02, "min", n * .03 / 2000 / 60)
print("== retrieval-evaluation-in-depth")
dcg = lambda rel: sum((2 ** g - 1) / log2(i + 2) for i, g in enumerate(rel))
ideal = dcg([3, 2, 1]); print("ideal", r(ideal, 3), "A", r(dcg([3, 0, 2, 0, 1]), 3), r(dcg([3, 0, 2, 0, 1]) / ideal, 3), "B", r(dcg([0, 3, 2, 1, 0]), 3), r(dcg([0, 3, 2, 1, 0]) / ideal, 3), "discount", [r(1 / log2(i + 2)) for i in range(5)])
print("== llm-inference-performance"); kib = 2 * 32 * 8 * 128 * 2 / 1024
print("KiB a token", kib, "MiB for 6,400", 6400 * kib / 1024, "requests in 60 GiB", 60 * 1024 // (6400 * kib / 1024), "ceiling tok/s", r(3.35e12 / 16e9, 0), r(3.35e12 / 4e9, 0))
# Expected tokens a step when a draft proposes k = 4 and each guess is accepted with chance a (Leviathan and others, 2023).
print("speculative tokens a step, k=4", {a: r((1 - a ** 5) / (1 - a)) for a in (.2, .4, .6, .8, .9)})
print("== quantisation-in-depth"); W = [.42, -1.31, .07, .88, -.25]
for name, top, lev in (("int8", 1.31, 127), ("int8 with 9.5", 9.5, 127), ("int4", 1.31, 7)):
    s = top / lev; q = [round(w / s) for w in W]; print(name, "scale", r(s, 5), q, [r(i * s, 3) for i in q], "worst error", r(max(abs(i * s - w) for i, w in zip(q, W)), 4))
print("70B GB", {b: 70 * b / 8 for b in (16, 8, 4)}, "bits with a 16-bit scale per 128:", 4 + 16 / 128)
print("== serving-capacity-planning"); cap = 48
print("in flight", 30 * 8, 90 * 8, "GPUs", 240 / 33.6, 720 / 33.6, "wait by load", {p: r(p / (100 - p), 1) for p in range(10, 100, 5)})
m = 48 * 35 * 3600 / 1e6; cost = lambda u: 2.5 / (m * u)
day = 22 * 8 + 2 * 22; sched = 240 * 24 / (day * cap); flat = 240 / (22 * cap)
print("M tokens/h", m, "$/M full", r(cost(1)), "scheduled use", r(sched), "$", r(cost(sched)), "22 all day use", r(flat, 3), "$", r(cost(flat)), "lesson says 30%: $", r(cost(.3)))
print("== self-hosting-economics")
api = lambda v: 12000 * v; own = lambda v: max(2, ceil(4 * v - 1e-9)) * 1800 + 2500
V = [i / 20 for i in range(0, 41)]
print("api", [round(api(v)) for v in V]); print("own", [own(v) for v in V])
w = [i / 1000 for i in range(1, 2001)]; last = max(v for v in w if api(v) <= own(v)); print("API still cheaper or equal up to volume", last, "first crossing", min(v for v in w if api(v) > own(v)))

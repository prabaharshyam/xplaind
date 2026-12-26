"""Recomputes the figures in the batch 17 explainer scripts from the lessons' own assumptions."""
from math import log, sqrt, exp, cos, pi

# optimisers-in-depth
k = 100
gd, mom = (k - 1) / (k + 1), (sqrt(k) - 1) / (sqrt(k) + 1)
print("limit", 2 / 100, "shallow shrink at 0.019:", 0.019 * 1, "factors", round(gd, 3), round(mom, 3))
print("steps for 100x:", round(log(100) / -log(gd)), round(log(100) / -log(mom)))
print("uncorrected Adam step 1:", round(0.1 / sqrt(0.001), 2), "step 10:", round((1 - 0.9**10) / sqrt(1 - 0.999**10), 2))
print("L2 inside Adam shrink:", [0.001 * 0.1 * 1.0 / g for g in (10, 1, 0.1)], "AdamW:", 0.001 * 0.1)

# learning-rate-and-batch-size
def lr_at(step, total=100_000, warmup=1_000, peak=3e-4, floor=3e-5):
    if step < warmup:
        return peak * step / warmup
    return floor + (peak - floor) * 0.5 * (1 + cos(pi * (step - warmup) / (total - warmup)))
print("schedule", [round(lr_at(s), 5) for s in (500, 1_000, 20_000, 50_000, 100_000)])
for b in (256, 1_024, 4_096, 16_384, 65_536):
    s = 10_000 * (1 + 4_096 / b)
    print("batch", b, "steps", round(s), "examples (m)", round(s * b / 1e6, 1))
print("updates", round(1.2e6 / 256 * 90), round(1.2e6 / 2048 * 90))

# signal-flow-and-initialisation
for std in (0.01, sqrt(1 / 512), sqrt(2 / 512), 0.1):
    f = sqrt(512 * std**2 / 2)
    print("std", round(std, 4), "factor", round(f, 2), "after 20", f**20)
print("residual variance", 1 + 48, "scale", round(1 / sqrt(48), 3), "ln 4", round(log(4), 3))

# debugging-training-runs
print("first losses", round(log(10), 2), round(log(200), 2), round(log(32_000), 1))
print("2% base rate loss", round(-(0.02 * log(0.02) + 0.98 * log(0.98)), 3), "bias", round(log(0.02 / 0.98), 1))

# boosting-objective-maths
def gain(gl, hl, gr, hr, lam=1.0):
    sc = lambda g, h: g * g / (h + lam)
    return 0.5 * (sc(gl, hl) + sc(gr, hr) - sc(gl + gr, hl + hr))
print("gains", [round(gain(*a), 2) for a in [(-1, .5, 2, 1.5), (-.5, .75, 1.5, 1.25), (-1, 1, 2, 1), (-.5, 1.25, 1.5, .75)]])
sig = lambda z: 1 / (1 + exp(-z))
print("after one tree at 0.3:", round(sig(0.3 * 0.5), 2), round(sig(0.3 * -1.0), 2))
print("min_child_weight 20 in rows:", round(20 / 0.16), round(20 / 0.0099), "; 2 at 1%:", round(2 / 0.0099))

# histogram-boosting-internals
print("borders", 200 * 254, "GOSS weight", (1 - 0.2) / 0.1, "read", 0.2 + 0.1)

# categories-and-missing-values-in-boosting
print("missing left/right:", round(gain(-2, 1.5, 2, 1), 2), round(gain(-1, 1, 1, 1.5), 2))
print("groupings of 50:", 2**49 - 1, "encoding", (3 + 10 * 0.05) / (10 + 10))

# boosting-custom-objectives
print("median below average:", round(1 - exp(-0.5), 2), "quantile costs", 0.9 * 20, round(0.1 * 20, 1))
print("weight 10 undo:", round(0.5 / (0.5 + 0.5 * 10), 3))
d = [1, 1 / log(3, 2), 1 / log(4, 2)]
ndcg = lambda rel: sum((2**r - 1) * w for r, w in zip(rel, d)) / sum((2**r - 1) * w for r, w in zip(sorted(rel, reverse=True), d))
print("NDCG", round(ndcg([1, 3, 0]), 2), "swaps", round(ndcg([3, 1, 0]) - ndcg([1, 3, 0]), 2), round(ndcg([1, 3, 0]) - ndcg([0, 3, 1]), 2))

"""Recomputes the figures in the batch 18 explainer scripts from the lessons' own assumptions."""
from math import sqrt

# data-parallel-training-in-depth
ex = lambda n, gbps=3.125: 2 * (n - 1) / n * 400 / gbps * 1000 / 1000
print("exchange ms, 8 workers:", round(2 * 7 / 8 * 400 / 3.125), "fast links:", round(2 * 7 / 8 * 400 / 50))
for n in (2, 4, 8, 16):
    e = 2 * (n - 1) / n * 400 / 3.125
    print(n, "GPUs speed-up", round(n * 180 / (180 + e), 1))
e8 = 2 * 7 / 8 * 400 / 3.125
print("overlap", round(8 * 180 / (60 + max(120, e8)), 1), "16-bit exchange", round(e8 / 2), "accumulate 4", round(8 * 4 * 180 / (4 * 180 + e8), 1))

# training-memory-in-depth
p = 1.3e9
one = 8 * 2048 * 2048 * 2 / 1e9
print("params GB", p * 16 / 1e9, "tensor MB", round(one * 1000), "activations", round(24 * 14 * one, 1), "32-bit", round(2 * 24 * 14 * one, 1))
print("batch 2:", round(24 * 14 * one / 4, 1), "checkpointing:", round(24 * one + 14 * one, 1))
print("shard 8 optimiser:", round(p * 9 / 1e9, 1), "all:", round(p * 2 / 1e9, 1), "shard 4 optimiser:", p * 10 / 1e9)

# input-pipelines-and-gpu-use
print("MB/s", 3200 * 0.11, "cores", 3200 * 0.008, "decode limit", 16 / 0.008, "storage limit", round(1000 / 0.11), "busy", 2000 / 3200, "at 2 ms", 16 / 0.002)

# fault-tolerant-training
print("hours between failures", [50_000 / n for n in (8, 64, 512, 4096)])
best = sqrt(2 * 5 * 480)
loss = lambda i, s=5, m=480: s / i + i / (2 * m)
print("best interval", round(best), "losses", [round(loss(i), 2) for i in (10, 30, best, 180, 480)])
print("30-second save:", round(sqrt(2 * 0.5 * 480)), round(loss(sqrt(2 * 0.5 * 480), 0.5), 2), "bill", round(0.35 * 1.165, 2))

# two-tower-retrieval-in-depth
print("ratios", 0.12 / 0.10, 0.01 / 0.001, "together", round(0.62 * 0.95, 2), "10% of 4,096:", round(0.1 * 4096))

# ranking-models-in-depth
v = lambda c, b, k: 1 * c + 60 * b - 150 * k
print("guitar", round(v(.09, .001, .0012), 3), "cello", round(v(.04, .0025, .0001), 3), "clicks in training", round(2 / (2 + 98 * 0.1), 3), "-150 x 9 =", -150 * 9)

# learning-from-biased-clicks
print("clicks at top", round(0.9 * 0.14, 3), "fifth", round(0.15 * 0.14, 3), "weight", round(0.9 / 0.15, 1), "IPS weight", 0.5 / 0.02, "2,000 / 44 =", round(2000 / 44))

# exploration-and-feedback-loops
print("budget cost", round(0.03 * 0.25, 4), "start belief", 1 / 20)

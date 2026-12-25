"""VID-1 batch 4: every figure the batch 4 explainer scripts draw, recomputed from the lessons.
    python3 docs/plans/explainer-videos/batch-4-numbers.py"""
import random

print("== llm-gateway-routing (content/stops/P3/llm-gateway-routing.mdx, example prices)")
large = 1500 * 4 / 1e6 + 300 * 20 / 1e6        # $4 in, $20 out per million tokens
small = 1500 * 0.10 / 1e6 + 300 * 0.50 / 1e6   # $0.10 in, $0.50 out
print(f"large {large:.4f} $/request, small {small:.5f} $/request, ratio {large / small:.0f}x")
all_large = 1e6 * large
routed = 0.3 * all_large + 0.7 * 1e6 * small
cached = routed * 0.8
print(f"month: all large {all_large:,.0f}, routed {routed:,.0f} ({routed / all_large:.4f}), +20% cache {cached:,.0f} ({cached / all_large:.4f})")
hours = 730
one = 0.005 * hours * 60
both = 0.005 ** 2 * hours * 60
print(f"down: one provider {one:.0f} min/month ({one / 60:.2f} h), both together {both:.2f} min/month, bar value {both / one:.4f}")

# Retries: 100 clients see an error at time 0 and retry three times, waiting 1, 2 and 4 seconds (no jitter),
# or a random time between 0 and 1, 2 and 4 seconds (full jitter). Count retries in quarter-second bins up to 7 s.
random.seed(4)
bins = 28
plain = [0] * bins
jitter = [0] * bins
for _ in range(100):
    t = 0.0
    for wait in (1, 2, 4):
        t += wait
        plain[min(int(t / 0.25), bins - 1)] += 1
    t = 0.0
    for wait in (1, 2, 4):
        t += random.uniform(0, wait)
        jitter[min(int(t / 0.25), bins - 1)] += 1
print("no jitter:", plain)
print("jitter:   ", jitter, "peak", max(jitter))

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

print("\n== multi-tenant-llm-platforms (content/stops/P3/multi-tenant-llm-platforms.mdx, illustrative figures)")
limit = 2_000_000
weights = 4 * 4 + 36 * 1
std, ent = limit / weights, 4 * limit / weights
print(f"total weight {weights}; standard {std:,.0f}/min ({std / 2500:.1f} requests), enterprise {ent:,.0f}/min ({ent / 2500:.1f} requests)")
print(f"refill: standard {std / 60:.0f}/s, enterprise {ent / 60:.0f}/s")
print(f"heavy job 1.5M of 2M a minute = {1.5e6 / limit:.0%}")
print(f"median tenant 10M tokens = ${10e6 * 4 / 1e6:.0f}; batch tenant 300M = ${300e6 * 4 / 1e6:,.0f}; loss on a $500 plan ${300e6 * 4 / 1e6 - 500:,.0f}")
# A standard tenant's bucket: 100,000-token burst, refilling at 641 a second. It sends a burst of 10,000 tokens a second for
# 20 seconds, then quiet. Tokens left, every 5 seconds, for a minute (what it asks for beyond the bucket waits).
level, left = 100_000.0, []
for s in range(61):
    if s % 5 == 0:
        left.append(round(level / 1000))
    want = 10_000 if s < 20 else 0
    level = min(100_000, level + 641 - min(want, level + 641))
print("bucket, thousands of tokens every 5 s:", left)

print("\n== llm-observability-in-depth (content/stops/P3/llm-observability-in-depth.mdx, illustrative price)")
from math import sqrt
for days, rate, label in ((1 / 24, 14.4, "fast"), (6 / 24, 6, "medium"), (3, 1, "slow")):
    print(f"{label} burn {rate}x for {days * 24:g} h uses {rate * days / 30:.0%} of 30 days' budget")
for n in (10_000, 500):
    print(f"{n} judged a day at 90%: 95% interval +/- {1.96 * sqrt(0.9 * 0.1 / n) * 100:.1f} points")
print(f"full text {1e6 * 12e3 / 1e9:.0f} GB/day; plan {1e6 * 1e3 / 1e9 + 0.1 * 1e6 * 12e3 / 1e9:.1f} GB/day")
print(f"judge 1%: ${10_000 * 3500 / 1e6:.0f}/day = ${10_000 * 3500 / 1e6 * 30:,.0f}/month; all: ${1e6 * 3500 / 1e6 * 30:,.0f}/month")
# A daily judged pass rate around 90% (10,000 a day, so about +/-0.6 points), then 86% after the model update on day 8.
random.seed(8)
daily = [round(90 + random.gauss(0, 0.3), 1) for _ in range(7)] + [round(86 + random.gauss(0, 0.3), 1) for _ in range(3)]
print("daily pass rate:", daily)

print("\n== llm-incident-response (content/stops/P3/llm-incident-response.mdx, illustrative $3 per million tokens)")
step = lambda k: 4000 + 1500 * (k - 1)
session = lambda n: sum(step(k) for k in range(1, n + 1))
normal, loop, capped = session(6), session(50), session(15)
day = lambda bad: 98_000 * normal + 2_000 * bad
print(f"session tokens: normal {normal:,}, looping {loop:,}, capped at 15 {capped:,}")
for name, bad in (("normal", normal), ("looping", loop), ("capped", capped)):
    t = day(bad)
    print(f"day ({name}): {t / 1e9:.3f} billion tokens, ${t * 3 / 1e6:,.0f}, ${t * 3 / 1e6 / 24:,.0f} an hour, {t / day(normal) - 1:+.0%}")
print(f"overrun over 30 days: ${(day(loop) - day(normal)) * 3 / 1e6 * 30:,.0f}")
print("tokens so far, thousands, at steps 1, 5, 10 ... 50:", [round(session(n) / 1000) for n in [1] + list(range(5, 51, 5))])

print("\n== agent-workflows-durable (content/stops/P3/agent-workflows-durable.mdx)")
in_flight = 50_000 * 6 / 24
print(f"in flight {in_flight:,.0f}; interruptions a day {4 * in_flight:,.0f}")
clean = 0.98 ** 6
call_fail = 0.02 ** 4
print(f"no retries: {clean:.1%} clean; 3 retries: a call fails {call_fail:.2e} ({call_fail * 100:.6f}%), run finishes {(1 - call_fail) ** 6:.7%}")
print(f"failed runs a day: no retries {50_000 * (1 - clean):,.0f}, with retries {50_000 * (1 - (1 - call_fail) ** 6):.2f}")

print("\n== ai-security-architecture (content/stops/P3/ai-security-architecture.mdx)")
attempts = 10_000 * 200 / 1000
through = attempts * 0.01
wins = through * 0.10
print(f"attempts {attempts:,.0f}/day; past a 99% classifier {through:.0f}; followed 10%: {wins:.0f}/day, {wins * 365:,.0f}/year")

print("\n== ai-release-engineering (content/stops/P3/ai-release-engineering.mdx)")
from math import erf
def mcnemar(b, c):
    stat = (b - c) ** 2 / (b + c)
    p = 1 - erf(sqrt(stat / 2))  # chi-square with 1 degree of freedom
    return stat, p
print(f"400 cases at 92%: +/- {1.96 * sqrt(0.92 * 0.08 / 400) * 100:.1f} points")
for b, c in ((18, 9), (30, 9), (18, 4)):
    s, p = mcnemar(b, c)
    print(f"fixed {b}, broken {c}: statistic {s:.1f}, p {p:.3f}")
p1, p2 = 0.04, 0.05
pb = (p1 + p2) / 2
n = (1.96 * sqrt(2 * pb * (1 - pb)) + 0.84 * sqrt(p1 * (1 - p1) + p2 * (1 - p2))) ** 2 / (p2 - p1) ** 2
print(f"canary 4% -> 5%: {n:,.0f} a side; 5% of 200,000 = {0.05 * 200_000:,.0f} a day")
for share in (0.01, 0.05, 1.0):
    print(f"bad version (10% vs 4%) at {share:.0%}: {200_000 * share * 0.06:,.0f} extra failures a day")

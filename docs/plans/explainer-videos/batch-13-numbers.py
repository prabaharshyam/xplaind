"""Recomputes the figures in the batch 13 explainer scripts from the lessons' own assumptions."""
import random

# rate-limits-and-backfills: 180,000 records, 100 calls in 10 s, 50,000 a day, 40% kept free
for per_call in (1, 100):
    calls = 180_000 / per_call
    print("per call", per_call, "hours by speed", round(calls / (10 * 0.6) / 3600, 1),
          "days by daily limit", round(calls / (50_000 * 0.6), 1))
def by_page(n=1000, size=100):
    open_, got, page = list(range(n)), 0, 0
    while chunk := open_[page * size:(page + 1) * size]:
        got += len(chunk); open_ = [o for o in open_ if o not in chunk]; page += 1
    return got
print("paging by number sees", by_page(), "of 1,000")

# webhooks-in-production: 600 events a minute, 5 workers at 4 s
power = 5 / 4 * 60
print("finished in a minute", power, "waiting", 600 - power, "minutes to clear", round((600 - power) / power))

# matching-and-master-records
print("pairs", 8000 * 6500)

# running-n8n-at-scale
for runs, secs in ((600, 12), (1800, 20), (3600, 25), (3100, 24), (3100, 9)):
    busy = runs * secs / 3600
    print("busy places", runs, secs, round(busy, 1), "at 65%", round(busy / 0.65, 1))
print("MB an hour", 1800 * 200 / 1000)

# rules-model-or-agent: 5,000 mails, $15 a mistake, 4 minutes at $40
designs = {"rules": (0.995, 0, 0.45), "rules+model": (0.985, 0.002, 0.12), "model": (0.96, 0.004, 0.08), "agent": (0.93, 0.06, 0.05)}
for cost in (15, 1, 0.5):
    sums = {n: 5000 * m + 5000 * u * 4 / 60 * 40 + 5000 * (1 - u) * (1 - r) * cost for n, (r, m, u) in designs.items()}
    print("mistake", cost, {n: round(v) for n, v in sums.items()})

# confidence-and-review-queues: the lesson's simulation
random.seed(12)
mails = []
for _ in range(20_000):
    c = random.betavariate(9, 1.3)
    mails.append((c, random.random() < 0.55 + 0.44 * c ** 3))
for limit in (0, 0.8, 0.9, 0.95, 1.01):
    auto = [r for c, r in mails if c >= limit]
    share = 1 - len(auto) / len(mails)
    bad = auto.count(False) / len(mails) * 600
    hours = share * 600 * 2 / 60
    print("limit", limit, f"{share:.0%}", round(bad), round(hours, 1), round(bad * 25 + hours * 40))
print("break-even risk", round(40 * 2 / 60 / 25, 3))

# extraction-accuracy-in-depth
print("per document", [f"{0.98 ** n:.1%}" for n in (3, 8, 15)], "remaining share", 7 / 200)

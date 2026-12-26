"""Recomputes the figures in the batch 20 explainer scripts from the lessons' own assumptions."""
from math import log, sqrt
from statistics import NormalDist

z = NormalDist()

# model-test-suites: 2,000 rows at 90%, gate 89%
se = sqrt(.9 * .1 / 2000) * 100
p_one = z.cdf((89 - 90) / se)
print("test suites: SE", round(se, 2), "points; below 89%", round(p_one * 100, 1), "%; any of ten", round((1 - (1 - p_one) ** 10) * 100), "%")
se8 = sqrt(.9 * .1 / 8000) * 100
print("  8,000 rows: SE", round(se8, 2), "false fail at 88.4%", round(z.cdf((88.4 - 90) / se) * 100, 1), "%")

# model-promotion-gates: best of 20 is about 1.87 SE high; paired test
print("promotion: 90.0 + 1.87 x", round(1.25 / 1.87, 2), "=", 91.25, "; paired SE", round(sqrt(.06 / 9000) * 100, 2),
      "points; 288 - 252 of 9,000 =", round((288 - 252) / 9000 * 100, 1), "points")

# progressive-model-rollouts: 10,000 an hour, 2% -> 3% errors
n = (1.96 + 1.645) ** 2 * (.02 * .98 + .03 * .97) / .01 ** 2  # 95% power, as in the lesson
print("rollouts: per arm", round(n), "; extra errors", round(n * .01), "; hours at 1%/5%/25%:", round(n / 100), round(n / 500), round(n / 2500, 1))
print("  requests in 6 minutes at 1% and 50%:", round(10_000 / 10 * .01), round(10_000 / 10 * .5))
print("  log ratios", round(log(.03 / .02), 3), round(log(.97 / .98), 3))

# retraining-policies: cost a day 400/T + 5T/2
best = sqrt(2 * 400 / 5)
cost = lambda t: 400 / t + 5 * t / 2
print("retraining: best", round(best, 1), "days at $", round(cost(best)), "; daily/weekly/2 weeks/monthly",
      round(cost(1)), round(cost(7)), round(cost(14)), round(cost(30)), "; 14 days costs", round(cost(14) - cost(best), 2), "more")
print("  half the run cost shrinks the interval to", round(sqrt(2 * 200 / 5) / best * 100), "%")

# drift-tests-in-depth: floor (B-1)(1/n + 1/m), baseline 100,000
floor = lambda b, m: (b - 1) * (1 / 100_000 + 1 / m)
print("drift tests: floors", round(floor(10, 200), 3), round(floor(10, 1000), 3), round(floor(10, 10_000), 3), round(floor(50, 1000), 3))
print("  d squared", [round(d * d, 2) for d in (.1, .2, .3, .5)], "; limit (0.8/4)^2 =", (0.8 / 4) ** 2, "; rows for 2 x 9/m < 0.04:", 2 * 9 / .04)

# drift-in-text-and-embeddings: centroid moves share x distance; 5.8% of 4,000
print("text drift: 4% topic moves the centroid 4% of its distance; 5.8% of 4,000 =", round(.058 * 4000))

# estimating-quality-without-labels: 300 checks near 85%; 312 of 400
half = 1.96 * sqrt(.85 * .15 / 300) * 100
print("quality: 300 checks +-", round(half, 1), "; 1,200 +-", round(1.96 * sqrt(.85 * .15 / 1200) * 100, 1),
      "; 312/400 =", 312 / 400, "+-", round(1.96 * sqrt(.78 * .22 / 400) * 100, 1))

# monitoring-alerts-that-hold: 200 checks at 1%
print("alerts: per month", 200 * .01 * 30, "; false share with 2 real", round(60 / 62 * 100), "%; at 0.1%", 200 * .001 * 30,
      "; two of three days", round(200 * 30 * 3 * .01 ** 2, 1))

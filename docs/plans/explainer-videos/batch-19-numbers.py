"""Recomputes the figures in the batch 19 explainer scripts from the lessons' own assumptions."""
from math import comb

# causal-graphs-and-confounding: 800 large (600 attended), 1,000 small (200 attended)
att = (600 * .60 + 200 * .30) / 800; no = (200 * .50 + 800 * .20) / 1000
print("attended", round(att * 100, 1), "not", round(no * 100, 1), "raw", round((att - no) * 100, 1), "adjusted", .44 * 10 + .56 * 10)

# propensity-weighting-in-depth
print("weights", round(1 / .10, 2), round(1 / .80, 2), round(1 / (1 - .80), 2), "raw gap", 14 - 3)

# natural-experiments
print("pilot", round(80 / 460 * 100, 1), "% DiD", 80 - 30, "about", round(50 / 460 * 100), "% instrument", round(.20 / (.36 - .24), 1))
print("staff vs margin", 290, 34 * 9, "far-district effect", round(34 / 460 * 100), "%")

# uplift-modelling
print("voucher cost", 48_000 * 5, "extra margin", 1_000 * 12, "top band", round(.09 * 12, 2), "vs", round(.24 * 5, 2))
print("band margin, 1,000 per arm at 20%:", round(1.96 * (2 * .2 * .8 / 1000) ** .5 * 100, 1), "points")

# experiments-with-interference
print("split rides", round(60 / 110 * 100, 1), round(50 / 110 * 100, 1), "report", round((60 / 50 - 1) * 100))
de = 1 + (200 - 1) * .02
print("design effect", de, "worth", round(40_000 / de), "margin", round(.8 * de ** .5, 1), "slots", 28 * 12)

# probabilistic-forecasting
print("level", round(2 / 3 * 100), "% rye", round(1.25 / 2.75 * 100), "% sum of 90% lines", 1256, "minus total 1,081 =", 1256 - 1081)

# global-forecasting-models: figures read from the lesson's own table and worked example (no recomputation possible)

# hierarchies-and-slow-sellers
gap = 110 - 100
print("reconciled", round(110 - gap * 9 / 29, 1), round(40 + gap * 4 / 29, 1), round(60 + gap * 16 / 29, 1))
mae0, mae1 = .2 * 5, .8 * 1 + .2 * 4
rmse0, rmse1 = (.2 * 25) ** .5, (.8 * 1 + .2 * 16) ** .5
print("MAE", mae0, mae1, "RMSE", round(rmse0, 2), rmse1)
p = lambda k: comb(10, k) * .2 ** k * .8 ** (10 - k)
print("3+ orders in 10 days", round((1 - p(0) - p(1) - p(2)) * 100), "% up to 4", round(sum(p(k) for k in range(5)) * 100), "% up to 2", round(sum(p(k) for k in range(3)) * 100), "%")

# forecasts-in-production
print("clock", 60 / .75, "level", round(5.5 / (5.5 + 2.5) * 100), "% value added", 13 - 9.5, round(9.5 - 10.4, 1), round(10.4 - 10.6, 1))

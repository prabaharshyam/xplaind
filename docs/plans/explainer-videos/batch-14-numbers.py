"""Recomputes the figures in the batch 14 explainer scripts from the lessons' own assumptions."""
import math, statistics as st

# roi-measurement-in-depth
effect = (11.0 - 7.2) - (10.0 - 8.6)
gross = 3000 * effect / 60
net = gross - 3000 * 0.12 * 3 / 60 - 14
print("effect", round(effect, 1), "hours", round(gross), round(net), round(net * 0.6), "dollars", round(net * 0.6 * 36))
print("slide", round(3000 * 3.8 / 60), round(3000 * 3.8 / 60 * 36), "payback months", round(12000 / (net * 0.6 * 36), 1), round(12000 / 6840, 1))

# automation-portfolios
n = 0
for month in range(1, 37):
    care = n * 4; n += min(3, max(0, (320 - care) / 60))
    if month in (12, 24, 36): print("month", month, "workflows", round(n), "care", round(care))
for name, value, build, care in (("report", 400, 10, 1), ("employees", 900, 30, 2), ("invoices", 2600, 120, 6), ("chat", 3000, 260, 25), ("travel", 700, 50, 8)):
    work = build + 12 * care
    print(name, "hours", work, "net", value * 12 - 60 * work, "per hour", round((value * 12 - 60 * work) / work))

# governing-citizen-automations
print("automations", 83 + 21, "=", 71 + 27 + 6)

# finding-silent-failures
for day, h in (("Mon", [212, 198, 224, 205, 219, 208]), ("Sun", [31, 38, 27, 35, 30, 33])):
    m = st.median(h); s = st.median(abs(x - m) for x in h) * 1.48
    print(day, "range", round(m - 4 * s), round(m + 4 * s))
print("other limit", round(0.06 + 3 * math.sqrt(0.06 * 0.94 / 400), 4), "week 50", 61 / 400)

# ai-act-risk-classes: the university's final colours
print("tools", 1 + 4 + 1 + 4 + 20)

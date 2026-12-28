"""Recomputes the figures in the batch 16 explainer scripts from the lessons' own assumptions."""

# auditing-ai-systems: chance of seeing at least one failure in n cases
seen = lambda p, n: 1 - (1 - p) ** n
print("5% in 10:", round(seen(0.05, 10), 2), "5% in 60:", round(seen(0.05, 60), 3), "1% in 60:", round(seen(0.01, 60), 3))
print("late by lot", 9 / 60, "weekends", 14 / 20, "all 4,000 at 14.6%:", round(4000 * 0.146), "(about 600)")
print("own practice: cases for 3% at 95%:", next(n for n in range(1, 500) if seen(0.03, n) >= 0.95))

# documentation-that-holds-up
print("share from Spain", 9600 / 10000, "Kenya per version", [66, 74, 83])

# assessing-ai-vendors
print("answers", 4 + 3 + 3, "of 10; retention 12 months -> 30 days (bar shows months: 12 -> 1)")

# serious-incident-reporting: CERT-In 6 h after 9:00 is 15:00; GDPR 72 h after Monday 9:00 is Thursday 9:00
print("CERT-In due", 9 + 6, ":00; GDPR due Monday 9:00 +", 72 // 24, "days = Thursday 9:00; German report Wed 16:00 is", 72 - (24 * 2 + 7), "hours early")

# dpdp-act-in-depth: penalties in crore rupees on a 250 scale
for name, v in [("safeguards", 250), ("breach", 200), ("children", 200), ("significant", 150), ("other", 50)]:
    print(name, v, round(v / 250, 2))

# personal-data-in-models
print("planted out", 3, "of", 50, "=", 3 / 50, "-> 0 after removing duplicates")

# automated-decisions-and-explanations
print("reason did not flip", 41 / 300, "->", 3 / 300, "; reviews changed", 212, "of", 1140, "=", round(212 / 1140, 3))

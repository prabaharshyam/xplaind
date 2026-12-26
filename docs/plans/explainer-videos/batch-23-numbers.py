"""Recomputes the figures in the batch 23 explainer scripts from the lessons' own assumptions."""
from math import log2, exp

# model-file-security
print("model files: pickles", round(140 / 212 * 100), "% of 212")

# signing-and-provenance: lesson figures (4% more misses in rain, seven months, 40-minute fast lane)

# poisoning-and-backdoors-in-depth
q = 250 / 10_000_000
n = 120_000
print("poisoning: chance a random sample of", n, "holds one:", round((1 - (1 - q) ** n) * 100), "%; 243/41,000 =", round(243 / 41000 * 100, 1), "%")

# third-party-model-and-tool-risk: lesson figures

# membership-inference-in-depth
print("membership: 460 + 40 =", 460 + 40)

# differential-privacy-in-depth: bound on a suspicion p after epsilon e: p e^e / (p e^e + 1 - p)
for e in (0.1, 1, 3, 8):
    p = .01
    print("  dp epsilon", e, "from 1% to at most", round(p * exp(e) / (p * exp(e) + 1 - p) * 100, 1), "%; ratio", round(exp(e), 2))
print("  budget", 12 * 0.1 + 1.5 + 0.3, "; noise at 0.5:", 1 / 0.5, "at 0.1:", 1 / 0.1)

# memorisation-and-extraction
print("memorisation: four digits", round(log2(10_000), 1), "bits")

# embedding-and-model-theft
print("theft: 20 inputs need", 20 + 1, "exact answers")

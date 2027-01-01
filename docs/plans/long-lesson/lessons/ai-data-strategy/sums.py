"""Scores and agreement of the lesson."""
ch = .79 * .76 + .21 * .24
print("43/60", 43/60, "52/60", 52/60, "8/15", 8/15, "12/15", 12/15, "| chance", round(ch, 3), "kappa", round((.85 - ch) / (1 - ch), 3), "| one in 15:", round(1/15, 3))

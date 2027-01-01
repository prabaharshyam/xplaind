"""The tax office's figures: limit for people outside government 1,000,000 rupees until 28 March 2018, 2,000,000 since. The salary is an example."""
g = 120_000 * 15 / 26 * 22; print(f"{g:,.0f}", "above the old limit:", f"{g-1_000_000:,.0f}", "above the real one:", max(0, g - 2_000_000))

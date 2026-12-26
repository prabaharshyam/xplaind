"""Figures drawn in the batch 9 explainer videos (VID-1), recomputed from the lessons' own examples. Standard library only."""

print("== confidence-and-citations-in-depth")
for name, right, n in (("high", 583, 620), ("medium", 185, 260), ("low", 62, 120)): print(f"  {name}: {right / n:.1%}")
print("  high answers wrong:", 620 - 583, f"({(620 - 583) / 620:.1%})")

print("== correction-and-undo (seconds saved per report: share right x 30 - share wrong x repair)")
saved = lambda right, repair: round(right * 30 - (1 - right) * repair, 1)
for right in (0.80, 0.88, 0.90, 0.95): print(f"  {right:.0%}: repair 140 s -> {saved(right, 140)}, repair 45 s -> {saved(right, 45)}")
print("  repair parts:", 55 + 25 + 35 + 25, "->", 10 + 10 + 5 + 20, "| ask (6 s) or guess (45 s): guess above", f"{1 - 6 / 45:.1%}")

print("== waiting-and-streaming (leave rate x share of requests)")
leave = (0.03, 0.06, 0.14, 0.31, 0.52); today = (0.02, 0.23, 0.40, 0.25, 0.10); first_line = (0.35, 0.45, 0.15, 0.04, 0.01)
print("  today:", f"{sum(l * s for l, s in zip(leave, today)):.1%}", "| first line early (forecast):", f"{sum(l * s for l, s in zip(leave, first_line)):.1%}")

print("== delegating-to-agents")
print("  calendar share of requests:", 30 / 40, "| requests left:", 40 - 30, "| changes in 214 bookings:", f"{1 / 214:.2%}")

print("== staged-launches (chance to see a 1-in-1,000 fault at least once)")
for n in (200, 500, 2000, 3000, 5000): print(f"  {n}: {1 - 0.999 ** n:.1%}")
print("  silent stage:", 5000 * 3, "| 1% stage:", 1000 * 3, "| after the restart:", 1000 * 6, "| cost at 100%:", 90 * 100)

print("== post-launch-quality-loop")
weeks = (93, 92, 93, 91, 90, 91, 89)
print("  first four:", sum(weeks[:4]) / 4, "| last four:", sum(weeks[-4:]) / 4, "(the lesson's 93% to 88% compares launch with the latest four weeks, months on)")
print("  days before noticed:", f"{19 / 23:.0%}", "| half day:", 30 + 90 + 30 + 30 + 30, "minutes")

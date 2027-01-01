"""The offer: 10% off the machines only, against 10% off everything."""
m, s = 40000, 12000
print("right", m * 10 // 100, "the AI's", (m + s) * 10 // 100, "given away", (m + s) * 10 // 100 - m * 10 // 100)
assert (m + s) * 10 // 100 == 5200 and 5200 - 4000 == 1200

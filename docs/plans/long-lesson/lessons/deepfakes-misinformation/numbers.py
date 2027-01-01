"""What thirty percent a month would mean."""
for m in (1, 12, 24, 60): print(m, "months: $100 becomes", f"${100 * 1.3 ** m:,.0f}")

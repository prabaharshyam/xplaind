"""Every sum in the process map video."""
n = 600; before = dict(arrive=1, type=4, po=3 + .15 * 20, retype=3, pay=1); after = dict(arrive=1, type=1, po=3 + .05 * 20, retype=0, pay=1)
b, a = sum(before.values()), sum(after.values()); print("minutes an invoice", before, b, after, a); print("hours a month", b * n / 60, a * n / 60, "saved", (b - a) * n / 60)
print("paper scans: one in five x 5 min =", .2 * 5); print("calls a month", .15 * n, "x 20 min =", .15 * n * 20 / 60, "h"); print("cost", b * n / 60 * 30, "saved", (b - a) * n / 60 * 30, "net", (b - a) * n / 60 * 30 - 90)
print("payback months", 750 / ((b - a) * n / 60 * 30 - 90), "days", 30 * 750 / ((b - a) * n / 60 * 30 - 90)); days = 9; print("9 days in minutes", days * 24 * 60, "; waiting hours for each minute of work", days * 24 / b, "; share", b / (days * 24 * 60))
print("only the typing automated: 9 days minus", b - a, "minutes"); print("daily approval and two payment runs a week: 1 + up to 3-4 days")

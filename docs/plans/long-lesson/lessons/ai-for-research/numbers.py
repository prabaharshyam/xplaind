"""Noor's numbers. Sales and refunds on four Sundays, then what is left."""
sold, back = [600, 580, 610, 550], [30, 25, 45, 40]
print("sold", sum(sold), "back", sum(back), "right", sum(sold) - sum(back), "careless", sum(sold) + sum(back))
print("third Sunday", sold[2] - back[2], sold[2] + back[2])
take = sum(sold) - sum(back); goods = 880; hours = 2 * 7 * 4; wages = hours * 15; sunday = wages * 1.5
print("after goods", take - goods, "hours", hours, "wages", wages, "Sunday wages", sunday, "left", take - goods - sunday, "after 350 lost on Saturdays", take - goods - sunday - 350)
print("what the AI said:", sum(sold) + sum(back) - goods - wages)

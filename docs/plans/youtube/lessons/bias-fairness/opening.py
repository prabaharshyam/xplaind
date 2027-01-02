"""The opening of Bias and fairness: the same application twice, and two different answers."""
def unfair():
    disc("bot", 960, 250, 110, 1, "i"); u = P("a01:unfair", .5, back)
    for i, (x, who) in enumerate(((190, "jonas"), (1130, "priya"))):
        card(x, 400, 600, 330, "w", 1, 26, hard=DEEP); person(who, x + 120, 565, 190)
        for k, w_ in enumerate((270, 220, 250)): bar(x + 255, 480 + 75 * k, w_, 26, 1, "d", 1, 13, edge=False)
        p = P(f"a01:unfair+{.25 * i:.2f}", .5, back); arrow(880 if i == 0 else 1040, 340, x + 330 if i == 0 else x + 270, 385, P("a01:AI", .5), HAIR, 7); mark(x + 560, 410, i == 0, p, 56)
    hand("who told it to?", 960, 920, 120, RED, "c", P("a01:told", .8))
def inside():
    head("Inside a hiring AI", 960, 190, 112, INK, "c", "a02-0.2"); g = P("a02-0.3", .4)
    for i, (q, l, t, c) in enumerate((("search", "look inside", "t", "a02:look"), ("calculator", "measure it", "a", "a02:measure"), ("wrench", "fix it", "i", "a02:what to"))):
        x = 190 + 540 * i; p = P(c, .6, back); ghost(x, 330, 460, 430, g * (1 - p), 28); card(x, 330, 460, 430, "w", p, 28, hard={"t": TEAL, "a": AMBER, "i": INDIGO}[t]); disc(q, x + 230, 500, 96, p, t); txt(l, x + 230, 695, 62, INK, "head", "c", p)
    s = P("a02:one small", .5, back); txt("one small division", 960, 900, 80, AMBER, "head", "c", s)
SCENES = [("a01", unfair, "r"), ("a02", inside, "r")]
